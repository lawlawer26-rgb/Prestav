import { Router, type IRouter, type Request } from "express";
import { eq } from "drizzle-orm";
import {
  AdminLoginBody,
  AdminLoginResponse,
  AdminLogoutResponse,
  CreateProductBody,
  CreateProductResponse,
  DeleteProductParams,
  DeleteProductResponse,
  GetAdminOrderParams,
  GetAdminOrderResponse,
  GetAdminOverviewResponse,
  GetAdminSessionResponse,
  GetAdminSettingsResponse,
  ListAdminOrdersResponse,
  ListAdminProductsResponse,
  UpdateAdminSettingsBody,
  UpdateAdminSettingsResponse,
  UpdateOrderStatusBody,
  UpdateOrderStatusParams,
  UpdateOrderStatusResponse,
  UpdateProductBody,
  UpdateProductParams,
  UpdateProductResponse,
} from "@workspace/api-zod";
import { db, ordersTable, productsTable, storeSettingsTable } from "@workspace/db";
import {
  clearAdminSessionCookie,
  clearLoginFailures,
  isAdminAuthenticated,
  isLoginRateLimited,
  matchesAdminPassword,
  recordLoginFailure,
  requireAdmin,
  setAdminSessionCookie,
} from "../lib/admin-auth";
import {
  filsToJod,
  getOrderById,
  getStoreSettings,
  jodToFils,
  listOrders,
  listProducts,
  normalizeAssetReference,
  ORDER_STATUS,
  toOrderDto,
  toProductDto,
  toPublicSettings,
} from "../lib/prestava";
import {
  assertUploadedFile,
  UploadedFileValidationError,
} from "./prestava-storage";
import { ObjectNotFoundError } from "../lib/objectStorage";

const router: IRouter = Router();
const ALLOWED_IMAGES = new Set(["image/jpeg", "image/png", "image/webp"]);

function clientKey(req: Request) {
  return req.ip || req.socket.remoteAddress || "unknown";
}

async function validatedImagePath(value: string | null | undefined) {
  const reference = normalizeAssetReference(value);
  if (reference?.startsWith("/objects/")) {
    await assertUploadedFile(reference, ALLOWED_IMAGES);
  }
  return reference;
}

router.get("/admin/session", (req, res) => {
  res.json(GetAdminSessionResponse.parse({ authenticated: isAdminAuthenticated(req) }));
});

router.post("/admin/session", (req, res) => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "يرجى إدخال كلمة المرور" });
    return;
  }

  const ip = clientKey(req);
  if (isLoginRateLimited(ip)) {
    res.status(429).json({ error: "محاولات كثيرة. انتظر 15 دقيقة ثم حاول مجدداً." });
    return;
  }
  if (!process.env.ADMIN_PASSWORD || !process.env.SESSION_SECRET) {
    res.status(503).json({ error: "إعداد دخول الإدارة غير مكتمل" });
    return;
  }
  if (!matchesAdminPassword(parsed.data.password)) {
    recordLoginFailure(ip);
    res.status(401).json({ error: "كلمة المرور غير صحيحة" });
    return;
  }

  clearLoginFailures(ip);
  setAdminSessionCookie(res);
  res.json(AdminLoginResponse.parse({ authenticated: true }));
});

router.delete("/admin/session", (_req, res) => {
  clearAdminSessionCookie(res);
  res.json(AdminLogoutResponse.parse({ success: true }));
});

router.use("/admin", requireAdmin);

router.get("/admin/overview", async (req, res) => {
  try {
    const orders = await db
      .select({
        status: ordersTable.status,
        paymentMethod: ordersTable.paymentMethod,
        totalFils: ordersTable.totalFils,
      })
      .from(ordersTable);
    const overview = {
      totalOrders: orders.length,
      awaitingCliq: orders.filter(
        (order) =>
          (order.status === ORDER_STATUS.review ||
            order.status === "بانتظار تأكيد كليك") &&
          order.paymentMethod === "cliq",
      ).length,
      preparing: orders.filter(
        (order) => order.status === ORDER_STATUS.preparing,
      ).length,
      delivered: orders.filter(
        (order) => order.status === ORDER_STATUS.delivered,
      ).length,
      totalRevenueJod: filsToJod(
        orders.reduce((total, order) => total + order.totalFils, 0),
      ),
    };
    res.json(GetAdminOverviewResponse.parse(overview));
  } catch (error) {
    req.log.error({ err: error }, "Failed to load Prestava order overview");
    res.status(500).json({ error: "تعذر تحميل ملخص الطلبات" });
  }
});

