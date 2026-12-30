import { relations } from "drizzle-orm";
import { boolean, date, index, integer, jsonb, pgEnum, pgTable, type AnyPgColumn, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const publishStatus = pgEnum("publish_status", ["draft", "published", "archived"]);
export const testimonialStatus = pgEnum("testimonial_status", ["pending", "published", "hidden"]);
export const availability = pgEnum("availability_status", ["available", "out_of_stock", "preorder"]);
export const inquiryType = pgEnum("inquiry_type", ["product", "consultation", "service", "general"]);
export const inquiryStatus = pgEnum("inquiry_status", ["new", "contacted", "follow_up", "converted", "closed", "spam"]);
export const eventName = pgEnum("event_name", ["page_view", "whatsapp_cta_click", "inquiry_form_started", "inquiry_form_submitted"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
};

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  status: publishStatus("status").notNull().default("draft"),
  ...timestamps,
});

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    categoryId: integer("category_id").references(() => categories.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    sku: text("sku").unique(),
    shortDescription: text("short_description"),
    description: text("description"),
    careNotes: text("care_notes").array().notNull().default([]),
    // IDR utuh (tanpa desimal). costPrice PRIVAT: jangan pernah dipilih di query publik.
    sellingPrice: integer("selling_price"),
    costPrice: integer("cost_price"),
    // null = stok belum dilacak. Diubah HANYA lewat lib/stock.ts agar selalu ada jejak mutasi.
    stockQuantity: integer("stock_quantity"),
    minStock: integer("min_stock").notNull().default(2),
    leadTimeDays: integer("lead_time_days").notNull().default(7),
    stockLocation: text("stock_location"),
    supplierId: integer("supplier_id").references((): AnyPgColumn => suppliers.id, { onDelete: "set null" }),
    availability: availability("availability").notNull().default("available"),
    status: publishStatus("status").notNull().default("draft"),
    isSeed: boolean("is_seed").notNull().default(false),
    ...timestamps,
  },
  (t) => [index("products_status_idx").on(t.status), index("products_category_idx").on(t.categoryId), index("products_created_idx").on(t.createdAt)],
);

export const productImages = pgTable("product_images", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  imageUrl: text("image_url").notNull(),
  altText: text("alt_text").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const articleCategories = pgTable("article_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

// Tata letak artikel di hub edukasi & halaman detail: standar, langkah bernomor, atau nilai/poin berkolom.
export const articleLayout = pgEnum("article_layout", ["standard", "steps", "values"]);

export const articles = pgTable("articles", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").references(() => articleCategories.id, { onDelete: "set null" }),
  layout: articleLayout("layout").notNull().default("standard"),
  isFeatured: boolean("is_featured").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  excerpt: text("excerpt"),
  content: text("content").notNull().default(""),
  coverImageUrl: text("cover_image_url"),
  pdfFile: text("pdf_file"),
  status: publishStatus("status").notNull().default("draft"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  isSeed: boolean("is_seed").notNull().default(false),
  ...timestamps,
});

export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  displayName: text("display_name").notNull(),
  content: text("content").notNull(),
  photoUrl: text("photo_url"),
  consentConfirmed: boolean("consent_confirmed").notNull().default(false),
  status: testimonialStatus("status").notNull().default("pending"),
  ...timestamps,
});

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  whatsappNumber: text("whatsapp_number").notNull().unique(),
  email: text("email"),
  ...timestamps,
});

export const inquiries = pgTable(
  "inquiries",
  {
    id: serial("id").primaryKey(),
    // Kunci idempoten dari klien: submit ganda tidak membuat inquiry ganda.
    submissionKey: text("submission_key").notNull(),
    customerId: integer("customer_id").references(() => customers.id),
    customerName: text("customer_name").notNull(),
    whatsappNumber: text("whatsapp_number").notNull(),
    email: text("email"),
    inquiryType: inquiryType("inquiry_type").notNull(),
    productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
    message: text("message"),
    serviceArea: text("service_area"),
    address: text("address"),
    privacyConsent: boolean("privacy_consent").notNull(),
    sourcePath: text("source_path"),
    utmSource: text("utm_source"),
    utmMedium: text("utm_medium"),
    utmCampaign: text("utm_campaign"),
    status: inquiryStatus("status").notNull().default("new"),
    adminNotes: text("admin_notes"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("inquiries_submission_key_idx").on(t.submissionKey),
    index("inquiries_status_idx").on(t.status),
    index("inquiries_created_idx").on(t.createdAt),
  ],
);

export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: serial("id").primaryKey(),
    eventName: eventName("event_name").notNull(),
    path: text("path"),
    anonymousSessionId: text("anonymous_session_id"),
    referrer: text("referrer"),
    placement: text("placement"),
    productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
    inquiryId: integer("inquiry_id").references(() => inquiries.id, { onDelete: "set null" }),
    utmSource: text("utm_source"),
    utmMedium: text("utm_medium"),
    utmCampaign: text("utm_campaign"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("events_created_idx").on(t.createdAt), index("events_name_idx").on(t.eventName)],
);

export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const categoriesRelations = relations(categories, ({ many }) => ({ products: many(products) }));
export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  images: many(productImages),
}));
export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, { fields: [productImages.productId], references: [products.id] }),
}));

