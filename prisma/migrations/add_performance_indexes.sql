-- Performance indexes for production
-- Uses actual snake_case table names from database (@@map directives)

-- Product indexes (most queried table) - table name: "Product" (no map)
CREATE INDEX IF NOT EXISTS idx_products_category ON "Product"("categoryId");
-- idx_products_seller already exists
-- idx_products_name already exists

-- Order indexes (critical for user queries) - table name: "order"
CREATE INDEX IF NOT EXISTS idx_orders_user ON "order"("userId");
CREATE INDEX IF NOT EXISTS idx_orders_status ON "order"("status");
CREATE INDEX IF NOT EXISTS idx_orders_created ON "order"("createdAt" DESC);

-- OrderItem indexes (for order details) - table name: "order_item"
CREATE INDEX IF NOT EXISTS idx_order_items_order ON "order_item"("orderId");
CREATE INDEX IF NOT EXISTS idx_order_items_product ON "order_item"("productId");

-- User indexes (for authentication and lookups) - table name: "user"
CREATE INDEX IF NOT EXISTS idx_users_email ON "user"("email");
CREATE INDEX IF NOT EXISTS idx_users_phone ON "user"("phoneNumber");

-- ProductCategory indexes - table name: "product_category"
CREATE INDEX IF NOT EXISTS idx_categories_name ON "product_category"("name");

-- File indexes (product images) - table name: "File" (no map)
CREATE INDEX IF NOT EXISTS idx_files_product ON "File"("productId");

-- ProductReview indexes - table name: "product_review"
CREATE INDEX IF NOT EXISTS idx_reviews_product ON "product_review"("productId");
CREATE INDEX IF NOT EXISTS idx_reviews_user ON "product_review"("userId");

-- Session indexes (for Better Auth) - table name: "session"
CREATE INDEX IF NOT EXISTS idx_sessions_user ON "session"("userId");
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON "session"("expiresAt");

-- Transaction indexes - table name: "transaction"
CREATE INDEX IF NOT EXISTS idx_transactions_order ON "transaction"("orderId");
CREATE INDEX IF NOT EXISTS idx_transactions_status ON "transaction"("status");

-- Composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_products_category_seller ON "Product"("categoryId", "sellerId");
CREATE INDEX IF NOT EXISTS idx_orders_user_status ON "order"("userId", "status");
CREATE INDEX IF NOT EXISTS idx_orders_user_created ON "order"("userId", "createdAt" DESC);

-- Partial indexes for active/pending records
CREATE INDEX IF NOT EXISTS idx_orders_pending ON "order"("status") WHERE "status" IN ('PENDING', 'PENDING_PAYMENT');
