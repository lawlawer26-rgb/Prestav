import { and, desc, eq } from "drizzle-orm";
import {
  db,
  ordersTable,
  productsTable,
  storeSettingsTable,
} from "@workspace/db";

export const ORDER_STATUS = {
  review: "قيد المراجعة",
  preparing: "قيد التجهيز",
  shipped: "تم الشحن",
  delivered: "تم التوصيل",
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

export async function getStoreSettings() {
  await db
    .insert(storeSettingsTable)
    .values({ id: 1 })
    .onConflictDoNothing({ target: storeSettingsTable.id });
  const [settings] = await db
    .select()
    .from(storeSettingsTable)
    .where(eq(storeSettingsTable.id, 1))
    .limit(1);
  if (!settings) throw new Error("Store settings could not be loaded");
  return settings;
}

export function toPublicSettings(settings: Awaited<ReturnType<typeof getStoreSettings>>) {
  return {
    whatsappPhone: settings.whatsappPhone,
    cliqAlias: settings.cliqAlias,
    cliqAccountName: settings.cliqAccountName,
    cliqPhone: settings.cliqPhone,
    cliqWalletType: settings.cliqWalletType,
    backgroundImageUrl: settings.backgroundImagePath
      ? toAssetUrl(settings.backgroundImagePath)
      : null,
    backgroundOverlay: settings.backgroundOverlay,
  };
}

export function toAssetUrl(value: string) {
  return value.startsWith("/objects/") ? `/api/storage${value}` : value;
}

export function toStoredObjectPath(value: string | null | undefined) {
  if (!value) return null;
  let path = value;
  if (value.startsWith("/api/storage/objects/")) {
    path = value.slice("/api/storage".length);
  }
  if (!/^\/objects\/uploads\/[a-f0-9-]{36}$/i.test(path)) {
    throw new Error("Invalid uploaded file path");
  }
  return path;
}

export function normalizeAssetReference(value: string | null | undefined) {
  if (!value) return null;
  if (value.startsWith("/objects/") || value.startsWith("/api/storage/objects/")) {
    return toStoredObjectPath(value);
  }
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "https:") return parsed.toString();
  } catch {
    // Fall through to a consistent invalid-path error.
  }
  throw new Error("Image must be an uploaded file or an HTTPS URL");
}

export function toProductDto(product: typeof productsTable.$inferSelect) {
  return {
    id: product.id,
    title: product.title,
    description: product.description,
    priceJod: filsToJod(product.priceFils),
    imageUrl: product.imagePath ? toAssetUrl(product.imagePath) : null,
    isActive: product.isActive,
    createdAt: product.createdAt.toISOString(),
  };
}

export function toOrderDto(
  order: typeof ordersTable.$inferSelect,
) {
  const status =
    order.status === "بانتظار تأكيد كليك" ? ORDER_STATUS.review : order.status;
  const snapshots = order.items?.length
    ? order.items
    : [{
        productId: order.productId,
        productTitle: order.productTitle,
        productImagePath: order.productImagePath,
        unitPriceFils: order.unitPriceFils,
        quantity: order.quantity,
      }];
  const items = snapshots.map((item) => ({
    productId: item.productId,
    productTitle: item.productTitle,
    productImageUrl: item.productImagePath
      ? toAssetUrl(item.productImagePath)
      : null,
    unitPriceJod: filsToJod(item.unitPriceFils),
    quantity: item.quantity,
    totalJod: filsToJod(item.unitPriceFils * item.quantity),
  }));
  return {
    id: order.id,
    productId: order.productId,
    productTitle: order.productTitle,
    productImageUrl: order.productImagePath
      ? toAssetUrl(order.productImagePath)
      : null,
    unitPriceJod: filsToJod(order.unitPriceFils),
    quantity: order.quantity,
    totalJod: filsToJod(order.totalFils),
    productsSubtotalJod: filsToJod(order.totalFils - order.deliveryFils),
    deliveryJod: filsToJod(order.deliveryFils),
    paymentMethod: order.paymentMethod,
    status,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    deliveryAddress: order.deliveryAddress,
    senderAlias: order.senderAlias,
    hasReceipt: Boolean(order.receiptPath),
    receiptUrl: order.receiptPath
      ? `/api/admin/orders/${order.id}/receipt`
      : null,
    createdAt: order.createdAt.toISOString(),
    items,
  };
}

export function toOrderTrackingDto(order: typeof ordersTable.$inferSelect) {
  const dto = toOrderDto(order);
  return {
    id: dto.id,
    status: dto.status,
    paymentMethod: dto.paymentMethod,
    customerName: dto.customerName,
    deliveryAddress: dto.deliveryAddress,
    totalJod: dto.totalJod,
    productsSubtotalJod: dto.productsSubtotalJod,
    deliveryJod: dto.deliveryJod,
    createdAt: dto.createdAt,
    items: dto.items,
  };
}

export function jodToFils(amount: number) {
  return Math.round(amount * 1000);
}

export function deliveryFeeFilsForSubtotal(productsSubtotalFils: number) {
  if (productsSubtotalFils < 10_000) return 2_000;
  if (productsSubtotalFils <= 15_000) return 1_000;
  return 0;
}

export function filsToJod(amount: number) {
  return Number((amount / 1000).toFixed(3));
}

export async function getReferencedStoreAsset(objectPath: string) {
  const [product] = await db
    .select({ id: productsTable.id })
    .from(productsTable)
    .where(eq(productsTable.imagePath, objectPath))
    .limit(1);
  if (product) return true;

  const [setting] = await db
    .select({ id: storeSettingsTable.id })
    .from(storeSettingsTable)
    .where(
      and(
        eq(storeSettingsTable.id, 1),
        eq(storeSettingsTable.backgroundImagePath, objectPath),
      ),
    )
    .limit(1);
  return Boolean(setting);
}

export async function getProductById(productId: number) {
  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, productId))
    .limit(1);
  return product ?? null;
}

export async function getOrderById(orderId: number) {
  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.id, orderId))
    .limit(1);
  return order ?? null;
}

export async function listProducts(activeOnly: boolean) {
  return db
    .select()
    .from(productsTable)
    .where(activeOnly ? eq(productsTable.isActive, true) : undefined)
    .orderBy(desc(productsTable.createdAt));
}

export async function listOrders() {
  return db
    .select()
    .from(ordersTable)
    .orderBy(desc(ordersTable.createdAt))
    .limit(250);
}

