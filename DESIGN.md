# DESIGN.md: "Satu Tahun Kita"

Panduan visual dan motion. Dipakai bersama `PRD.md`. Jika ada konflik, `PRD.md` menang untuk fungsi dan `DESIGN.md` menang untuk tampilan.

## 1. Arah desain

**Satu kalimat:** film pendek pribadi yang diputar di HP, hangat seperti golden hour, rapi seperti majalah, dan warnanya selalu dipinjam dari foto.

**Rasanya**
- Sinematik: bingkai lebar, ritme pelan, ada ruang kosong, ada tekstur film halus.
- Editorial: tipografi besar dan percaya diri, tata letak tidak simetris.
- Colorful tapi menyatu: warna antarmuka tidak dipilih sendiri, melainkan diturunkan dari foto di layar.
- Foto adalah pemeran utama. Antarmuka hanya mendukung.

**Yang dihindari (tanda desain generik)**
- Warna ungu, violet, lilac, atau gradasi biru-ke-ungu di elemen UI mana pun.
- Blob gradient mengambang, mesh gradient acak, glassmorphism berlebihan.
- Kartu putih membulat dengan bayangan lembut di mana-mana.
- Emoji sebagai dekorasi, ikon ala stok, garis pemisah dekoratif.
- Semua elemen rata tengah. Semua teks dengan animasi fade-up yang sama.
- Foto dalam frame polaroid yang dimiringkan untuk semua kasus.

## 2. Tema warna

Empat tema, satu sistem token. Pengguna bisa berganti lewat titik warna di pojok kanan atas. Setiap tema hanya menentukan *kerangka* (kecerahan latar, kecerahan teks, hue dasar); isinya tetap ikut warna foto yang sedang tampil.

| Tema | Suasana | Latar | Teks | Hue dasar |
|---|---|---|---|---|
| **Golden Hour** (bawaan) | Hangat, sore keemasan | krem madu, L 0.955 | espresso | 75° |
| **Rose Linen** | Romantis, lembut | blush linen, L 0.945 | burgundi tua | 22° |
| **Sea Glass** | Segar, tenang | hijau kaca pucat, L 0.95 | tosca gelap | 195° |
| **Ember Night** | Sinematik, intim | cokelat arang hangat, L 0.21 | krem | 55° |

Hue latar = campuran setengah hue tema dan setengah hue warna dominan foto. Jika hasilnya jatuh di 255° sampai 335°, kembali ke hue tema. Kontras dihitung sungguhan: teks minimal 7:1, aksen minimal 3.2:1 terhadap latar (implementasi di `lib/color.ts`).

## 3. Warna

### 3.1 Netral dasar (tetap, tidak dari foto)

| Token | Golden Hour | Night Reel | Fungsi |
|---|---|---|---|
| `--ink` | `#1C1714` | `#F5EDE0` | Teks utama |
| `--paper` | `#F6EFE3` | `#12100E` | Latar dasar |
| `--sand` | `#E9DCC6` | `#1E1A16` | Permukaan kedua |
| `--muted` | `#6B5F54` | `#A99C8C` | Teks sekunder, caption |

Netral dibuat condong ke krem dan cokelat hangat, bukan putih dan abu murni, supaya cocok dengan hampir semua foto.

### 3.2 Warna aksen cadangan (dipakai saat palet foto gagal atau terlalu kusam)

`--ember #D9532B` · `--marigold #EFA62F` · `--sea #1F7F83` · `--leaf #4E8B5B` · `--coral #E8696F`

Semuanya berada di rentang merah, jingga, kuning, hijau, dan tosca. Tidak ada yang berada di rentang ungu.

### 3.3 Warna adaptif dari foto

Setiap foto punya `palette[5]`. Dari situ diturunkan token adegan:

| Token | Diturunkan dari | Aturan |
|---|---|---|
| `--tone-bg` | Warna paling gelap atau paling netral | Lightness (OKLCH) 0.20 sampai 0.30 di Night Reel, 0.90 sampai 0.96 di Golden Hour. Chroma maksimal 0.06 |
| `--tone-accent` | Warna paling jenuh | Lightness 0.60 sampai 0.75, chroma 0.10 sampai 0.20 |
| `--tone-glow` | Warna terang kedua | Dipakai untuk cahaya halus di belakang judul, opasitas 0.25 sampai 0.40 |
| `--tone-ink` | Dihitung | Pilih `--ink` atau `--paper` yang lolos kontras 4.5:1 terhadap `--tone-bg` |

