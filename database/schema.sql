-- PortfolioWeb CMS — MySQL 8+
-- Jalankan file ini di MySQL Workbench atau phpMyAdmin.
CREATE DATABASE IF NOT EXISTS portofolioweb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE portofolioweb;

CREATE TABLE IF NOT EXISTS site_settings (
  id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
  site_name VARCHAR(120) NOT NULL DEFAULT 'GEVORA',
  owner_name VARCHAR(120) NOT NULL DEFAULT 'GEVORA',
  job_title VARCHAR(180) NOT NULL DEFAULT 'Full Stack Developer & UI Designer',
  hero_greeting VARCHAR(80) NOT NULL DEFAULT 'Hi, I''m',
  hero_description TEXT NOT NULL,
  about_title VARCHAR(120) NOT NULL DEFAULT 'Tentang Saya',
  about_title_en VARCHAR(160) NOT NULL DEFAULT 'About Me',
  about_description TEXT NOT NULL,
  education_stat VARCHAR(24) NOT NULL DEFAULT '5+',
  experience_stat VARCHAR(24) NOT NULL DEFAULT '10+',
  projects_stat VARCHAR(24) NOT NULL DEFAULT '100+',
  location VARCHAR(120) NOT NULL DEFAULT 'Indonesia',
  contact_email VARCHAR(190) NOT NULL DEFAULT 'hello@example.com',
  whatsapp_number VARCHAR(24) NOT NULL DEFAULT '',
  hero_description_en TEXT NOT NULL,
  about_description_en TEXT NOT NULL,
  cv_url VARCHAR(500) NOT NULL DEFAULT '',
  profile_image_url VARCHAR(500) NOT NULL DEFAULT '/images/profile.png',
  about_image_url VARCHAR(500) NOT NULL DEFAULT '',
  contact_image_url VARCHAR(500) NOT NULL DEFAULT '',
  footer_text VARCHAR(255) NOT NULL DEFAULT 'Crafted with focus, curiosity, and a little orange energy.',
  instagram_url VARCHAR(500) NOT NULL DEFAULT '',
  github_url VARCHAR(500) NOT NULL DEFAULT '',
  linkedin_url VARCHAR(500) NOT NULL DEFAULT '',
  youtube_url VARCHAR(500) NOT NULL DEFAULT '',
  public_content_json LONGTEXT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS admins (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('owner', 'editor') NOT NULL DEFAULT 'editor',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS skills (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  category VARCHAR(80) NOT NULL DEFAULT 'Development',
  proficiency TINYINT UNSIGNED NOT NULL DEFAULT 80,
  color VARCHAR(24) NOT NULL DEFAULT '#ff7900',
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_skill_proficiency CHECK (proficiency BETWEEN 0 AND 100)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS projects (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  title_en VARCHAR(160) NOT NULL DEFAULT '',
  slug VARCHAR(180) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  description_en TEXT NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'Web App',
  category_en VARCHAR(80) NOT NULL DEFAULT 'Web App',
  cover_image VARCHAR(500) NOT NULL DEFAULT '',
  project_url VARCHAR(500) NOT NULL DEFAULT '',
  repo_url VARCHAR(500) NOT NULL DEFAULT '',
  featured TINYINT(1) NOT NULL DEFAULT 0,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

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

CREATE TABLE IF NOT EXISTS messages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  subject VARCHAR(180) NOT NULL DEFAULT 'New portfolio inquiry',
  message TEXT NOT NULL,
  status ENUM('unread', 'read', 'replied') NOT NULL DEFAULT 'unread',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_messages_status_created (status, created_at)
) ENGINE=InnoDB;

INSERT INTO site_settings (
  id, site_name, owner_name, job_title, hero_greeting, hero_description,
  about_title, about_title_en, about_description, education_stat, experience_stat, projects_stat,
  location, contact_email, whatsapp_number, hero_description_en, about_description_en, cv_url, profile_image_url, about_image_url, contact_image_url,
  footer_text, instagram_url, github_url, linkedin_url, youtube_url
) VALUES (
  1, 'GEVORA', 'GEVORA', 'Full Stack Developer', 'Hi, I''m',
  'Saya membangun website modern, responsif, dan interaktif dengan perhatian pada detail, performa, serta pengalaman pengguna. Mari wujudkan ide digital Anda menjadi produk yang berfungsi dengan baik.',
  'Tentang Saya', 'About Me',
  'Saya adalah developer yang senang mengubah ide menjadi pengalaman digital yang rapi, cepat, dan mudah digunakan. Saya menggabungkan pengembangan front-end, back-end, dan desain antarmuka untuk membuat solusi yang benar-benar membantu bisnis berkembang.',
  '5+', '10+', '100+', 'Indonesia', 'hello@example.com', '',
  'I build modern, responsive, and interactive websites with attention to detail, performance, and user experience. Let’s turn your digital idea into a product that works beautifully.',
  'I enjoy turning ideas into polished, fast, and easy-to-use digital experiences. I combine front-end, back-end, and interface design to create solutions that help businesses grow.',
  '',
  '/images/profile.png', '', '',
  'Crafted with focus, curiosity, and a little orange energy.',
  'https://instagram.com/', 'https://github.com/', 'https://linkedin.com/', 'https://youtube.com/'
) ON DUPLICATE KEY UPDATE id = id;

INSERT IGNORE INTO skills (name, category, proficiency, color, display_order) VALUES
  ('Laravel', 'Backend', 95, '#ff7b36', 1),
  ('Framer Motion', 'Animation', 88, '#b95cff', 2),
  ('Vue', 'Frontend', 90, '#41b883', 3),
  ('React', 'Frontend', 92, '#61dafb', 4),
  ('Tailwind CSS', 'Styling', 94, '#22c5d8', 5),
  ('Firebase', 'Backend', 84, '#ffca28', 6),
  ('Python', 'Programming', 82, '#28b98b', 7),
  ('Vite', 'Tooling', 89, '#bd65ed', 8);

INSERT IGNORE INTO pricing_packages (title, title_en, slug, subtitle, subtitle_en, price_label, billing_note, features, features_en, featured, cta_label, display_order, is_active) VALUES
('Landing Page', 'Landing Page', 'landing-page', 'Halaman promosi untuk produk, jasa, atau campaign.', 'A focused page for products, services, or campaigns.', 'Rp750.000', 'Sekali bayar · scope standar', '["1 halaman responsif", "Desain modern dan rapi", "Tombol WhatsApp / CTA", "Form inquiry sederhana", "SEO dasar", "1 kali revisi"]', '["1 responsive page", "Modern, polished design", "WhatsApp / CTA button", "Simple inquiry form", "Basic SEO setup", "1 revision"]', 0, 'Pilih Landing Page', 1, 1),
('Company Profile', 'Company Profile', 'company-profile', 'Website profesional untuk memperkenalkan bisnis Anda.', 'A professional website to introduce your business.', 'Rp1.500.000', 'Sekali bayar · 3–5 halaman', '["3–5 halaman utama", "Profil, layanan, dan portofolio", "Tampilan responsif", "Integrasi WhatsApp & peta", "SEO dasar", "2 kali revisi"]', '["3–5 core pages", "About, services, and portfolio", "Responsive layout", "WhatsApp and map integration", "Basic SEO setup", "2 revisions"]', 1, 'Pilih Company Profile', 2, 1),
('Full-Stack Website', 'Full-Stack Website', 'full-stack-website', 'Website dengan database, login, dan admin dashboard.', 'A website with database, authentication, and an admin dashboard.', 'Mulai Rp3.500.000', 'Harga awal · sesuai fitur', '["UI responsif dan interaktif", "Database MySQL", "Login dan autentikasi", "Admin dashboard", "CRUD data inti", "Testing dan deployment setup"]', '["Responsive, interactive UI", "MySQL database", "Login and authentication", "Admin dashboard", "Core data management (CRUD)", "Testing and deployment setup"]', 0, 'Diskusikan Full-Stack', 3, 1),
('Custom Web App', 'Custom Web App', 'custom-web-app', 'Sistem khusus sesuai alur kerja dan kebutuhan bisnis.', 'A tailored system for your business workflow and requirements.', 'Konsultasi', 'Penawaran setelah discovery', '["Analisis kebutuhan", "Fitur dan role khusus", "Integrasi API sesuai kebutuhan", "Database dan dashboard", "Estimasi dan timeline terukur"]', '["Requirements discovery", "Custom features and roles", "API integrations as needed", "Database and dashboard", "Scoped estimate and timeline"]', 0, 'Konsultasi Gratis', 4, 1);

INSERT IGNORE INTO projects (title, title_en, slug, description, description_en, category, category_en, cover_image, project_url, repo_url, featured, display_order) VALUES
  ('E-Commerce Platform', 'E-Commerce Platform', 'e-commerce-platform', 'Platform belanja online dengan katalog produk dan checkout yang ringkas.', 'An online store with a product catalog and a streamlined checkout flow.', 'Web App', 'Web App', '', '', '', 1, 1),
  ('Fitness Tracker App', 'Fitness Tracker App', 'fitness-tracker-app', 'Dashboard aktivitas dan progres kebugaran dengan visualisasi data.', 'An activity and fitness progress dashboard with clear data visualizations.', 'Mobile App', 'Mobile App', '', '', '', 0, 2),
  ('AI Content Generator', 'AI Content Generator', 'ai-content-generator', 'Workspace untuk menyusun ide, draft, dan kalender konten.', 'A workspace for organizing ideas, drafts, and a content calendar.', 'AI Tool', 'AI Tool', '', '', '', 1, 3),
  ('Crypto Dashboard', 'Crypto Dashboard', 'crypto-dashboard', 'Dashboard market dengan ringkasan aset dan perubahan harga.', 'A market dashboard with asset summaries and price movements.', 'Dashboard', 'Dashboard', '', '', '', 0, 4),
  ('Task Management', 'Task Management', 'task-management', 'Manajemen pekerjaan dengan status, prioritas, dan kolaborasi tim.', 'A task manager for tracking status, priorities, and team collaboration.', 'Productivity', 'Productivity', '', '', '', 0, 5),
  ('Real Estate Platform', 'Real Estate Platform', 'real-estate-platform', 'Katalog properti dengan pencarian, filter, dan detail listing.', 'A property catalog with search, filters, and detailed listings.', 'Web App', 'Web App', '', '', '', 0, 6);


-- Business workspace tables (also available as migration 002 for existing installations).
CREATE TABLE IF NOT EXISTS clients (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  company VARCHAR(180) NOT NULL DEFAULT '',
  email VARCHAR(190) NULL,
  phone VARCHAR(32) NOT NULL DEFAULT '',
  address TEXT NULL,
  notes TEXT NULL,
  status ENUM('active','archived') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_clients_name (name),
  INDEX idx_clients_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS invoices (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  invoice_number VARCHAR(40) NOT NULL UNIQUE,
  public_token CHAR(48) NOT NULL UNIQUE,
  client_id BIGINT UNSIGNED NULL,
  client_name VARCHAR(160) NOT NULL,
  client_company VARCHAR(180) NOT NULL DEFAULT '',
  client_email VARCHAR(190) NULL,
  client_phone VARCHAR(32) NOT NULL DEFAULT '',
  client_address TEXT NULL,
  issue_date DATE NOT NULL,
  due_date DATE NULL,
  subtotal DECIMAL(15,2) NOT NULL DEFAULT 0,
  discount_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
  total_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
  paid_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
  status ENUM('draft','sent','dp_paid','paid','overdue','cancelled') NOT NULL DEFAULT 'draft',
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_invoices_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL,
  INDEX idx_invoices_status_date (status, issue_date),
  INDEX idx_invoices_due_date (due_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS invoice_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  invoice_id BIGINT UNSIGNED NOT NULL,
  description VARCHAR(255) NOT NULL,
  quantity DECIMAL(10,2) NOT NULL DEFAULT 1,
  unit_price DECIMAL(15,2) NOT NULL DEFAULT 0,
  line_total DECIMAL(15,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_invoice_items_invoice FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
  INDEX idx_invoice_items_invoice (invoice_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS invoice_payments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  invoice_id BIGINT UNSIGNED NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  payment_date DATE NOT NULL,
  payment_method VARCHAR(40) NOT NULL DEFAULT 'manual',
  notes VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_invoice_payments_invoice FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
  INDEX idx_invoice_payments_date (payment_date),
  INDEX idx_invoice_payments_invoice (invoice_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
