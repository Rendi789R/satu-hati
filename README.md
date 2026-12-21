# Selamat Ulang Tahun (Scrapbook Pink)

Website kejutan ulang tahun satu halaman, mobile-first, bergaya scrapbook pink romantis: intro kue dan lilin, surat yang diketik, galeri polaroid dengan stiker dan lightbox, timeline cerita, harapan dengan tiup lilin dan confetti, lalu penutup hangat. Musik latar mulai saat tombol "Mulai" ditekan. Mengikuti `PRD.md` dan `DESIGN.md`.

## Menjalankan
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # menyajikan folder out/ di http://localhost:3000
npm run build:single         # dist/index.html mandiri (foto + musik tertanam)
```
Nama penerima: tambahkan `#Nama` di URL, contoh `http://localhost:3000/#Aurel`.

## Struktur
- `data/content.ts`: semua teks (pembuka, 4 kartu pesan, galeri, 4 bab cerita, harapan, penutup) dan pemetaan foto.
- `data/photos.json`: rasio, palet, dan titik fokus tiap foto.
- `components/Film.tsx`: seluruh adegan, efek ketik, scrapbook, lightbox, wish, confetti, kontrol musik.
- `components/Typewriter.tsx`: efek ketik saat kartu masuk layar (langsung tampil penuh untuk reduced motion dan pembaca layar).
- `components/Confetti.tsx`: ledakan emoji saat mulai dan saat lilin ditiup.
- `lib/music.ts`: pemutar musik latar (`public/music/track.m4a`, berulang), mulai pada sentuhan pertama.
- `app/globals.css`: token warna pink/plum, animasi, responsif, reduced motion.
- `scripts/serve.mjs`: server statis kecil untuk menguji `out/`.
- `scripts/build-single.mjs`: menggabungkan React, CSS, musik, dan foto menjadi `dist/index.html`.
- `public/photos/`: foto (WebP, tanpa metadata).

## Mengganti foto atau teks
1. Kompres foto ke WebP, taruh di `public/photos/`.
2. Ubah `alt`, `caption`, dan id foto di `data/content.ts`; posisi crop ada di `focus` pada `data/photos.json` (0 sampai 1).
3. Teks bebas diubah di `data/content.ts`.
4. Hapus metadata GPS dari foto sebelum dipublikasikan.

## Belum ada
Parallax 2.5D, `next/image`, dan hitungan kontras WCAG otomatis. Palet di `data/photos.json` belum dipakai UI.

## Membuka di HP
- **Satu berkas HTML (paling mudah):** `npm run build:single` menghasilkan `dist/index.html` mandiri. Unggah ke Netlify Drop, Cloudflare Pages, atau GitHub Pages, lalu kirim link-nya.
- **Situs statis penuh:** `npm run build` menghasilkan folder `out/`. Seret folder itu ke Netlify Drop atau hubungkan repo ke Vercel.
- **Uji cepat di Wi-Fi yang sama:** `npm run dev -- -H 0.0.0.0`, lalu buka `http://IP-LAPTOP:3000` di HP. Jika diblokir, tambahkan IP itu ke `allowedDevOrigins` di `next.config.mjs`.
