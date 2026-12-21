# PRD: Website Kejutan Ulang Tahun "Satu Tahun Kita"

Versi 1.2 · Untuk dikerjakan oleh AI agent · Referensi visual: `DESIGN.md`

## 1. Ringkasan

Website satu halaman, mobile-first, sebagai kejutan ulang tahun untuk pasangan. Pengunjung membuka link, menekan "Mulai", lalu menyusuri scrapbook pink romantis: ucapan selamat, empat kartu pesan yang diketik, galeri 12 polaroid dengan lightbox, timeline empat bab cerita, harapan dengan tiup lilin dan confetti, lalu penutup hangat.

Versi 1.2 adalah rombak total dari gaya "film pendek" gelap/earthy ke gaya **Scrapbook Pink 2.0**, mengikuti nuansa situs lama yang lebih disukai penerima: pink-ungu lembut, kue dan lilin, polaroid dengan stiker, surat diketik, timeline, wish, dan penutup "Terima kasih".

## 2. Tujuan dan non-tujuan

**Tujuan**
1. Penerima merasa tersentuh dan senang dalam 2 sampai 4 menit pertama.
2. Terasa lebih hangat dan personal daripada situs lama, dengan foto asli sebagai pusat.
3. Semua teks dan foto mudah diganti lewat `data/content.ts` dan `public/photos/`.
4. Tetap ringan: tanpa dependency UI tambahan, bisa dikirim sebagai satu berkas HTML.

**Non-tujuan**
- Bukan platform multi-user, tidak ada login, tidak ada CMS.
- Bukan editor video.
- Tidak ada fitur sosial atau komentar.

## 3. Pengguna

| Peran | Konteks | Kebutuhan |
|---|---|---|
| Pembuat | Membuat kejutan lewat HP atau laptop | Proses mudah, bisa mengganti teks dan foto tanpa coding |
| Penerima | Membuka link dari HP, kemungkinan sambil terharu | Cepat terbuka, halus, tidak membingungkan, privat |

## 4. Pengalaman (alur adegan)

| # | Adegan | Isi | Motion utama |
|---|---|---|---|
| 0 | Intro | Judul "Selamat Ulang Tahun", kue SVG dengan lilin menyala, tombol "Mulai" | Judul masuk bertahap, kue mengambang, lilin berkedip; "Mulai" memicu confetti dan musik |
| 1 | Hero | Pil "Sebuah Hadiah Kecil", judul gradasi, nama penerima dari `#Nama`, deskripsi, 3 kartu navigasi (Galeri, Pesan, Harapan) | Emoji melayang, muncul perlahan |
| 2 | Pesan | 4 kartu pesan (ucapan, terima kasih, maaf, doa) + kutipan + tombol ke galeri | Teks diketik saat kartu masuk layar |
| 3 | Galeri | Scrapbook 12 polaroid (cover + 11 foto bab) dengan selotip, stiker, caption, nomor memori | Polaroid miring bergantian, hover mengangkat; tap membuka lightbox |
| 4 | Cerita | Timeline 4 bab (Nyaman, Merangkul, Konyol, Merawat) dengan polaroid utama, cerita, dan thumbnail foto tambahan | Reveal saat masuk layar |
| 5 | Harapan | Intro, kartu "Make a wish" dengan tombol tiup lilin, 3 kartu harapan | Tombol berubah menjadi pesan lilin ditiup + confetti |
| 6 | Penutup | "Terima kasih", tanda tangan, "Selamat Ulang Tahun, [nama]", tombol kembali ke atas | Reveal |
| 7 | Lightbox | Foto penuh dengan bingkai putih dan caption | Muncul 300 ms; tutup via Esc, ×, atau ketuk latar; scroll terkunci |

## 5. Persyaratan fungsional

