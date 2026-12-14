# PRD: Website Kejutan Ulang Tahun "Satu Tahun Kita"

Versi 1.0 · Untuk dikerjakan oleh AI agent · Referensi visual: `DESIGN.md`

## 1. Ringkasan

Website satu halaman, mobile-first, sebagai kejutan ulang tahun untuk pasangan di tahun kedua hubungan. Pengunjung membuka link dan menonton "film pendek" interaktif: foto-foto perjalanan satu tahun bergerak, warnanya menyatu dengan foto, lalu ditutup dengan surat dan ucapan.

Versi saat ini (prototipe) sudah punya intro, animasi bunga di canvas, bagian kenangan dengan placeholder foto, surat, dan penutup. Versi berikutnya mengganti placeholder dengan foto asli dan menjadikan foto itu sumber motion dan warna.

## 2. Tujuan dan non-tujuan

**Tujuan**
1. Penerima merasa tersentuh dalam 2 sampai 4 menit pertama.
2. Foto menjadi pusat cerita, bukan hiasan.
3. Warna antarmuka mengikuti foto di setiap bagian sehingga tidak pernah bertabrakan.
4. Pembuat (user) cukup memberi foto dan cerita singkat, agent mengerjakan sisanya.

**Non-tujuan**
- Bukan platform multi-user, tidak ada login, tidak ada CMS.
- Bukan editor video.
- Tidak ada fitur sosial atau komentar.

## 3. Pengguna

| Peran | Konteks | Kebutuhan |
|---|---|---|
| Pembuat | Membuat kejutan lewat HP atau laptop, banyak foto, sedikit waktu | Proses mudah, bisa mengganti teks dan foto tanpa coding |
| Penerima | Membuka link dari HP, kemungkinan sambil terharu | Cepat terbuka, halus, tidak membingungkan, privat |

## 4. Pengalaman (alur adegan)

Setiap adegan memakai foto sebagai bahan utama. Detail visual dan gerak ada di `DESIGN.md`.

| # | Adegan | Isi | Motion utama |
|---|---|---|---|
| 0 | Pembuka | Judul "Hai, [nama]." dan tombol buka, latar golden hour | Foto terbaik kalian samar di belakang, bergerak pelan |
| 1 | Prolog | Ucapan selamat ulang tahun, bunga tumbuh dari bawah | Bunga memakai warna dari foto pembuka |
| 2 | Bab 1 sampai N | Satu bab per fase atau momen, 3 sampai 6 foto per bab | Parallax, Ken Burns, transisi antarfoto, teks muncul per kata |
| 3 | Kontak sheet | Semua foto sisa dalam grid film strip | Hover atau tap membuka foto penuh |
| 4 | Surat | Kata-kata pembuat | Teks muncul pelan, foto samar di belakang |
| 5 | Penutup | Selamat ulang tahun sekali lagi, tahun kedua dimulai | Foto-foto menyatu jadi satu kolase, bunga mekar |

## 5. Persyaratan fungsional

### 5.1 Pengolahan foto oleh agent
- **F1.** Terima 10 sampai 60 foto (JPG, PNG, HEIC). Konversi HEIC ke WebP.
- **F2.** Hasilkan dua ukuran per foto: 1600 px (layar) dan 480 px (thumbnail), format WebP atau AVIF, kualitas 78 sampai 82.
- **F3.** Hapus metadata lokasi (GPS) dari semua file output. Baca tanggal EXIF hanya untuk mengurutkan.
- **F4.** Tentukan titik fokus (wajah atau subjek) agar crop portrait dan landscape tidak memotong orangnya.
- **F5.** Ekstrak palet 5 warna per foto (lihat `DESIGN.md` bagian Warna Adaptif) dan simpan di data.
- **F6.** Kelompokkan foto ke bab berdasarkan tanggal. Jika tanggal tidak ada, minta user mengurutkan.
- **F7.** Tandai foto buram atau duplikat dan tanyakan ke user, jangan hapus sendiri.