**Aturan keselamatan warna**
1. **Larangan ungu:** jika hue `--tone-accent` berada di 255° sampai 335° (OKLCH), jangan dipakai. Ambil warna jenuh berikutnya. Jika semuanya dalam rentang itu, pakai aksen cadangan terdekat dari 3.2.
2. Jika chroma semua warna di bawah 0.04 (foto hampir hitam putih), pakai satu aksen cadangan yang paling cocok dengan suhu foto (hangat atau dingin).
3. Pergantian adegan: interpolasi OKLCH selama 800 ms dengan easing `settle`, bukan potong langsung.
4. Maksimal satu warna aksen aktif dalam satu layar.
5. Warna foto tidak pernah diubah oleh UI. Hanya latar, garis, dan teks di sekitarnya yang menyesuaikan.

## 4. Tipografi

| Peran | Font | Fallback | Catatan |
|---|---|---|---|
| Judul | **Instrument Serif** (reguler dan italic) | Georgia, serif | Besar, rapat, italic untuk kata emosional |
| Isi | **Hanken Grotesk** 400 dan 600 | system-ui, sans-serif | Nyaman dibaca di HP |
| Label | **DM Mono** 400, huruf kapital kecil | ui-monospace, monospace | Nuansa timecode film, dipakai untuk tanggal dan nomor bab |

**Skala (fluid)**
- Hero: `clamp(52px, 14vw, 128px)`, line-height 0.95, letter-spacing -0.02em
- Judul bab: `clamp(34px, 8vw, 64px)`, line-height 1.05
- Isi: `clamp(17px, 4.2vw, 20px)`, line-height 1.7, lebar baris maksimal 42 karakter
- Label: 12 sampai 13 px, letter-spacing 0.14em, huruf kapital

**Gaya label:** `BAB 03 · 14.08.2025`, seperti slate klip film. Gunakan hanya untuk meta, bukan untuk dekorasi.

## 5. Tata letak

- Grid 4 kolom di mobile, 12 kolom di desktop. Margin sisi 20 px (mobile), 64 px (desktop).
- Foto penuh lebar (full-bleed) adalah default. Teks ditempatkan di atas area foto yang tenang atau di panel bawah dengan latar `--tone-bg`.
- Variasi komposisi per bab (jangan semua sama): foto penuh, diptych (dua foto berdampingan), foto kecil dengan teks besar, teks di atas foto dengan mix-blend.
- Letterbox 2.39:1 hanya dipakai di pembuka dan penutup untuk memberi rasa bioskop. Jangan di setiap bab.
- Hormati safe area: `env(safe-area-inset-*)` untuk atas dan bawah.
- Satu fokus per layar. Tidak ada lebih dari satu judul, satu cerita, satu foto utama.

## 6. Perlakuan foto

- Penyesuaian ringan agar seragam: `contrast(1.03) saturate(1.05)`. Tidak ada filter berat.
- Crop selalu memakai `focus` dari data. Gunakan `object-position` sesuai titik fokus.
- **Grain:** lapisan noise SVG di atas seluruh halaman, opasitas 0.05 sampai 0.07, `mix-blend-mode: soft-light`, tidak menangkap sentuhan.
- **Vignette:** gradasi radial tipis di tepi, opasitas maksimal 0.25.
- Rasio khusus: potret 4:5, landscape 3:2, panorama 21:9. Jangan memaksa semua ke satu rasio.
- Foto resolusi rendah ditampilkan lebih kecil, bukan diperbesar.

## 7. Komponen

| Komponen | Deskripsi |
|---|---|
| **Title card** | Judul besar di atas foto terbaik yang diburamkan ringan. Tombol "Mulai" berupa teks dengan garis bawah dan panah, bukan tombol pil |
| **Chapter slate** | Label mono (nomor bab dan tanggal), judul serif, garis tipis 1 px yang tumbuh dari kiri |
| **Photo scene** | Foto full-bleed dengan Ken Burns, caption kecil di pojok |
| **Diptych** | Dua foto bergeser dengan kecepatan scroll berbeda |
| **Film strip** | Deretan thumbnail bergulir horizontal, tap untuk membuka |
| **Pull quote** | Satu kalimat besar italic dari cerita, tanpa tanda kutip dekoratif |
| **Letter** | Kertas bertekstur halus berwarna `--sand`, tulisan serif, tanpa bayangan kartu |
| **Progress line** | Garis 2 px di tepi atas, mengisi sesuai scroll, berwarna `--tone-accent` |
| **Sound toggle** | Ikon teks kecil "Suara", pojok kanan atas, status jelas |
| **Petals (partikel)** | Kelopak kecil bertinta `--tone-accent` dan `--tone-glow`, maksimal 24, hanya saat transisi |

## 8. Bahasa gerak

### 8.1 Easing dan durasi

