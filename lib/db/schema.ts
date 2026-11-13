import { relations } from "drizzle-orm";
import { boolean, date, index, integer, pgEnum, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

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
    stockQuantity: integer("stock_quantity"),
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
    ...timestamps,
  },
  (t) => [index("income_date_idx").on(t.incomeDate)],
);