router.get("/admin/orders", async (req, res) => {
  try {
    const orders = await listOrders();
    res.json(ListAdminOrdersResponse.parse(orders.map(toOrderDto)));
  } catch (error) {
    req.log.error({ err: error }, "Failed to load Prestava orders");
    res.status(500).json({ error: "تعذر تحميل الطلبات" });
  }
});

router.get("/admin/orders/:orderId", async (req, res) => {
  const parsed = GetAdminOrderParams.safeParse({
    orderId: Number(req.params.orderId),
  });
  if (!parsed.success) {
    res.status(400).json({ error: "رقم الطلب غير صالح" });
    return;
  }
  try {
    const order = await getOrderById(parsed.data.orderId);
    if (!order) {
      res.status(404).json({ error: "الطلب غير موجود" });
      return;
    }
    res.json(GetAdminOrderResponse.parse(toOrderDto(order)));
  } catch (error) {
    req.log.error({ err: error }, "Failed to load Prestava order");
    res.status(500).json({ error: "تعذر تحميل بيانات الطلب" });
  }
});

router.patch("/admin/orders/:orderId", async (req, res) => {
  const params = UpdateOrderStatusParams.safeParse({
    orderId: Number(req.params.orderId),
  });
  const body = UpdateOrderStatusBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: "حالة الطلب غير صالحة" });
    return;
  }
  try {
    const [order] = await db
      .update(ordersTable)
      .set({ status: body.data.status })
      .where(eq(ordersTable.id, params.data.orderId))
      .returning();
    if (!order) {
      res.status(404).json({ error: "الطلب غير موجود" });
      return;
    }
    res.json(UpdateOrderStatusResponse.parse(toOrderDto(order)));
  } catch (error) {
    req.log.error({ err: error }, "Failed to update Prestava order status");
    res.status(500).json({ error: "تعذر تحديث حالة الطلب" });
  }
});

router.get("/admin/products", async (req, res) => {
  try {
    const products = await listProducts(false);
    res.json(ListAdminProductsResponse.parse(products.map(toProductDto)));
  } catch (error) {
    req.log.error({ err: error }, "Failed to load admin product catalog");
    res.status(500).json({ error: "تعذر تحميل المنتجات" });
  }
});

router.post("/admin/products", async (req, res) => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "يرجى التحقق من بيانات المنتج" });
    return;
  }
  try {
    const imagePath = await validatedImagePath(parsed.data.imageUrl);
    const [product] = await db
      .insert(productsTable)
      .values({
        title: parsed.data.title.trim(),
        description: parsed.data.description.trim(),
        priceFils: jodToFils(parsed.data.priceJod),
        imagePath,
        isActive: parsed.data.isActive ?? true,
      })
      .returning();
    if (!product) throw new Error("Product insert did not return a row");
    res.status(201).json(CreateProductResponse.parse(toProductDto(product)));
  } catch (error) {
    if (
      error instanceof ObjectNotFoundError ||
      error instanceof UploadedFileValidationError
    ) {
      res.status(400).json({ error: "صورة المنتج غير موجودة أو لم يكتمل رفعها" });
      return;
    }
    if (error instanceof Error && error.message.includes("Invalid uploaded file")) {
      res.status(400).json({ error: "رابط صورة المنتج غير صالح" });
      return;
    }
    req.log.error({ err: error }, "Failed to create Prestava product");
    res.status(503).json({ error: "تعذر حفظ المنتج أو التحقق من صورته" });
  }
});

