import { createInsertSchema } from "drizzle-zod";
import { bigint, integer, jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { z } from "zod/v4";

export type OrderLineSnapshot = {
  productId: number;
  productTitle: string;
  productImagePath: string | null;
  unitPriceFils: number;
  quantity: number;
};

export const ordersTable = pgTable("prestava_orders", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull(),
  productTitle: text("product_title").notNull(),
  productImagePath: text("product_image_path"),
  unitPriceFils: bigint("unit_price_fils", { mode: "number" }).notNull(),
  quantity: integer("quantity").notNull(),
  totalFils: bigint("total_fils", { mode: "number" }).notNull(),
  deliveryFils: bigint("delivery_fils", { mode: "number" }).notNull().default(0),
  items: jsonb("items").$type<OrderLineSnapshot[]>(),
  paymentMethod: text("payment_method").notNull(),
  status: text("status").notNull(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  deliveryAddress: text("delivery_address").notNull(),
  senderAlias: text("sender_alias"),
  receiptPath: text("receipt_path"),
  whatsappStatus: text("whatsapp_status").notNull().default("pending"),
  whatsappAttempts: integer("whatsapp_attempts").notNull().default(0),
  whatsappLastError: text("whatsapp_last_error"),
  whatsappSentAt: timestamp("whatsapp_sent_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertOrderSchema = createInsertSchema(ordersTable).omit({
  id: true,
  createdAt: true,
  whatsappStatus: true,
  whatsappAttempts: true,
  whatsappLastError: true,
  whatsappSentAt: true,
});

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;
