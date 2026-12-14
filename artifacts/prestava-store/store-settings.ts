import { createInsertSchema } from "drizzle-zod";
import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { z } from "zod/v4";

export const storeSettingsTable = pgTable("prestava_store_settings", {
  id: integer("id").primaryKey().default(1),
  whatsappPhone: text("whatsapp_phone").notNull().default(""),
  cliqAlias: text("cliq_alias").notNull().default(""),
  cliqAccountName: text("cliq_account_name").notNull().default(""),
  cliqPhone: text("cliq_phone").notNull().default(""),
  cliqWalletType: text("cliq_wallet_type").notNull().default(""),
  backgroundImagePath: text("background_image_path"),
  backgroundOverlay: integer("background_overlay").notNull().default(22),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertStoreSettingsSchema = createInsertSchema(storeSettingsTable).omit({
  updatedAt: true,
});

export type InsertStoreSettings = z.infer<typeof insertStoreSettingsSchema>;
export type StoreSettings = typeof storeSettingsTable.$inferSelect;