### 5.1 Konten dan foto
- **F1.** Semua teks berada di `data/content.ts`.
- **F2.** Foto WebP di `public/photos/p01.webp`–`p12.webp`; metadata rasio, titik fokus, dan palet di `data/photos.json`.
- **F3.** Setiap foto punya `alt`, `caption`, dan `focus`; crop memakai `object-position`.
- **F4.** Foto yang sama dipakai di hero cover (tidak tampil sebagai gambar hero, hanya metadata), galeri, dan bab; tidak ada duplikasi file.
- **F5.** Teks tidak mengarang kenangan baru: hanya fakta yang diberikan (pantai, sawah, perahu, makan bareng, cincin, konyol, saling merangkul) dan sentimen situs lama. Nada hangat, romantis, puitis; konteks hubungan: masih bersama.

### 5.2 Interaksi
- **I1. Intro:** tombol "Mulai" menutup intro (fade + scale + blur 700 ms), memutar musik, dan memicu confetti. Halaman terkunci scroll selama intro tampil.
- **I2. Musik:** `lib/music.ts` memutar `public/music/track.m4a` berulang, fade-in 2,5 detik, volume 0,8; tombol bulat kanan bawah menyalakan/mematikan. Pada build satu berkas, musik disematkan sebagai data URI.
- **I3. Ketik:** `components/Typewriter.tsx` mulai saat kartu terlihat (IntersectionObserver), 2 karakter per 16 ms; teks lengkap tersedia untuk pembaca layar.
- **I4. Galeri + lightbox:** 12 polaroid; klik membuka lightbox, fokus ke tombol tutup, Esc/×/latar menutup, scroll terkunci.
- **I5. Wish:** tombol "Tiup lilin & buat harapan" mengganti tombol menjadi pesan lilin ditiup dan memicu confetti.
- **I6. Nama:** hash URL `#Nama` (maksimal 24 karakter) mengganti nama penerima.
- **I7. Confetti:** 70–90 partikel emoji, durasi 0,9–1,8 detik, tidak menangkap sentuhan, tidak muncul saat reduced motion.

### 5.3 Reduced motion dan aksesibilitas
- **R1.** `prefers-reduced-motion: reduce`: animasi/transisi dipaksa pendek, `.rv` langsung tampil, emoji floaty/kue/lilin/tombol/kilau berhenti, confetti disembunyikan, teks ketik langsung penuh.
- **A1.** Fokus keyboard terlihat, target sentuh minimal 44 px, lightbox memakai `role="dialog"` dan `aria-modal`.
- **A2.** Emoji dekoratif memakai `aria-hidden`; emoji yang dipakai dipilih dari set lama yang aman (hindari emoji versi baru seperti 🩷/🫶 yang bisa tampil sebagai kotak kosong).

## 6. Persyaratan non-fungsional

| Area | Target |
|---|---|
| Performa | Halaman statis; foto lazy-load; tanpa dependency baru selain Next.js/React |
| Ukuran | `out/` statis; `dist/index.html` mandiri berisi foto + musik tertanam |
| Aksesibilitas | Alt foto, fokus terlihat, reduced motion, struktur heading |
| Privasi | `noindex`, tanpa pelacak, tanpa GPS di foto |
| Kompatibilitas | Mobile-first 360–1440 px, tanpa scroll horizontal |
| Ketahanan | Lightbox/ketik/musik gagal tanpa memblokir pembacaan konten |

## 7. Pendekatan teknis

- Next.js 16 dengan `output: 'export'` menghasilkan `out/`; `npm start` menyajikan `out/` lewat `scripts/serve.mjs`.
- `npm run build:single` membundel React + CSS + foto + musik menjadi `dist/index.html` dengan esbuild.
- `npm run dev` untuk pengembangan; `allowedDevOrigins` di `next.config.mjs` untuk uji dari HP di Wi-Fi yang sama.
- Tanpa library animasi eksternal; motion memakai CSS keyframes/transitions dan IntersectionObserver.
- Tidak ada backend.

## 8. Alur kerja AI agent