### 5.2 Motion berbasis foto
- **M1. Ken Burns:** zoom dan geser pelan pada foto aktif, arah mengikuti titik fokus.
- **M2. Parallax 2.5D:** untuk foto potret dengan subjek jelas, pisahkan subjek dari latar (segmentasi) lalu gerakkan dua lapis dengan kecepatan berbeda saat scroll atau saat HP dimiringkan. Jika segmentasi gagal, fallback ke Ken Burns.
- **M3. Transisi foto:** crossfade dengan sedikit scale, atau wipe mengikuti garis subjek. Maksimal 3 jenis transisi dalam satu halaman agar konsisten.
- **M4. Scroll-scrubbing:** deretan foto dalam satu bab berganti mengikuti posisi scroll, seperti membalik lembaran film.
- **M5. Teks:** judul dan cerita muncul kata demi kata dengan mask, bukan fade penuh.
- **M6. Bunga sebagai aksen:** bunga dan kelopak dirender dengan warna dari palet foto aktif. Hanya muncul di pembuka, pergantian bab, dan penutup, bukan di setiap layar.
- **M7. Reduced motion:** jika perangkat meminta gerak minimal, semua adegan menjadi foto diam dengan crossfade singkat.

### 5.3 Warna adaptif
- **C1.** Warna latar, aksen, dan teks setiap adegan diturunkan dari palet foto aktif.
- **C2.** Perpindahan warna antar adegan berjalan halus (800 ms, interpolasi OKLCH).
- **C3.** Rentang warna ungu dan violet dilarang pada elemen UI. Aturan penggantiannya ada di `DESIGN.md`.
- **C4.** Teks selalu lolos kontras WCAG AA (4.5:1), dihitung otomatis.

### 5.4 Konten dan personalisasi
- **P1.** Nama penerima dari parameter URL (`#Nama`) dengan nilai bawaan.
- **P2.** Semua teks (judul bab, tanggal, cerita, surat, tanda tangan) berasal dari satu file data `content.json`.
- **P3.** Musik latar opsional, tidak otomatis menyala. Ada tombol suara kecil. Browser mobile menuntut sentuhan dulu sebelum audio boleh diputar.
- **P4.** Agent tidak boleh mengarang kenangan. Jika cerita belum ada, tampilkan placeholder yang jelas dan tanyakan ke user.

### 5.5 Skema data

```json
{
  "recipient": "Nama",
  "from": "Rendhi",
  "anniversary": "2026-03-14",
  "birthday": "2026-12-09",
  "music": { "src": "audio/theme.mp3", "autoplay": false },
  "chapters": [
    {
      "id": "awal",
      "title": "Awal perjalanan kita",
      "dateLabel": "Maret 2025",
      "story": "Teks dari user.",
      "photos": [
        {
          "src": "img/001-1600.webp",
          "thumb": "img/001-480.webp",
          "alt": "Deskripsi singkat foto",
          "focus": { "x": 0.52, "y": 0.38 },
          "palette": ["#E8A25C", "#2F6F73", "#F3E3C6", "#B7472A", "#1E2A2B"],
          "motion": "kenburns | parallax | still"
        }
      ]
    }
  ],
  "letter": ["Paragraf 1", "Paragraf 2"]
}
```

## 6. Persyaratan non-fungsional

| Area | Target |
|---|---|
| Performa | Adegan pertama tampil di bawah 2,5 detik pada 4G. Animasi 60 fps di HP kelas menengah |
| Ukuran | Awal muat di bawah 1,5 MB. Foto berikutnya dimuat bertahap (lazy, preload satu adegan ke depan) |
| Aksesibilitas | Alt text semua foto, fokus keyboard terlihat, kontras AA, dukung reduced motion |
| Privasi | Link tidak bisa ditebak, `noindex`, tanpa pelacak, tanpa GPS di foto |
| Kompatibilitas | Safari iOS 16+, Chrome Android 110+, dukung layar sempit 360 px sampai desktop |
| Ketahanan | Jika satu foto gagal dimuat, adegan tetap jalan memakai warna palet |

## 7. Pendekatan teknis yang disarankan

