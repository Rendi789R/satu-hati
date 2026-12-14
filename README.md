# Momen yang Kita Lalui (Next.js)

Contoh website kejutan ulang tahun tentang bagaimana kalian tumbuh dan menjalani hubungan: foto sebagai pemeran utama, motion Ken Burns + parallax, dan warna antarmuka yang diturunkan dari palet foto (tanpa ungu). Mengikuti `PRD.md` dan `DESIGN.md`.

## Menjalankan
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```
Nama penerima: tambahkan `#Nama` di URL, contoh `http://localhost:3000/#Aurel`.

## Struktur
- `data/content.ts`: semua teks, bab, foto, titik fokus, palet. Edit di sini.
- `lib/color.ts`: palet foto menjadi token warna (OKLCH), larangan ungu, mode siang/malam.
- `components/Film.tsx`: adegan, parallax, Ken Burns, reveal kata, perpindahan warna.
- `lib/music.ts`: pemutar musik latar (`public/music/track.m4a`, berulang), mulai pada sentuhan pertama. Ganti lagu dengan menimpa file itu.
- `lib/flowers.ts`: bunga canvas (tumbuh, mekar, memudar) bertinta palet foto aktif.
- `app/globals.css`: token desain, grain, motion, reduced motion.
- `public/photos/`: foto (WebP, tanpa metadata). `data/photos.json`: rasio, 5 warna, dan titik fokus tiap foto.

## Mengganti placeholder dengan fotomu
1. Kompres foto ke WebP lebar 1600 px, taruh di `public/photos/`.
2. Di `data/content.ts`, ubah `src`, `alt`, `focus` (posisi wajah, 0 sampai 1), dan `palette` (5 warna hex dari foto, misalnya dengan `node-vibrant`).
3. Hapus metadata GPS dari foto sebelum dipublikasikan.

## Belum ada (lihat PRD.md)
Parallax 2.5D dengan segmentasi subjek, scroll-scrubbing, kontak sheet, skrip otomatis untuk palet dan titik fokus, `next/image`, dan hitungan kontras WCAG penuh (sekarang pendekatan cepat).

## Membuka di HP
- **Satu berkas HTML (paling mudah):** `npm run build:single` menghasilkan `dist/index.html` mandiri. Unggah ke Netlify Drop, Cloudflare Pages, atau GitHub Pages, lalu kirim link-nya.
- **Situs statis penuh:** `npm run build` menghasilkan folder `out/`. Seret folder itu ke Netlify Drop atau hubungkan repo ke Vercel.
- **Uji cepat di Wi-Fi yang sama:** `npm run dev -- -H 0.0.0.0`, lalu buka `http://IP-LAPTOP:3000` di HP. Jika diblokir, tambahkan IP itu ke `allowedDevOrigins` di `next.config.mjs`.
- Jika animasi tidak jalan di Samsung, cek Pengaturan > Aksesibilitas > Peningkatan visibilitas > **Hapus animasi** (harus mati) dan matikan mode hemat daya.
