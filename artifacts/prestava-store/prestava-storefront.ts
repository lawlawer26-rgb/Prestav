import { Router, type IRouter, type Request } from "express";
import { desc, eq, sql } from "drizzle-orm";
import {
  CreateOrderBody,
  CreateOrderResponse,
  GetStorefrontResponse,
  ListProductsResponse,
} from "@workspace/api-zod";
import { db, ordersTable } from "@workspace/db";
import {
  filsToJod,
  deliveryFeeFilsForSubtotal,
  getProductById,
  getStoreSettings,
  jodToFils,
  listProducts,
  toProductDto,
  toOrderTrackingDto,
  toPublicSettings,
  toStoredObjectPath,
  ORDER_STATUS,
} from "../lib/prestava";
import { enqueueOrderNotification } from "../lib/order-notifications";
import {
  assertUploadedFile,
  UploadedFileValidationError,
} from "./prestava-storage";
import { ObjectNotFoundError } from "../lib/objectStorage";

const router: IRouter = Router();
const checkoutAttempts = new Map<string, { count: number; expiresAt: number }>();
const CHECKOUT_LIMIT = 12;
const CHECKOUT_WINDOW_MS = 15 * 60 * 1000;
const trackingAttempts = new Map<string, { count: number; expiresAt: number }>();
const TRACKING_LIMIT = 20;
const TRACKING_WINDOW_MS = 15 * 60 * 1000;
const ALLOWED_RECEIPTS = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

function isCheckoutLimited(req: Request) {
  const key = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const attempt = checkoutAttempts.get(key);
  if (!attempt || now >= attempt.expiresAt) {
    checkoutAttempts.set(key, {
      count: 1,
      expiresAt: now + CHECKOUT_WINDOW_MS,
    });
    return false;
  }
  attempt.count += 1;
  return attempt.count > CHECKOUT_LIMIT;
}

function isTrackingLimited(req: Request) {
  const key = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const attempt = trackingAttempts.get(key);
  if (!attempt || now >= attempt.expiresAt) {
    trackingAttempts.set(key, {
      count: 1,
      expiresAt: now + TRACKING_WINDOW_MS,
    });
    return false;
  }
  attempt.count += 1;
  return attempt.count > TRACKING_LIMIT;
}

router.get("/storefront", async (req, res) => {
  try {
    const data = GetStorefrontResponse.parse(
      toPublicSettings(await getStoreSettings()),
    );
    res.json(data);
  } catch (error) {
    req.log.error({ err: error }, "Failed to load Prestava storefront settings");
    res.status(500).json({ error: "تعذر تحميل إعدادات المتجر" });
  }
});

router.get("/products", async (req, res) => {
  try {
    const products = await listProducts(true);
    res.json(ListProductsResponse.parse(products.map(toProductDto)));
  } catch (error) {
    req.log.error({ err: error }, "Failed to load Prestava products");
    res.status(500).json({ error: "تعذر تحميل المنتجات" });
  }
});

