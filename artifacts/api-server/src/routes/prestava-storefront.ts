import { Router, type IRouter, type Request } from "express";
import {
  CreateOrderBody,
  CreateOrderResponse,
  GetStorefrontResponse,
  ListProductsResponse,
} from "@workspace/api-zod";
import { db, ordersTable } from "@workspace/db";
import {
  filsToJod,
  getProductById,
  getStoreSettings,
  jodToFils,
  listProducts,
  toProductDto,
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
  if (input.paymentMethod === "cliq") {
    if (!input.senderAlias?.trim() || !input.receiptPath) {
      res.status(400).json({
        error: "الدفع عبر كليك يتطلب اسم المرسل وإيصال التحويل",
      });
      return;
    }
  }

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
    const product = await getProductById(input.productId);
    if (!product || !product.isActive) {
      res.status(404).json({ error: "المنتج غير متاح حالياً" });
      return;
    }

    const totalFils = product.priceFils * input.quantity;
    const status =
      input.paymentMethod === "cliq"
        ? ORDER_STATUS.awaitingCliq
        : ORDER_STATUS.preparing;
    const [order] = await db
      .insert(ordersTable)
      .values({
        productId: product.id,
        productTitle: product.title,
        productImagePath: product.imagePath,
        unitPriceFils: product.priceFils,
        quantity: input.quantity,
        totalFils,
        paymentMethod: input.paymentMethod,
        status,
        customerName: input.customerName.trim(),
        customerPhone: input.customerPhone.trim(),
        deliveryAddress: input.deliveryAddress.trim(),
        senderAlias:
          input.paymentMethod === "cliq" ? input.senderAlias!.trim() : null,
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
      status: order.status,
      whatsappPhone: settings.whatsappPhone,
    });
    res.status(201).json(confirmation);
    enqueueOrderNotification(order.id);
  } catch (error) {
    req.log.error({ err: error }, "Failed to create Prestava order");
    res.status(500).json({ error: "تعذر حفظ الطلب. حاول مرة أخرى." });
  }
});

export default router;