1. **Kumpulkan:** minta foto, nama, dan momen penting. Tanya satu hal dalam satu waktu.
2. **Tulis cerita:** draf dari fakta user saja, bahasa user, tandai bagian yang belum pasti.
3. **Bangun:** perbarui `data/content.ts`, `data/photos.json`, dan bila perlu `components/Film.tsx`/`app/globals.css`.
4. **Periksa:** `npm run build`, `npm run build:single`, lalu uji headless di 390 px dan 1440 px (intro, musik, ketik, galeri, lightbox, wish, penutup, overflow, error console).
5. **Serahkan:** link, cara mengganti nama di URL, dan daftar yang belum diuji.

**Batasan agent**
- Tidak menulis klaim tentang hubungan yang tidak diberikan user.
- Tidak mengirim foto ke layanan pihak ketiga tanpa izin user.
- Tidak memakai foto orang lain selain yang diberikan user.

## 9. Kriteria penerimaan

- [ ] Intro, hero, pesan, galeri, cerita, harapan, penutup tampil benar di 390 px dan 1440 px.
- [ ] Kedua belas foto tampil di galeri dan bisa dibuka di lightbox.
- [ ] Tombol "Mulai" memutar musik, confetti muncul, dan tombol suara berfungsi.
- [ ] Teks keempat kartu diketik habis dan tetap terbaca pembaca layar.
- [ ] Tiup lilin mengganti tombol menjadi pesan dan memicu confetti.
- [ ] Reduced motion: tidak ada animasi berulang dan konten langsung terbaca.
- [ ] Tidak ada scroll horizontal, error console, atau emoji kotak kosong.
- [ ] `dist/index.html` mandiri berfungsi tanpa folder aset.

## 10. Rencana bertahap

| Fase | Isi | Hasil |
|---|---|---|
| MVP ✅ | Scrapbook Pink 2.0: intro kue, pesan ketik, galeri polaroid + lightbox, timeline 4 bab, wish, penutup, musik, confetti | Bisa dikirim ke penerima |
| V1 (sebagian) | Selesai: build satu berkas, reduced motion, responsif 390/1440. Belum: uji Safari iOS/Chrome Android asli | Terasa mulus di HP |
| V2 | Parallax 2.5D, `next/image`, skrip palet otomatis, lagu pilihan sendiri yang lebih mudah diganti | Lebih kaya |

## 11. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Emoji baru tidak didukung perangkat lama | Tampil kotak kosong | Pakai emoji lama yang aman; sudah mengganti 🩷/🫶 |
| Foto besar membuat berkas berat | Lambat di HP | Kompres WebP, lazy-load, batasi jumlah foto |
| Audio diblokir browser | Musik tidak jalan | Mulai dari tombol "Mulai"/tombol suara |
| Link bocor | Kejutan hilang | URL acak panjang, `noindex` |
| Font Google gagal dimuat | Tampilan berubah | Fallback Georgia/system-ui/cursive |

## 12. Pertanyaan terbuka

1. Apakah penerima nyaman dengan semua foto ditampilkan?
2. Apakah lagu di `public/music/track.m4a` sudah lagu yang diinginkan?
3. Link akan dikirim lewat pesan atau ditunjukkan langsung di HP?

## 13. Riwayat revisi

- **v1.0:** prototipe film pendek editorial dengan palet dari foto, tanpa ungu, tanpa emoji.
- **v1.1 (2026-12-21):** scroll-scrubbing per bab, kontak sheet + lightbox, penulisan ulang cerita dan surat.
- **v1.2 (2026-12-21):** rombak total ke Scrapbook Pink 2.0 mengikuti nuansa situs lama yang lebih disukai penerima: intro kue, pesan diketik, scrapbook polaroid, timeline, wish + confetti, penutup hangat, musik; menghapus `lib/color.ts`, `lib/flowers.ts`, `lib/scrub.ts`, `lib/synth.ts`, dan dependensi `lenis`; menyelaraskan `DESIGN.md` dan `README.md`.