router.get("/orders/track", async (req, res) => {
  if (isTrackingLimited(req)) {
    res.status(429).json({ error: "محاولات كثيرة. انتظر قليلاً ثم حاول مجدداً." });
    return;
  }

  const lookup = typeof req.query.lookup === "string" ? req.query.lookup.trim() : "";
  if (lookup.length < 3 || lookup.length > 120) {
    res.status(400).json({ error: "أدخل رقم الطلب أو رقم الهاتف" });
    return;
  }

  const orderNumberMatch = lookup.match(/^#\s*(\d{1,6})$/);
  try {
    const orders = orderNumberMatch
      ? await db
          .select()
          .from(ordersTable)
          .where(eq(ordersTable.id, Number(orderNumberMatch[1])))
          .limit(1)
      : await (async () => {
          const phoneDigits = lookup.replace(/\D/g, "");
          if (phoneDigits.length < 7) return [];
          return db
            .select()
            .from(ordersTable)
            .where(
              sql`regexp_replace(${ordersTable.customerPhone}, '[^0-9]', '', 'g') = ${phoneDigits}`,
            )
            .orderBy(desc(ordersTable.createdAt))
            .limit(10);
        })();

    res.json(orders.map(toOrderTrackingDto));
  } catch (error) {
    req.log.error({ err: error }, "Failed to track Prestava orders");
    res.status(500).json({ error: "تعذر البحث عن الطلب حالياً" });
  }
});

router.post("/orders", async (req, res) => {
  if (isCheckoutLimited(req)) {
    res.status(429).json({ error: "عدد الطلبات يتجاوز الحد المسموح. حاول لاحقاً." });
    return;
  }

  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "يرجى التحقق من بيانات الطلب" });
    return;
  }

  const input = parsed.data;
  let receiptPath: string | null = null;
  if (input.paymentMethod === "cliq" && input.receiptPath) {
    try {
      receiptPath = toStoredObjectPath(input.receiptPath);
      if (!receiptPath) throw new Error("Missing receipt path");
      await assertUploadedFile(receiptPath, ALLOWED_RECEIPTS);
    } catch (error) {
      if (
        error instanceof ObjectNotFoundError ||
        error instanceof UploadedFileValidationError
      ) {
        res.status(400).json({ error: "إيصال التحويل غير موجود أو لم يكتمل رفعه" });
        return;
      }
      req.log.error({ err: error }, "Failed to validate CliQ receipt upload");
      res.status(503).json({
        error: "تعذر التحقق من الإيصال. تأكد من إعداد مساحة تخزين الملفات.",
      });
      return;
    }
  }

  try {
    const requestedItems = input.items?.length
      ? input.items
      : [{ productId: input.productId, quantity: input.quantity }];
    const products = await Promise.all(
      requestedItems.map((item) => getProductById(item.productId)),
    );
    if (products.some((product) => !product || !product.isActive)) {
      res.status(404).json({ error: "أحد المنتجات غير متاح حالياً" });
      return;
    }

    const snapshots = requestedItems.map((item, index) => {
      const product = products[index]!;
      return {
        productId: product.id,
        productTitle: product.title,
        productImagePath: product.imagePath,
        unitPriceFils: product.priceFils,
        quantity: item.quantity,
      };
    });
    const firstItem = snapshots[0]!;
    const productsSubtotalFils = snapshots.reduce(
      (sum, item) => sum + item.unitPriceFils * item.quantity,
      0,
    );
    const deliveryFils = deliveryFeeFilsForSubtotal(productsSubtotalFils);
    const totalFils = productsSubtotalFils + deliveryFils;
    const [order] = await db
      .insert(ordersTable)
      .values({
        productId: firstItem.productId,
        productTitle: firstItem.productTitle,
        productImagePath: firstItem.productImagePath,
        unitPriceFils: firstItem.unitPriceFils,
        quantity: firstItem.quantity,
        totalFils,
        deliveryFils,
        items: snapshots,
        paymentMethod: input.paymentMethod,
        status: ORDER_STATUS.review,
        customerName: input.customerName.trim(),
        customerPhone: input.customerPhone.trim(),
        deliveryAddress: input.deliveryAddress.trim(),
        senderAlias:
          input.paymentMethod === "cliq" ? input.senderAlias?.trim() || null : null,
        receiptPath,
      })
      .returning();

    if (!order) throw new Error("Order insert did not return a row");
    const settings = await getStoreSettings();
    const confirmation = CreateOrderResponse.parse({
      id: order.id,
      productTitle: order.productTitle,
      quantity: order.quantity,
      totalJod: filsToJod(totalFils),
      productsSubtotalJod: filsToJod(productsSubtotalFils),
      deliveryJod: filsToJod(deliveryFils),
      status: order.status,
      whatsappPhone: settings.whatsappPhone,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      deliveryAddress: order.deliveryAddress,
      paymentMethod: order.paymentMethod,
      items: toOrderTrackingDto(order).items,
    });
    res.status(201).json(confirmation);
    enqueueOrderNotification(order.id);
  } catch (error) {
    req.log.error({ err: error }, "Failed to create Prestava order");
    res.status(500).json({ error: "تعذر حفظ الطلب. حاول مرة أخرى." });
  }
});

export default router;
