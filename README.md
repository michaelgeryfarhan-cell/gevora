# PortfolioWeb — Next.js + MySQL CMS

Nama folder proyek: `portofolioweb` · Nama database MySQL: `portofolioweb`.

Website portfolio responsif dengan panel admin MySQL. Desain dasarnya mengikuti referensi desktop/mobile yang diberikan, memakai ilustrasi karakter PNG Anda, palet navy-oranye, dan kini dilengkapi tema terang/gelap, bahasa Indonesia/English, halaman layanan tanpa nominal harga publik, konsultasi WhatsApp, Motion, dan GSAP.

## Pembaruan fitur

- Toggle tema Light / Dark, preferensi disimpan di browser.
- Toggle Bahasa Indonesia / English, preferensi disimpan di browser.
- Animasi UI memakai Motion for React (`motion/react`) dan GSAP ScrollTrigger untuk parallax yang dibatasi ke desktop serta menghormati `prefers-reduced-motion`.
- My Skills dibuat dua kolom ringkas di layar mobile agar tidak memakan tinggi halaman.
- Tautan sosial media hanya berada di footer.
- Beranda menampilkan bagian Layanan (Landing Page, Business Website, dan Full-Stack Application) tanpa menampilkan nominal harga. Penawaran disusun berdasarkan scope proyek melalui brief/WhatsApp.
- Data paket harga tetap tersimpan di Admin → Pricing untuk kebutuhan internal; chatbot publik tidak membocorkan nominal harga dan mengarahkan pengunjung untuk meminta penawaran.
- Admin CMS memiliki menu Pricing untuk tambah, edit, hapus, mengurutkan, menampilkan/menyembunyikan paket, serta mengisi copy Indonesia dan English.
- Admin Workspace mencakup dashboard pembayaran, grafik cash flow 6 bulan, direktori klien, dan invoice dengan item, diskon, DP, status, serta tautan publik.
- Tombol utama di Contact membuka WhatsApp langsung. Halaman `/chat` menjadi formulir brief opsional yang menyusun ringkasan kebutuhan lalu membuka WhatsApp; ini bukan chatbot AI/backend chat.
- Nomor WhatsApp diatur dari Admin → Site Settings dengan format internasional, misalnya `6281234567890`.
- Hero, About, dan judul/deskripsi Projects memiliki kolom bahasa English terpisah yang dapat diedit dari Admin → Site Settings / Projects.

## Strategi penawaran

Halaman publik menampilkan layanan tanpa nominal harga. Gunakan halaman `/chat` untuk mengumpulkan kebutuhan dan ruang lingkup calon klien. Paket dan harga tetap dapat dikelola dari Admin → Pricing sebagai referensi internal saat menyusun penawaran.

## 1. Persiapan

- Node.js 20.9+ (Node 20.11 sudah memenuhi syarat minimum project).
- MySQL 8+ (XAMPP, Laragon, MySQL Community Server, atau server MySQL).
- VS Code.

Ekstrak ke folder `portofolioweb`, buka folder root di VS Code, lalu jalankan:

```bash
npm install
```

## 2. Database MySQL

### Instalasi baru

Jalankan seluruh isi `database/schema.sql` melalui phpMyAdmin / MySQL Workbench. Script membuat database `portofolioweb`, tabel inti, paket harga default, serta konten portfolio awal.

### Database lama yang sudah berisi admins, messages, projects, site_settings, skills

Jangan import ulang schema penuh. Jalankan satu kali file:

`database/migrations/001_add_pricing_whatsapp_bilingual.sql`

File migrasi menambah nomor WhatsApp, judul/deskripsi bilingual untuk About, deskripsi English Hero, kolom terjemahan untuk Projects, membuat tabel `pricing_packages`, dan mengisi empat paket awal. File ini dirancang aman untuk dijalankan ulang.

### Workspace bisnis untuk database lama

Setelah migration `001_add_pricing_whatsapp_bilingual.sql` (bila diperlukan) dijalankan, import satu kali:

`database/migrations/002_business_workspace_invoices.sql`

Migration ini membuat tabel `clients`, `invoices`, `invoice_items`, dan `invoice_payments` tanpa menghapus tabel portfolio lama. Klien akan tercatat otomatis ketika invoice baru dibuat; setiap DP/pelunasan tersimpan sebagai transaksi pembayaran bertanggal agar grafik pemasukan akurat.

## 3. Environment

Salin `.env.example` menjadi `.env.local`:

```powershell
Copy-Item .env.example .env.local
```

Isi koneksi MySQL Anda:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=portofolioweb

AUTH_SECRET=isi-dengan-random-secret-minimal-32-karakter
ADMIN_NAME=Portfolio Owner
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=GunakanPasswordKuatMinimal12Karakter!
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Buat secret acak:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Jangan bagikan atau upload `.env.local`.

## 4. Buat admin pertama

Setelah MySQL aktif, schema/migration dijalankan, dan `.env.local` diisi:

```bash
npm run db:seed-admin
```

Login: `http://localhost:3000/admin/login`.

## 5. Jalankan website

```bash
npm run dev
```

- Website publik: http://localhost:3000
- Halaman konsultasi: http://localhost:3000/chat
- Admin login: http://localhost:3000/admin/login
- Admin dashboard: http://localhost:3000/admin
- Direktori klien: http://localhost:3000/admin/clients
- Invoice: http://localhost:3000/admin/invoices
- Invoice publik menggunakan tautan token yang dibuat dari halaman admin.