export const adminRole = pgEnum("admin_role", ["owner", "editor"]);

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: adminRole("role").notNull().default("owner"),
  ...timestamps,
});

export const adminSessions = pgTable(
  "admin_sessions",
  {
    id: serial("id").primaryKey(),
    adminId: integer("admin_id").notNull().references(() => admins.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("admin_sessions_expires_idx").on(t.expiresAt)],
);

// Keuangan: pencatatan manual sederhana (bukan akuntansi formal). Inquiry dan harga produk BUKAN pemasukan.
export const expenseCategories = pgTable("expense_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  ...timestamps,
});

export const expenses = pgTable(
  "expenses",
  {
    id: serial("id").primaryKey(),
    categoryId: integer("category_id").notNull().references(() => expenseCategories.id, { onDelete: "restrict" }),
    description: text("description").notNull(),
    amount: integer("amount").notNull(),
    expenseDate: date("expense_date").notNull(),
    isFixedCost: boolean("is_fixed_cost").notNull().default(false),
    ...timestamps,
  },
  (t) => [index("expenses_date_idx").on(t.expenseDate)],
);

export const incomeEntries = pgTable(
  "income_entries",
  {
    id: serial("id").primaryKey(),
    description: text("description").notNull(),
    source: text("source"),
    amount: integer("amount").notNull(),
    incomeDate: date("income_date").notNull(),
    inquiryId: integer("inquiry_id").references(() => inquiries.id, { onDelete: "set null" }),
    // Terisi bila dibuat otomatis dari penjualan. Unik: satu penjualan satu pemasukan.
    saleId: integer("sale_id").unique().references((): AnyPgColumn => sales.id, { onDelete: "restrict" }),
    ...timestamps,
  },
  (t) => [index("income_date_idx").on(t.incomeDate)],
);

// ---------- Stok & penjualan ----------
export const suppliers = pgTable("suppliers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  phone: text("phone"),
  notes: text("notes"),
  ...timestamps,
});

export const stockMoveType = pgEnum("stock_move_type", ["opening", "purchase", "propagation", "return", "sale", "sale_void", "dead", "adjustment", "opname"]);
export const saleChannel = pgEnum("sale_channel", ["whatsapp", "instagram", "tiktok", "marketplace", "offline", "other"]);

export const sales = pgTable(
  "sales",
  {
    id: serial("id").primaryKey(),
    submissionKey: text("submission_key").notNull().unique(),
    customerName: text("customer_name"),
    whatsappNumber: text("whatsapp_number"),
    channel: saleChannel("channel").notNull(),
    inquiryId: integer("inquiry_id").references(() => inquiries.id, { onDelete: "set null" }),
    soldOn: date("sold_on").notNull(),
    discount: integer("discount").notNull().default(0),
    total: integer("total").notNull(),
    note: text("note"),
    voidedAt: timestamp("voided_at", { withTimezone: true }),
    adminId: integer("admin_id").references(() => admins.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (t) => [index("sales_sold_on_idx").on(t.soldOn)],
);

// Nama, harga, dan modal disalin saat transaksi supaya laporan lama tidak ikut berubah.
export const saleItems = pgTable(
  "sale_items",
  {
    id: serial("id").primaryKey(),
    saleId: integer("sale_id").notNull().references(() => sales.id, { onDelete: "cascade" }),
    productId: integer("product_id").notNull().references(() => products.id, { onDelete: "restrict" }),
    productName: text("product_name").notNull(),
    quantity: integer("quantity").notNull(),
    unitPrice: integer("unit_price").notNull(),
    unitCost: integer("unit_cost"),
  },
  (t) => [index("sale_items_sale_idx").on(t.saleId), index("sale_items_product_idx").on(t.productId)],
);

export const stockMovements = pgTable(
  "stock_movements",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id").notNull().references(() => products.id, { onDelete: "restrict" }),
    type: stockMoveType("type").notNull(),
    delta: integer("delta").notNull(),
    stockAfter: integer("stock_after").notNull(),
    unitCost: integer("unit_cost"),
    note: text("note"),
    supplierId: integer("supplier_id").references(() => suppliers.id, { onDelete: "set null" }),
    saleId: integer("sale_id").references(() => sales.id, { onDelete: "set null" }),
    adminId: integer("admin_id").references(() => admins.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("stock_moves_product_idx").on(t.productId, t.createdAt), index("stock_moves_created_idx").on(t.createdAt)],
);

// ---------- AI caption ----------
export const aiCaptions = pgTable(
  "ai_captions",
  {
    id: serial("id").primaryKey(),
    inputHash: text("input_hash").notNull(),
    segment: text("segment").notNull(),
    goal: text("goal").notNull(),
    productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
    result: jsonb("result").$type<Record<string, string>>().notNull(),
    model: text("model").notNull(),
    favorite: boolean("favorite").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("ai_captions_hash_idx").on(t.inputHash), index("ai_captions_created_idx").on(t.createdAt)],
);

// Satu baris per panggilan OpenRouter: dasar round robin, cooldown, dan batas harian.
export const aiCalls = pgTable(
  "ai_calls",
  {
    id: serial("id").primaryKey(),
    slot: integer("slot").notNull(),
    status: integer("status"),
    model: text("model"),
    tokens: integer("tokens"),
    blockedUntil: timestamp("blocked_until", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("ai_calls_created_idx").on(t.createdAt)],
);