| Token | Nilai | Pemakaian |
|---|---|---|
| `--ease-settle` | `cubic-bezier(.2, .8, .2, 1)` | Muncul, mendarat |
| `--ease-cut` | `cubic-bezier(.65, 0, .35, 1)` | Transisi antar adegan |
| `--ease-linear` | `linear` | Ken Burns, progress |
| Mikro | 160 ms | Hover, tap |
| Dasar | 420 ms | Elemen UI |
| Adegan | 900 ms | Pergantian foto dan warna |
| Hero | 1400 ms | Pembuka dan penutup |

### 8.2 Pola gerak

- **Ken Burns:** scale 1.00 ke 1.08 selama 12 sampai 16 detik, geser 2% menuju titik fokus, arah bergantian per foto.
- **Parallax:** latar 0.85x, subjek 1.0x, lapisan depan 1.12x terhadap kecepatan scroll. Batasi perpindahan maksimal 6% tinggi layar.
- **Transisi foto:** crossfade 900 ms dengan scale 1.04 ke 1.00, atau wipe vertikal berbasis mask. Maksimal tiga jenis di seluruh halaman.
- **Teks:** judul muncul kata demi kata dengan mask dari bawah, jeda 60 ms antar kata, easing `settle`.
- **Garis:** tumbuh dari kiri ke kanan 700 ms.
- **Bunga:** tumbuh seperti prototipe, tetapi warnanya dari `--tone-accent` dan `--tone-glow`, lebih sedikit dan lebih besar, dan tidak ada di setiap layar.
- **Ritme:** gerak lambat dan sabar. Tidak ada gerak yang berulang tanpa makna. Setiap layar punya satu momen gerak utama.

### 8.3 Aturan performa

- Animasikan hanya `transform` dan `opacity`.
- `will-change` hanya pada elemen yang sedang bergerak, dilepas setelah selesai.
- Foto berikutnya dimuat lebih dulu sebelum adegan dipindahkan.
- Jeda semua animasi saat tab tidak aktif atau adegan di luar layar.

### 8.4 Reduced motion

Jika `prefers-reduced-motion: reduce`: nonaktifkan Ken Burns, parallax, partikel, dan mask kata. Ganti dengan crossfade 300 ms. Warna adaptif tetap berjalan tanpa interpolasi panjang.

## 9. Token CSS

```css
:root {
  /* netral Golden Hour */
  --ink: #1C1714;
  --paper: #F6EFE3;
  --sand: #E9DCC6;
  --muted: #6B5F54;

  /* aksen cadangan: tidak ada ungu */
  --ember: #D9532B;
  --marigold: #EFA62F;
  --sea: #1F7F83;
  --leaf: #4E8B5B;
  --coral: #E8696F;

  /* diisi oleh JavaScript dari palet foto aktif */
  --tone-bg: var(--paper);
  --tone-accent: var(--ember);
  --tone-glow: var(--marigold);
  --tone-ink: var(--ink);

  --ease-settle: cubic-bezier(.2, .8, .2, 1);
  --ease-cut: cubic-bezier(.65, 0, .35, 1);

  --font-display: 'Instrument Serif', Georgia, serif;
  --font-body: 'Hanken Grotesk', system-ui, sans-serif;
  --font-label: 'DM Mono', ui-monospace, monospace;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-mode="golden"]) {
    --ink: #F5EDE0;
    --paper: #12100E;
    --sand: #1E1A16;
    --muted: #A99C8C;
  }
}

.scene {
  background: var(--tone-bg);
  color: var(--tone-ink);
  transition: background-color 800ms var(--ease-settle), color 800ms var(--ease-settle);
}
```

## 10. Aksesibilitas dan responsif

- Kontras teks minimal 4.5:1 (hitung otomatis, jangan hanya percaya pada palet).
- Teks di atas foto selalu punya lapisan gradasi atau panel `--tone-bg` di belakangnya.
- Target sentuh minimal 44 × 44 px.
- Semua foto punya `alt`. Foto dekoratif memakai `alt=""`.
- Uji di lebar 360, 390, 768, dan 1440 px. Tidak boleh ada scroll horizontal.

## 11. Daftar periksa sebelum rilis

- [ ] Tidak ada elemen UI di rentang hue 255° sampai 335°.
- [ ] Setiap bab terlihat punya warna sendiri yang jelas berasal dari fotonya.
- [ ] Komposisi antar bab bervariasi, bukan template yang sama diulang.
- [ ] Tidak ada emoji, blob gradient, atau kartu putih membulat generik.
- [ ] Maksimal satu aksen aktif per layar.
- [ ] Gerak tetap lancar di HP menengah dan senyap saat reduced motion.
- [ ] Tipografi memakai tiga font di atas, tidak lebih.
