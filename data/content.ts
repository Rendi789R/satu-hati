import photos from './photos.json'

// Semua teks dan foto ada di sini. Foto ada di public/photos (WebP), data warna dan titik fokus di data/photos.json.
export type Photo = { id: string; src: string; alt: string; caption: string; ratio: number; focus: { x: number; y: number }; palette: string[] }
export type Chapter = { id: string; title: string; dateLabel: string; story: string; photos: Photo[] }

const meta = photos as Record<string, { ratio: number; palette: string[]; focus: { x: number; y: number } }>
const ph = (id: string, alt: string, caption: string): Photo => ({
  id, alt, caption, ...meta[id],
  src: (typeof window !== 'undefined' && (window as unknown as { __PHOTOS__?: Record<string, string> }).__PHOTOS__?.[id]) || `/photos/${id}.webp`,
})

export const content = {
  recipient: 'Sayang',
  from: 'Rendhi',
  cover: ph('p07', 'Berpelukan di pantai', 'Pelukan di pantai'),
  hero: {
    pill: '✨ Sebuah Hadiah Kecil ✨',
    line1: 'Selamat',
    line2: 'Ulang Tahun',
    sub: 'Aku bikin ini karena kamu layak dirayain, meski cuma dengan cara sederhana.',
    scroll: 'Scroll untuk melanjutkan',
  },
  nav: [
    { href: '#galeri', emoji: '📸', label: 'Galeri' },
    { href: '#pesan', emoji: '💌', label: 'Pesan' },
    { href: '#harapan', emoji: '🌙', label: 'Harapan' },
  ],
  message: {
    label: '💌 Pesan kecil yang aku simpan buat kamu',
    title: 'Pesan untuk kamu',
    subtitle: 'dibuat khusus untuk kamu',
    cards: [
      {
        emoji: '📝', title: 'Untuk kamu di hari spesial ini...',
        text: 'Selamat ulang tahun ya, Sayang. Aku cuma mau bilang, aku bersyukur banget bisa kenal kamu. Ada orang yang datangnya pelan, tapi pengaruhnya besar—kamu salah satunya. Kamu sering bikin suasana jadi lebih tenang, dan hari-hariku terasa lebih ringan.',
      },
      {
        emoji: '🌷', title: 'Terima kasih ya...',
        text: 'Terima kasih sudah bertahan, mau belajar, dan tetap memilih aku di hari-hari yang nggak mudah. Makasih udah jadi sosok yang selalu hangat dan bikin semuanya terasa lebih baik. Aku nggak tahu ini berlebihan atau nggak, tapi aku selalu senang tiap ada kamu, dan aku selalu doain yang baik-baik buat kamu.',
      },
      {
        emoji: '💞', title: 'Maaf ya, kalau aku belum sempurna...',
        text: 'Aku mungkin belum selalu bisa jadi yang terbaik, tapi aku ingin terus belajar—jadi tempat pulang yang aman, jadi tangan yang nggak lepas waktu keadaan nggak sesuai rencana. Karena bersamamu, aku belajar bahwa dicintai itu sederhana: diingat, didengarkan, dan ditemani.',
      },
      {
        emoji: '🎂', title: 'Selamat ulang tahun, Sayang...',
        text: 'Semoga di umur barumu kamu makin bahagia, makin kuat, makin disayangi, dan semua yang kamu perjuangkan dipermudah. Semoga kamu selalu dikelilingi hal-hal baik dan orang-orang yang tulus. Aku berharap tahun ini, dan tahun-tahun setelahnya, masih bisa kurayakan bersamamu.',
      },
    ],
    quote: 'Hidup paling bermakna bukan tentang banyaknya momen, tapi dengan siapa momen itu dibagi.',
    cta: 'Lihat kenangan kita 📸',
  },
  gallery: {
    pill: '📸 Scrapbook Gallery ✨',
    title: 'Galeri Kenangan',
    sub: 'Koleksi momen indah yang akan selalu dikenang — klik fotonya ya',
    hint: 'Klik untuk lihat',
  },
  story: {
    pill: '💫 Cerita Kita',
    title: 'Perjalanan Satu Tahun, Rasa yang Dalam',
    sub: 'Ada beberapa momen yang rasanya pengen aku simpan baik-baik',
  },
  wish: {
    pill: '🌙 Harapan & Doa',
    title: 'Surat kecil untuk kamu',
    sub: 'Semoga tahun ini jadi versi terbaikmu ✨',
    intro: 'Bukan cuma bertambah umur… tapi bertambah bahagia, bertambah kuat, dan bertambah dekat sama semua hal yang kamu impikan. Aku selalu doain kamu.',
    makeTitle: 'Make a wish…',
    makeText: 'Tutup mata sebentar, tarik napas… semoga semua yang kamu minta dipermudah jalannya.',
    makeButton: 'Tiup lilin & buat harapan 🎂',
    made: 'Lilinnya sudah ditiup! Semoga harapanmu jadi nyata ✨',
    support: 'selalu ada aku yang support kamu 🤍',
    cards: [
      { emoji: '🌟', title: 'Sehat selalu', text: 'Kesehatan dan kebahagiaan yang berkelanjutan.' },
      { emoji: '💪', title: 'Kuat banget', text: 'Kekuatan untuk mengatasi setiap tantangan.' },
      { emoji: '🎯', title: 'Goal tercapai', text: 'Tercapainya setiap impian dan cita-cita.' },
    ],
    footer: 'semoga jadi nyata ✨',
  },
  chapters: [
    { id: 'nyaman', title: 'Nyaman tanpa harus banyak bicara', dateLabel: '',
      story: 'Makin lama, kita makin hafal satu sama lain. Cukup duduk berdampingan, bersandar di bahu, atau saling menatap, dan kita sudah paham apa yang sedang dirasakan. Di dekatmu, aku nggak perlu jadi siapa-siapa selain diriku sendiri.',
      photos: [ph('p09', 'Bersandar di bahu saat senja', 'Senja dan bahu tempat bersandar'), ph('p01', 'Di taman, tangan di pipi', 'Tatapan yang sudah saling hafal'), ph('p03', 'Malam di pinggir jalan', 'Malam di pinggir jalan, tetap dekat')] },
    { id: 'merangkul', title: 'Ke mana pun, selalu ada yang merangkul', dateLabel: '',
      story: 'Dari sawah saat senja sampai perahu di sore hari, tempatnya boleh berubah, tapi caramu menjagaku tidak. Di hari yang melelahkan pun, selalu ada tangan yang siap menggenggam, dan itu yang bikin aku merasa pulang.',
      photos: [ph('p02', 'Senja di tengah sawah', 'Senja di tengah sawah'), ph('p08', 'Di atas perahu', 'Di atas perahu, sore hari')] },
    { id: 'konyol', title: 'Makin dewasa, tetap konyol bareng', dateLabel: '',
      story: 'Kita sama-sama bertumbuh, tapi sisi iseng kita nggak ikut hilang. Masih ada kedipan, manyun, dan tawa untuk hal-hal kecil yang cuma kita yang ngerti. Aku ingin terus menua bersamamu, tanpa pernah kehilangan alasan untuk tertawa.',
      photos: [ph('p05', 'Kedipan dan manyun', 'Satu kedipan, satu manyun'), ph('p06', 'Selfie dekat sekali', 'Dekat sekali, seperti biasa'), ph('p12', 'Cahaya hangat dan senyum', 'Cahaya hangat dan senyum kamu')] },
    { id: 'merawat', title: 'Hal-hal kecil yang kita rawat', dateLabel: '',
      story: 'Makan bareng, foto dulu sebelum makan, malam-malam yang tenang, dan kejutan kecil di sela hari. Tidak ada yang megah, tapi justru dari hal-hal sederhana inilah aku belajar bahwa cinta itu dirawat setiap hari.',
      photos: [ph('p10', 'Makan bareng', 'Makan bareng, foto dulu'), ph('p04', 'Malam, tangan di pipi', 'Malam yang tenang'), ph('p11', 'Reaksi saat menerima cincin', 'Reaksi kamu ketika menerima cincin dariku')] },
  ] as Chapter[],
  closing: {
    label: 'Closing Note',
    title: 'Terima kasih',
    text: 'Makasih ya udah mau jadi bagian dari hari-hari belakangan ini. Seneng bisa kenal kamu, semoga semua yang kamu jalanin makin lancar, dan kamu selalu dikelilingi hal-hal baik.',
    sign: 'Dengan perasaan yang tulus,',
    big: 'Selamat Ulang Tahun,',
    back: '↑ Kembali ke atas',
    footer: 'Dibuat dengan 💖 khusus untuk kamu',
  },
}
