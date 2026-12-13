# Panduan Setup Sanity CMS & Webhook Rebuild (Cloudflare Pages)

Proyek ini sudah dikonfigurasi menjadi **100% database-driven** menggunakan **Sanity CMS** (tidak lagi membaca file Markdown dari `src/content/`).

---

## 1. Buat Project Sanity (Gratis)
1. Login/daftar di [https://www.sanity.io/manage](https://www.sanity.io/manage)
2. Klik **Create project** (misal nama: `jsbyma`), pilih dataset **`production`**.
3. Catat **Project ID** kamu.
4. Masuk ke tab **API → Tokens → Add API token**, buat token dengan permission **Editor** (untuk script migrasi awal).
5. (Opsional) Jika dataset diset **Public**, Astro dapat membaca konten saat build tanpa token.

---

## 2. Isi Environment Variables
Salin `.env.example` menjadi `.env` di root proyek, dan `studio/.env.example` menjadi `studio/.env`:

**`.env` (root proyek):**
```env
PUBLIC_SANITY_PROJECT_ID=<PROJECT_ID_KAMU>
PUBLIC_SANITY_DATASET=production
SANITY_API_TOKEN=<TOKEN_EDITOR_KAMU>
```

**`studio/.env`:**
```env
SANITY_STUDIO_PROJECT_ID=<PROJECT_ID_KAMU>
SANITY_STUDIO_DATASET=production
```

---

## 3. Migrasi Artikel, Apps, Gambar & Profile Lama ke Sanity
Script sudah disiapkan untuk mengunggah semua artikel di `scripts/legacy-content/blog/`, apps di `scripts/legacy-content/apps/`, seluruh gambar di `src/assets/`, serta data About Me & Profile ke Sanity:

```bash
npm run migrate:sanity
```

Setelah berhasil dan datanya tampil di Sanity Studio, folder `scripts/legacy-content/` boleh dihapus jika sudah tidak diperlukan.

---

## 4. Jalankan atau Deploy Sanity Studio (Dashboard)
Jalankan dashboard secara lokal:
```bash
npm --prefix studio run dev
```
Atau deploy gratis ke subdomain `*.sanity.studio`:
```bash
cd studio
npx sanity login
npm run deploy
```

---

## 5. Setup Static + Webhook Rebuild di Cloudflare Pages
1. Di **Cloudflare Pages → Settings → Environment variables**, tambahkan:
   - `PUBLIC_SANITY_PROJECT_ID` = `<PROJECT_ID_KAMU>`
   - `PUBLIC_SANITY_DATASET` = `production`
   - *(Opsional jika dataset private)* `SANITY_API_TOKEN` = `<TOKEN_VIEWER>`
2. Di **Cloudflare Pages → Settings → Builds & deployments → Deploy hooks**, buat Deploy Hook baru (misal nama `Sanity Publish`, branch `main`) dan salin URL webhook-nya.
3. Di **Sanity Manage → API → Webhooks → Create webhook**:
   - **URL**: paste URL Deploy Hook Cloudflare Pages
   - **Trigger on**: `Create`, `Update`, `Delete`
   - **Filter**: `_type in ["post", "app", "siteSettings"]`
   - **HTTP method**: `POST`

Setiap kali kamu klik **Publish** di Sanity Studio, Cloudflare Pages akan otomatis melakukan rebuild situs statis.