- Situs statis (satu `index.html` atau Astro/Vite), tanpa backend.
- Gerak: CSS scroll-driven animations bila didukung, GSAP + ScrollTrigger sebagai fallback. Canvas 2D untuk bunga dan partikel. WebGL hanya jika parallax kedalaman diaktifkan.
- Palet warna: Vibrant/k-means di sisi agent saat build, bukan saat dijalankan di HP penerima.
- **Catatan hosting:** halaman yang dipublikasikan sebagai artifact Claude hanya boleh memuat aset yang tertanam di dalam file (maksimal 16 MB, tanpa gambar dari luar). Foto bisa dijadikan data URI WebP sekitar 80 sampai 120 KB per foto sehingga muat kira-kira 20 sampai 30 foto. Untuk lebih banyak foto, gunakan hosting statis seperti Cloudflare Pages, Netlify, atau Vercel.

## 8. Alur kerja AI agent

1. **Kumpulkan:** minta foto, tanggal anniversary, nama, dan 3 sampai 6 momen penting. Tanya satu hal dalam satu waktu.
2. **Analisis:** proses foto sesuai F1 sampai F7, buat `content.json` dengan placeholder yang jelas.
3. **Usulkan struktur:** tampilkan pembagian bab dan urutan foto, minta persetujuan user.
4. **Tulis cerita:** buat draf teks dari poin user, pakai bahasa user, tandai bagian yang agent tebak.
5. **Bangun:** hasilkan situs sesuai `DESIGN.md`.
6. **Periksa:** uji di lebar 360 px dan 1440 px, cek kontras, cek reduced motion, cek ukuran berkas.
7. **Serahkan:** berikan link, cara mengganti nama di URL, dan daftar yang masih placeholder.

**Batasan agent**
- Tidak menulis klaim tentang hubungan yang tidak diberikan user.
- Tidak mengirim foto ke layanan pihak ketiga tanpa izin user.
- Tidak memakai foto orang lain selain yang diberikan user.

## 9. Kriteria penerimaan

- [ ] Semua foto tampil tajam dan titik fokus tidak terpotong di portrait dan landscape.
- [ ] Setiap bab punya warna yang jelas berasal dari fotonya, tanpa ungu.
- [ ] Teks lolos kontras AA di semua adegan.
- [ ] Dengan reduced motion aktif, tidak ada gerak berlanjut dan halaman tetap bisa dibaca.
- [ ] Halaman terbuka tanpa error di Safari iOS dan Chrome Android.
- [ ] Tidak ada koordinat GPS pada berkas foto yang dipublikasikan.
- [ ] Tidak ada placeholder yang tersisa tanpa sepengetahuan user.

## 10. Rencana bertahap

| Fase | Isi | Hasil |
|---|---|---|
| MVP | Foto asli, bab, Ken Burns, warna adaptif, surat | Bisa dikirim ke penerima |
| V1 | Parallax 2.5D, scroll-scrubbing, kontak sheet, musik | Terasa seperti film |
| V2 | Gyroscope parallax, mode malam, ekspor video 9:16 untuk cerita sosial media | Bisa dibagikan ulang |

## 11. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Terlalu banyak foto membuat halaman berat | Lambat di HP | Kompres, lazy load, batasi 60 foto |
| Segmentasi subjek salah | Parallax tampak rusak | Fallback otomatis ke Ken Burns, user bisa menonaktifkan per foto |
| Palet foto menghasilkan warna kurang enak | Tampilan kusam atau bertabrakan | Aturan klem saturasi dan lightness di `DESIGN.md`, fallback ke netral hangat |
| Audio diblokir browser | Musik tidak jalan | Selalu mulai dari tombol sentuh |
| Link bocor | Kejutan hilang | URL acak panjang, `noindex` |

## 12. Pertanyaan terbuka

1. Berapa foto dan video pendek yang tersedia? Apakah video boleh dipakai sebagai latar adegan?
2. Apakah ada lagu yang berarti buat kalian, dan apakah punya hak pakai atau cukup untuk penggunaan pribadi?
3. Link akan dikirim lewat pesan atau ditunjukkan langsung di HP?
4. Apakah penerima nyaman dengan foto tertentu ditampilkan? Mungkin ada yang sebaiknya tidak muncul.
