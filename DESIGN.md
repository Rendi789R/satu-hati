# DESIGN.md: "Satu Tahun Kita" — Scrapbook Pink 2.0

Panduan visual dan motion. Dipakai bersama `PRD.md`. Jika ada konflik, `PRD.md` menang untuk fungsi dan `DESIGN.md` menang untuk tampilan.

## 1. Arah desain

**Satu kalimat:** scrapbook ulang tahun yang lembut dan romantis — kertas pink, polaroid bertepi putih dengan selotip dan stiker, tulisan tangan, serta kejutan kecil di setiap bagian.

**Rasanya**
- Hangat dan personal: nuansa pink, blush, dan plum sudah disukai penerima di situs lama.
- Main-main tapi rapi: polaroid miring bergantian, stiker emoji, confetti, dan teks tulisan tangan.
- Foto tetap pusat perhatian: semua 12 foto asli tampil dalam polaroid dan bisa dibuka penuh.
- Emosional: surat diketik pelan per kartu, lilin bisa ditiup untuk membuat harapan.

**Yang dijaga**
- Tidak kembali ke gaya gelap/earthy minimalis ala film pendek.
- Tidak memakai ungu pekat sebagai latar besar; ungu hanya aksen gradasi tipis bersama pink.
- Tidak ada gerak berulang berlebihan di luar floaty, kedip lilin, dan kilau tombol.
- Semua animasi berhenti atau disederhanakan saat `prefers-reduced-motion: reduce`.

## 2. Palet warna

| Token | Nilai | Fungsi |
|---|---|---|
| `--pink` | `#ec4899` | Aksen utama, nama, tangan |
| `--deep` | `#be185d` | Teks pil dan aksen gelap |
| `--plum` | `#431c36` | Judul |
| `--body` | `#5f3d54` | Teks isi |
| `--muted` | `#8a617f` | Teks sekunder |
| `--grad` | `linear-gradient(90deg,#ec4899,#f472b6 50%,#a855f7)` | Garis, tombol, judul gradasi |

Latar halaman: gradasi vertikal `#fff7fb → #ffe9f3 → #f3e8ff → #ffe9f3 → #ffdfee` dengan dua lapis tetap di belakang: radial glow pink/ungu lembut (`body::before`) dan pola titik pink tipis (`body::after`).

## 3. Tipografi

| Peran | Font | Fallback | Catatan |
|---|---|---|---|
| Judul | **Playfair Display** 700–800 | Georgia, serif | Judul besar, gradasi pink–ungu |
| Isi | **Hanken Grotesk** 400–700 | system-ui, sans-serif | Nyaman dibaca di HP |
| Label | **DM Mono** 400 | ui-monospace, monospace | Label kapital, nomor momen, wish |
| Tulisan tangan | **Caveat** 600–700 | cursive | Nama, caption polaroid, catatan |

Semua font dimuat dari Google Fonts di `app/layout.tsx` dan `scripts/build-single.mjs`.

## 4. Adegan

| Adegan | Tampilan | Gerak |
|---|---|---|
| Intro | Judul dua baris, kue SVG dengan lilin menyala, tombol "Mulai", emoji melayang | `titleIn` bertahap, kue mengambang, lilin berkedip; klik memicu confetti dan menutup intro dengan blur |
| Hero | Pil "Sebuah Hadiah Kecil", judul gradasi, garis, emoji, nama penerima, deskripsi, 3 kartu navigasi | Floaty emoji, muncul perlahan |
| Pesan | 4 kartu kaca putih dengan badge emoji dan judul, kutipan, tombol ke galeri | Teks diketik saat kartu terlihat (2 karakter per 16 ms) |
| Galeri | Scrapbook 2/3/4 kolom berisi 12 polaroid: selotip kuning/pink, stiker emoji, bingkai 4:5, caption tulisan tangan, nomor memori | Polaroid miring bergantian, lurus dan terangkat saat hover/fokus |
| Cerita | Timeline 4 bab: polaroid + kartu cerita, bergantian kiri/kanan di desktop, thumbnail foto tambahan | Reveal saat masuk layar |
| Harapan | Intro, kartu "Make a wish" dengan tombol tiup lilin, 3 kartu harapan | Tombol berubah menjadi pesan lilin ditiup + confetti |
| Penutup | Kartu "Terima kasih", tanda tangan, "Selamat Ulang Tahun, [nama]", tombol kembali ke atas | Reveal |
| Lightbox | Latar gelap blur, foto putih, caption tulisan tangan, tombol tutup | Muncul 300 ms; tutup via Esc, ×, atau latar |

## 5. Komponen dan ukuran

- **Tombol utama:** pil gradasi pink–ungu, bayangan pink, animasi mengambang dan kilau; versi `.small` untuk di dalam kartu.
- **Pil label:** kapsul putih transparan dengan border putih dan teks `--deep`.
- **Badge:** kotak 46 px membulat dengan latar gradasi pink–lavender.
- **Kartu:** putih transparan (`rgba(255,255,255,.78–.88)`), border putih, radius 22–34 px, shadow pink lembut, `backdrop-filter: blur(8–10px)`.
- **Polaroid:** lebar penuh kolom, bingkai putih padding 9/12 px, radius 14 px, bingkai foto 4:5, `object-position` dari `focus`.
- **Floaty:** emoji dekoratif `aria-hidden`, ukuran 22–28 px, posisi persen di hero dan sekitar kue.
- **Sound toggle:** tombol bulat tetap kanan bawah (50 px), gradasi pink–ungu, `aria-pressed` dan label yang berubah.

## 6. Layout dan responsif

- Mobile: satu kolom, padding bagian 64 px atas-bawah, margin samping 18 px, target sentuh minimal 44 px.
- Tablet (≥720 px): galeri 3 kolom, wish 3 kolom, cerita 2 kolom bergantian.
- Desktop (≥1040 px): galeri 4 kolom.
- Tidak boleh ada scroll horizontal di 360, 390, 768, 1440 px.

## 7. Motion dan reduced motion

- Easing utama `cubic-bezier(.16,1,.3,1)`; reveal `.rv` 750 ms dengan jeda bertingkat `--i`.
- Durasi mikro 300–350 ms; transisi intro 700 ms.
- `prefers-reduced-motion: reduce`: scroll instan, durasi animasi/transisi dipaksa sangat pendek, `.rv` langsung terlihat, floaty/kue/lilin/tombol/kilau/sound pulse berhenti, confetti disembunyikan, teks langsung tampil penuh.

## 8. Aksesibilitas

- Semua foto punya `alt`; gambar dekoratif dan emoji dekoratif `aria-hidden`.
- Kartu pesan memakai teks lengkap `.sr-only` untuk pembaca layar; teks animasi `aria-hidden`.
- Fokus keyboard terlihat (`outline` ungu 3 px).
- Lightbox `role="dialog"`, `aria-modal`, fokus otomatis ke tombol tutup, Esc menutup, scroll halaman dikunci saat terbuka.
- Nama penerima diambil dari hash URL dan dipotong maksimal 24 karakter.

## 9. Daftar periksa sebelum rilis

- [ ] Intro, hero, pesan, galeri, cerita, harapan, penutup tampil di 390 px dan 1440 px.
- [ ] Semua 12 foto muncul di galeri dan bisa dibuka di lightbox.
- [ ] Musik mulai setelah "Mulai" dan tombol suara berfungsi.
- [ ] Tidak ada emoji tofu (kotak kosong) di perangkat target.
- [ ] Reduced motion menyembunyikan confetti dan mematikan animasi berulang.
- [ ] Tidak ada scroll horizontal dan tidak ada error console.
