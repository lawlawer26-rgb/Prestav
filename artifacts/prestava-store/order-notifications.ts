import { createHmac, timingSafeEqual } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { db, ordersTable } from "@workspace/db";
import { getOrderById, getStoreSettings, filsToJod } from "./prestava";

const MAX_NOTIFICATION_ATTEMPTS = 5;
const RETRY_INTERVAL_MS = 30_000;
let workerStarted = false;

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

function publicOrigin() {
  const domain = process.env.REPLIT_DOMAINS?.split(",")
    .map((value) => value.trim())
    .find(Boolean);
  if (!domain) return null;
  return `https://${domain.replace(/^https?:\/\//, "")}`;
}

export function createSignedReceiptUrl(orderId: number) {
  const secret = process.env.SESSION_SECRET;
  const origin = publicOrigin();
  if (!secret || !origin) return null;

  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const payload = `${orderId}.${expiresAt}`;
  const signature = createHmac("sha256", secret)
    .update(`prestava-receipt:${payload}`)
    .digest("base64url");
  return `${origin}/api/public/order-receipts/${orderId}?expires=${expiresAt}&signature=${signature}`;
}

export function verifySignedReceiptUrl(
  orderId: number,
  expiresAt: number,
  actualSignature: string,
) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || !Number.isFinite(expiresAt)) return false;
  const now = Date.now();
  if (expiresAt <= now || expiresAt > now + 7 * 24 * 60 * 60 * 1000 + 60_000) {
    return false;
  }
  const payload = `${orderId}.${expiresAt}`;
  const expected = Buffer.from(
    createHmac("sha256", secret)
      .update(`prestava-receipt:${payload}`)
      .digest("base64url"),
  );
  const actual = Buffer.from(actualSignature);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

async function deliverOrderNotification(orderId: number) {
  const apiKey = process.env.CALLMEBOT_API_KEY;
  if (!apiKey) return;

  const settings = await getStoreSettings();
  const ownerPhone = digitsOnly(settings.whatsappPhone);
  if (!ownerPhone) return;

  const [claimed] = await db
    .update(ordersTable)
    .set({
      whatsappStatus: "sending",
      whatsappAttempts: sql`${ordersTable.whatsappAttempts} + 1`,
      whatsappLastError: null,
    })
    .where(
      and(
        eq(ordersTable.id, orderId),
        eq(ordersTable.whatsappStatus, "pending"),
      ),
    )
    .returning();
  if (!claimed) return;

  try {
    const receiptLink = claimed.receiptPath
      ? createSignedReceiptUrl(claimed.id)
      : null;
    const items = claimed.items?.length
      ? claimed.items
      : [{
          productTitle: claimed.productTitle,
          quantity: claimed.quantity,
          unitPriceFils: claimed.unitPriceFils,
        }];
    const paymentLabel =
      claimed.paymentMethod === "cliq"
        ? "الدفع عبر كليك"
        : "الدفع عند الاستلام";
    const message = [
      "طلب جديد من متجر Prestava",
      "المنتجات:",
      ...items.map(
        (item) =>
          `- ${item.productTitle} × ${item.quantity} — ${filsToJod(item.unitPriceFils * item.quantity).toFixed(3)} د.أ`,
      ),
      `قيمة المنتجات: ${filsToJod(claimed.totalFils - claimed.deliveryFils).toFixed(3)} د.أ`,
      `التوصيل: ${filsToJod(claimed.deliveryFils).toFixed(3)} د.أ`,
      `الإجمالي النهائي: ${filsToJod(claimed.totalFils).toFixed(3)} د.أ`,
      `طريقة الدفع: ${paymentLabel}`,
      ...(receiptLink ? [`إيصال كليك: ${receiptLink}`] : []),
      `اسم العميل: ${claimed.customerName}`,
      `هاتف العميل: ${claimed.customerPhone}`,
      `عنوان التوصيل: ${claimed.deliveryAddress}`,
    ].join("\n");

    const url = new URL("https://api.callmebot.com/whatsapp.php");
    url.searchParams.set("phone", ownerPhone);
    url.searchParams.set("text", message);
    url.searchParams.set("apikey", apiKey);

    const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!response.ok) {
      throw new Error(`CallMeBot returned HTTP ${response.status}`);
    }

    await db
      .update(ordersTable)
      .set({ whatsappStatus: "sent", whatsappSentAt: new Date() })
      .where(eq(ordersTable.id, claimed.id));
  } catch (error) {
    const attempts = claimed.whatsappAttempts;
    await db
      .update(ordersTable)
      .set({
        whatsappStatus:
          attempts >= MAX_NOTIFICATION_ATTEMPTS ? "failed" : "pending",
        whatsappLastError:
          error instanceof Error ? error.message.slice(0, 250) : "Send failed",
      })
      .where(eq(ordersTable.id, claimed.id));
  }
}

export function enqueueOrderNotification(orderId: number) {
  setImmediate(() => {
    void deliverOrderNotification(orderId);
  });
}

export function startOrderNotificationWorker() {
  if (workerStarted) return;
  workerStarted = true;
  const interval = setInterval(() => {
    if (!process.env.CALLMEBOT_API_KEY) return;
    void (async () => {
      const pendingOrders = await db
        .select({ id: ordersTable.id })
        .from(ordersTable)
        .where(eq(ordersTable.whatsappStatus, "pending"))
        .limit(25);
      for (const order of pendingOrders) {
        await deliverOrderNotification(order.id);
      }
    })().catch(() => {
      // Failures are recorded per order by deliverOrderNotification.
    });
  }, RETRY_INTERVAL_MS);
  interval.unref();
}

export async function retryOrderNotification(orderId: number) {
  const order = await getOrderById(orderId);
  if (order?.whatsappStatus === "failed" && order.whatsappAttempts < MAX_NOTIFICATION_ATTEMPTS) {
    await db
      .update(ordersTable)
      .set({ whatsappStatus: "pending" })
      .where(eq(ordersTable.id, orderId));
    enqueueOrderNotification(orderId);
  }
}