router.patch("/admin/products/:productId", async (req, res) => {
  const params = UpdateProductParams.safeParse({
    productId: Number(req.params.productId),
  });
  const parsed = UpdateProductBody.safeParse(req.body);
  if (!params.success || !parsed.success) {
    res.status(400).json({ error: "يرجى التحقق من بيانات المنتج" });
    return;
  }
  try {
    const update: Partial<typeof productsTable.$inferInsert> = {};
    if (parsed.data.title !== undefined) update.title = parsed.data.title.trim();
    if (parsed.data.description !== undefined) {
      update.description = parsed.data.description.trim();
    }
    if (parsed.data.priceJod !== undefined) {
      update.priceFils = jodToFils(parsed.data.priceJod);
    }
    if (parsed.data.imageUrl !== undefined) {
      update.imagePath = await validatedImagePath(parsed.data.imageUrl);
    }
    if (parsed.data.isActive !== undefined) update.isActive = parsed.data.isActive;
    const [product] = await db
      .update(productsTable)
      .set(update)
      .where(eq(productsTable.id, params.data.productId))
      .returning();
    if (!product) {
      res.status(404).json({ error: "المنتج غير موجود" });
      return;
    }
    res.json(UpdateProductResponse.parse(toProductDto(product)));
  } catch (error) {
    if (
      error instanceof ObjectNotFoundError ||
      error instanceof UploadedFileValidationError
    ) {
      res.status(400).json({ error: "صورة المنتج غير موجودة أو لم يكتمل رفعها" });
      return;
    }
    req.log.error({ err: error }, "Failed to update Prestava product");
    res.status(503).json({ error: "تعذر تحديث المنتج أو التحقق من صورته" });
  }
});

router.delete("/admin/products/:productId", async (req, res) => {
  const params = DeleteProductParams.safeParse({
    productId: Number(req.params.productId),
  });
  if (!params.success) {
    res.status(400).json({ error: "رقم المنتج غير صالح" });
    return;
  }
  try {
    const deleted = await db
      .delete(productsTable)
      .where(eq(productsTable.id, params.data.productId))
      .returning({ id: productsTable.id });
    if (!deleted.length) {
      res.status(404).json({ error: "المنتج غير موجود" });
      return;
    }
    res.json(DeleteProductResponse.parse({ success: true }));
  } catch (error) {
    req.log.error({ err: error }, "Failed to delete Prestava product");
    res.status(500).json({ error: "تعذر حذف المنتج" });
  }
});

router.get("/admin/settings", async (req, res) => {
  try {
    const settings = await getStoreSettings();
    res.json(GetAdminSettingsResponse.parse(toPublicSettings(settings)));
  } catch (error) {
    req.log.error({ err: error }, "Failed to load Prestava admin settings");
    res.status(500).json({ error: "تعذر تحميل إعدادات المتجر" });
  }
});

router.patch("/admin/settings", async (req, res) => {
  const parsed = UpdateAdminSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "يرجى التحقق من إعدادات المتجر" });
    return;
  }
  try {
    await getStoreSettings();
    const update: Partial<typeof storeSettingsTable.$inferInsert> = {};
    if (parsed.data.whatsappPhone !== undefined) {
      update.whatsappPhone = parsed.data.whatsappPhone.trim();
    }
    if (parsed.data.cliqAlias !== undefined) {
      update.cliqAlias = parsed.data.cliqAlias.trim();
    }
    if (parsed.data.cliqAccountName !== undefined) {
      update.cliqAccountName = parsed.data.cliqAccountName.trim();
    }
    if (parsed.data.cliqPhone !== undefined) {
      update.cliqPhone = parsed.data.cliqPhone.trim();
    }
    if (parsed.data.cliqWalletType !== undefined) {
      update.cliqWalletType = parsed.data.cliqWalletType.trim();
    }
    if (parsed.data.backgroundOverlay !== undefined) {
      update.backgroundOverlay = parsed.data.backgroundOverlay;
    }
    if (parsed.data.backgroundImageUrl !== undefined) {
      const path = await validatedImagePath(parsed.data.backgroundImageUrl);
      update.backgroundImagePath = path;
    }
    const [settings] = await db
      .update(storeSettingsTable)
      .set(update)
      .where(eq(storeSettingsTable.id, 1))
      .returning();
    if (!settings) throw new Error("Store settings update did not return a row");
    res.json(
      UpdateAdminSettingsResponse.parse(toPublicSettings(settings)),
    );
  } catch (error) {
    if (
      error instanceof ObjectNotFoundError ||
      error instanceof UploadedFileValidationError
    ) {
      res.status(400).json({ error: "صورة الخلفية غير موجودة أو لم يكتمل رفعها" });
      return;
    }
    req.log.error({ err: error }, "Failed to update Prestava settings");
    res.status(503).json({ error: "تعذر حفظ الإعدادات أو التحقق من صورة الخلفية" });
  }
});

export default router;
