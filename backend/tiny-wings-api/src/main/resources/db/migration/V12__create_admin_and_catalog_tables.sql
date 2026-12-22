CREATE TABLE admin_audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    admin_user_id BIGINT NOT NULL,
    action VARCHAR(80) NOT NULL,
    entity_type VARCHAR(64) NOT NULL,
    entity_id BIGINT,
    summary VARCHAR(500) NOT NULL,
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_admin_audit_user FOREIGN KEY (admin_user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX idx_admin_audit_created ON admin_audit_logs (created_at);
CREATE INDEX idx_admin_audit_user_created ON admin_audit_logs (admin_user_id, created_at);

CREATE TABLE product_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(80) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    description VARCHAR(500),
    age_stage_tag VARCHAR(40) NOT NULL DEFAULT 'ALL',
    display_order INT NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL
);

CREATE INDEX idx_product_categories_active_order ON product_categories (active, display_order);

CREATE TABLE retailers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(40) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    allowed_domains VARCHAR(500) NOT NULL,
    affiliate_disclosure VARCHAR(500) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL
);

CREATE TABLE curated_products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_id BIGINT NOT NULL,
    retailer_id BIGINT NOT NULL,
    slug VARCHAR(140) NOT NULL UNIQUE,
    title VARCHAR(180) NOT NULL,
    brand_name VARCHAR(120),
    age_stage_tag VARCHAR(40) NOT NULL,
    summary VARCHAR(600) NOT NULL,
    safety_notes VARCHAR(500),
    editorial_badge VARCHAR(80),
    external_url VARCHAR(1000) NOT NULL,
    affiliate_tagged BOOLEAN NOT NULL DEFAULT FALSE,
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_curated_products_category FOREIGN KEY (category_id) REFERENCES product_categories (id) ON DELETE RESTRICT,
    CONSTRAINT fk_curated_products_retailer FOREIGN KEY (retailer_id) REFERENCES retailers (id) ON DELETE RESTRICT
);

CREATE INDEX idx_curated_products_active_cat ON curated_products (active, category_id);
CREATE INDEX idx_curated_products_active_ret ON curated_products (active, retailer_id);

CREATE TABLE wishlist_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    parent_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    notes VARCHAR(300),
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_wishlist_parent FOREIGN KEY (parent_id) REFERENCES parents (id) ON DELETE CASCADE,
    CONSTRAINT fk_wishlist_product FOREIGN KEY (product_id) REFERENCES curated_products (id) ON DELETE CASCADE,
    CONSTRAINT uk_wishlist_parent_product UNIQUE (parent_id, product_id)
);

CREATE INDEX idx_wishlist_parent_created ON wishlist_items (parent_id, created_at);

INSERT INTO product_categories (slug, name, description, age_stage_tag, display_order, active, created_at, updated_at)
VALUES
  ('feeding-nursing', 'Feeding & Nursing', 'Bottles, bibs, nursing pillows, and mealtime basics.', '0-2y', 1, TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)),
  ('clothing-comfort', 'Clothing & Organic Softs', 'Breathable cotton wraps, sleepsacks, and everyday babywear.', '0-5y', 2, TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)),
  ('baby-care-hygiene', 'Care & Hygiene', 'Gentle bath care, thermometers, and skin essentials.', '0-8y', 3, TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)),
  ('developmental-toys', 'Developmental Books & Toys', 'Age-paced wooden toys, board books, and tactile play.', '0-8y', 4, TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)),
  ('nursery-sleep', 'Nursery & Calm Sleep', 'Swaddles, cribsheets, dim night lamps, and room thermometers.', '0-3y', 5, TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6));

INSERT INTO retailers (code, name, allowed_domains, affiliate_disclosure, enabled, created_at, updated_at)
VALUES
  ('AMAZON_IN', 'Amazon India', 'amazon.in,www.amazon.in,amzn.in,amzn.to', 'Tiny Wings may earn an affiliate commission from qualifying purchases made via Amazon India links.', TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)),
  ('MYNTRA', 'Myntra', 'myntra.com,www.myntra.com', 'External discovery link to Myntra. Tiny Wings may use affiliate tracking where approved.', TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)),
  ('FIRSTCRY', 'FirstCry', 'firstcry.com,www.firstcry.com', 'External discovery link to FirstCry. Tiny Wings may use affiliate tracking where approved.', TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)),
  ('APOLLO_PHARMACY', 'Apollo Pharmacy', 'apollopharmacy.in,www.apollopharmacy.in', 'External discovery link to Apollo Pharmacy. Always consult your pediatrician before health purchases.', TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6));
