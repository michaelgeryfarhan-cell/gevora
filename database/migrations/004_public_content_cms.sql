-- Public copywriting, bilingual section content, and typography presets for the website CMS.
-- Safe to run on an existing GEVORA database. Existing settings and content are preserved.
USE portofolioweb;

ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS public_content_json LONGTEXT NULL AFTER youtube_url;