## 6. Pengaturan WhatsApp, bahasa, dan konten

1. Login sebagai admin.
2. Buka **Site Settings**.
3. Isi nomor WhatsApp dalam format internasional angka saja. Contoh Indonesia: `6281234567890` (tanpa `+`, spasi, atau tanda hubung).
4. Isi deskripsi Hero dan About versi Indonesia serta English.
5. Atur nama, profesi, foto, email, lokasi, CV, dan tautan sosial.
6. Buka **Pricing** untuk mengelola paket harga. Untuk fitur, isi satu fitur per baris dalam kedua bahasa.
7. Simpan. Pengunjung bisa mengubah bahasa/tema dari kontrol di navbar.

Jika nomor WhatsApp belum disetel, halaman `/chat` akan memberi pesan agar admin melengkapinya; website tidak menebak nomor penerima.

## 7. Bagian Admin

- **Site Settings**: profil, deskripsi ID/EN, nomor WhatsApp, email, lokasi, sosial, CV, dan gambar.
- **Skills**: tambah, ubah, hapus, proficiency, warna, dan urutan.
- **Projects**: tambah, ubah, hapus, judul/deskripsi/kategori dalam Indonesia dan English, cover, featured, tautan, dan urutan.
- **Pricing**: CRUD paket, copy ID/EN, fitur per baris, harga, status tampil/sembunyi, sorotan, dan urutan.
- **Messages**: pesan dari endpoint formulir kontak lama bila digunakan.
- **Clients**: direktori klien yang dibuat otomatis dari invoice, kontak WhatsApp, nilai proyek, dan status aktif/arsip.
- **Invoices**: buat invoice per item, subtotal, diskon, total, tanggal jatuh tempo, catatan, status, dan pencatatan pembayaran bertahap/DP.
- **Dashboard**: jumlah klien/invoice, pembayaran diterima, sisa tagihan, grafik pembayaran enam bulan, dan invoice terbaru.
- **Admin Users**: owner dapat menambah atau menghapus akun admin lain.

### Invoice, PDF, WhatsApp, dan email

- Setiap invoice memiliki tautan publik acak yang dapat dibagikan kepada klien.
- Tombol Cetak / Simpan PDF memakai dialog print browser (pilih Save as PDF).
- WhatsApp membuka pesan siap kirim ke nomor klien. Email membuka draft melalui aplikasi email perangkat (`mailto:`); lampirkan PDF yang sudah disimpan secara manual.
- Pencatatan DP/pembayaran bersifat manual. Belum ada payment gateway atau pengiriman SMTP otomatis.
- Dokumen yang dihasilkan adalah invoice komersial, bukan e-Faktur/faktur pajak.

## 8. Validasi

```bash
npm run check
npm run build
npm audit
```

Setelah mengambil update kode/dependency, jalankan `npm install` agar `package-lock.json` menyesuaikan `package.json`. PostCSS dipatok melalui npm override agar subdependency Next.js memakai versi yang sudah diperbaiki.

## 9. Upload ke GitHub / deploy

- Jangan commit `.env.local`, `node_modules`, atau `.next`.
- Sertakan `package.json` dan `package-lock.json` dalam repository.
- Jalankan migration SQL di database hosting sebelum deploy.
- Deploy ke hosting Node.js/Next.js dan gunakan MySQL yang dapat diakses server.
- Pada platform serverless seperti Vercel, folder `public/uploads` bukan penyimpanan permanen. Gunakan object storage untuk upload production.
- Gunakan HTTPS, backup database, rate limit untuk login, dan kredensial yang kuat di production.

## Stack

Next.js 15 App Router · React 19 · TypeScript · Tailwind CSS · Motion for React · GSAP + ScrollTrigger · MySQL · mysql2 · bcryptjs · jose.

---

## UI refinement update

This update keeps the existing navy/orange portfolio direction and adds:

- Compact `ID / EN` language controls and a compact light/dark icon toggle in the public header. Preferences are stored in browser local storage.
- A floating FAQ assistant (`components/site/auto-chatbot.tsx`). It greets visitors with a non-blocking hint, offers quick replies for services, pricing, process, and WhatsApp, and routes project enquiries to `/chat` or WhatsApp.
- The FAQ assistant is rule-based and runs locally in the browser. It does not use a generative AI API or require an API key. For free-form questions it matches common keywords and offers a human handoff.
- About statistics count up when they enter the viewport using GSAP; reduced-motion settings show the final values immediately.
- The hero is simplified: no large glow/orbit background, no CV download/request CTA, and no consultation button in About. The hero actions are now Start a Project and View My Work.
- Social links remain in the footer, and the Contact section focuses on WhatsApp.

To update the WhatsApp destination, sign in to the admin panel and set the WhatsApp number in Site Settings using international digits only, e.g. `6281234567890`.

No database migration is required for this UI update. Keep your existing `.env.local`, MySQL database, `node_modules`, and uploaded assets when copying these changes into an existing installation.

## Update animasi halaman publik

Pembaruan gerak terbaru memakai Motion untuk interaksi dan respons kartu, serta GSAP ScrollTrigger untuk intro hero, progress scroll, reveal judul section, parallax, dan pointer tilt desktop. Tidak ada perubahan pada admin, autentikasi, database MySQL, CRM, atau invoice. Detail dapat dibaca di `docs/ANIMATION-MOTION-UPDATE.md`. Tidak ada migrasi database baru.
