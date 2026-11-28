-- Jalankan SEKALI pada database portofolioweb yang sudah ada.
-- Script ini aman untuk dijalankan ulang selama kolom/tabel sudah dibuat.
USE portofolioweb;

SET @db_name = DATABASE();
SET @has_whatsapp = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = @db_name AND TABLE_NAME = 'site_settings' AND COLUMN_NAME = 'whatsapp_number');
SET @sql = IF(@has_whatsapp = 0, 'ALTER TABLE site_settings ADD COLUMN whatsapp_number VARCHAR(24) NOT NULL DEFAULT '''' AFTER contact_email', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_hero_en = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = @db_name AND TABLE_NAME = 'site_settings' AND COLUMN_NAME = 'hero_description_en');
SET @sql = IF(@has_hero_en = 0, 'ALTER TABLE site_settings ADD COLUMN hero_description_en TEXT NULL AFTER hero_description', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_about_en = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = @db_name AND TABLE_NAME = 'site_settings' AND COLUMN_NAME = 'about_description_en');
SET @sql = IF(@has_about_en = 0, 'ALTER TABLE site_settings ADD COLUMN about_description_en TEXT NULL AFTER about_description', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;


SET @has_about_title_en = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = @db_name AND TABLE_NAME = 'site_settings' AND COLUMN_NAME = 'about_title_en');
SET @sql = IF(@has_about_title_en = 0, 'ALTER TABLE site_settings ADD COLUMN about_title_en VARCHAR(160) NULL AFTER about_title', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
UPDATE site_settings SET about_title_en = 'About Me' WHERE about_title_en IS NULL OR about_title_en = '';
UPDATE site_settings SET about_title = 'Tentang Saya' WHERE about_title = 'About Me' AND about_title_en = 'About Me';
ALTER TABLE site_settings MODIFY COLUMN about_title_en VARCHAR(160) NOT NULL DEFAULT 'About Me';

UPDATE site_settings SET
  hero_description_en = COALESCE(NULLIF(hero_description_en, ''), 'I build modern, responsive, and interactive websites with attention to detail, performance, and user experience. Let’s turn your digital idea into a product that works beautifully.'),
  about_description_en = COALESCE(NULLIF(about_description_en, ''), 'I enjoy turning ideas into polished, fast, and easy-to-use digital experiences. I combine front-end, back-end, and interface design to create solutions that help businesses grow.');
ALTER TABLE site_settings MODIFY COLUMN hero_description_en TEXT NOT NULL;
ALTER TABLE site_settings MODIFY COLUMN about_description_en TEXT NOT NULL;

CREATE TABLE IF NOT EXISTS pricing_packages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  title_en VARCHAR(120) NOT NULL DEFAULT '',
  slug VARCHAR(140) NOT NULL UNIQUE,
  subtitle VARCHAR(255) NOT NULL DEFAULT '',
  subtitle_en VARCHAR(255) NOT NULL DEFAULT '',
  price_label VARCHAR(100) NOT NULL,
  billing_note VARCHAR(160) NOT NULL DEFAULT '',
  features TEXT NOT NULL,
  features_en TEXT NOT NULL,
  featured TINYINT(1) NOT NULL DEFAULT 0,
  cta_label VARCHAR(100) NOT NULL DEFAULT 'Pilih Paket',
  display_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT IGNORE INTO pricing_packages (title, title_en, slug, subtitle, subtitle_en, price_label, billing_note, features, features_en, featured, cta_label, display_order, is_active) VALUES
('Landing Page', 'Landing Page', 'landing-page', 'Halaman promosi untuk produk, jasa, atau campaign.', 'A focused page for products, services, or campaigns.', 'Rp750.000', 'Sekali bayar · scope standar', '["1 halaman responsif", "Desain modern dan rapi", "Tombol WhatsApp / CTA", "Form inquiry sederhana", "SEO dasar", "1 kali revisi"]', '["1 responsive page", "Modern, polished design", "WhatsApp / CTA button", "Simple inquiry form", "Basic SEO setup", "1 revision"]', 0, 'Pilih Landing Page', 1, 1),
('Company Profile', 'Company Profile', 'company-profile', 'Website profesional untuk memperkenalkan bisnis Anda.', 'A professional website to introduce your business.', 'Rp1.500.000', 'Sekali bayar · 3–5 halaman', '["3–5 halaman utama", "Profil, layanan, dan portofolio", "Tampilan responsif", "Integrasi WhatsApp & peta", "SEO dasar", "2 kali revisi"]', '["3–5 core pages", "About, services, and portfolio", "Responsive layout", "WhatsApp and map integration", "Basic SEO setup", "2 revisions"]', 1, 'Pilih Company Profile', 2, 1),
('Full-Stack Website', 'Full-Stack Website', 'full-stack-website', 'Website dengan database, login, dan admin dashboard.', 'A website with database, authentication, and an admin dashboard.', 'Mulai Rp3.500.000', 'Harga awal · sesuai fitur', '["UI responsif dan interaktif", "Database MySQL", "Login dan autentikasi", "Admin dashboard", "CRUD data inti", "Testing dan deployment setup"]', '["Responsive, interactive UI", "MySQL database", "Login and authentication", "Admin dashboard", "Core data management (CRUD)", "Testing and deployment setup"]', 0, 'Diskusikan Full-Stack', 3, 1),
('Custom Web App', 'Custom Web App', 'custom-web-app', 'Sistem khusus sesuai alur kerja dan kebutuhan bisnis.', 'A tailored system for your business workflow and requirements.', 'Konsultasi', 'Penawaran setelah discovery', '["Analisis kebutuhan", "Fitur dan role khusus", "Integrasi API sesuai kebutuhan", "Database dan dashboard", "Estimasi dan timeline terukur"]', '["Requirements discovery", "Custom features and roles", "API integrations as needed", "Database and dashboard", "Scoped estimate and timeline"]', 0, 'Konsultasi Gratis', 4, 1);


-- Project content translations (ID/EN)
SET @has_title_en = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = @db_name AND TABLE_NAME = 'projects' AND COLUMN_NAME = 'title_en');
SET @sql = IF(@has_title_en = 0, 'ALTER TABLE projects ADD COLUMN title_en VARCHAR(160) NULL AFTER title', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_description_en = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = @db_name AND TABLE_NAME = 'projects' AND COLUMN_NAME = 'description_en');
SET @sql = IF(@has_description_en = 0, 'ALTER TABLE projects ADD COLUMN description_en TEXT NULL AFTER description', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_category_en = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = @db_name AND TABLE_NAME = 'projects' AND COLUMN_NAME = 'category_en');
SET @sql = IF(@has_category_en = 0, 'ALTER TABLE projects ADD COLUMN category_en VARCHAR(80) NULL AFTER category', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

UPDATE projects SET title_en = title WHERE title_en IS NULL OR title_en = '';
UPDATE projects SET description_en = description WHERE description_en IS NULL OR description_en = '';
UPDATE projects SET category_en = category WHERE category_en IS NULL OR category_en = '';
UPDATE projects SET description_en = CASE slug
  WHEN 'e-commerce-platform' THEN 'An online store with a product catalog and a streamlined checkout flow.'
  WHEN 'fitness-tracker-app' THEN 'An activity and fitness progress dashboard with clear data visualizations.'
  WHEN 'ai-content-generator' THEN 'A workspace for organizing ideas, drafts, and a content calendar.'
  WHEN 'crypto-dashboard' THEN 'A market dashboard with asset summaries and price movements.'
  WHEN 'task-management' THEN 'A task manager for tracking status, priorities, and team collaboration.'
  WHEN 'real-estate-platform' THEN 'A property catalog with search, filters, and detailed listings.'
  ELSE description_en END
WHERE slug IN ('e-commerce-platform','fitness-tracker-app','ai-content-generator','crypto-dashboard','task-management','real-estate-platform')
  AND (description_en = description OR description_en IS NULL OR description_en = '');
ALTER TABLE projects MODIFY COLUMN title_en VARCHAR(160) NOT NULL DEFAULT '';
ALTER TABLE projects MODIFY COLUMN description_en TEXT NOT NULL;
ALTER TABLE projects MODIFY COLUMN category_en VARCHAR(80) NOT NULL DEFAULT 'Web App';
