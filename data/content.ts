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
  chapters: [
    { id: 'nyaman', title: 'Nyaman tanpa harus banyak bicara', dateLabel: '',
      story: 'Makin lama, kita makin hafal satu sama lain. Cukup duduk berdampingan, bersandar di bahu, atau saling menatap, dan kita sudah paham apa yang dirasakan.',
      photos: [ph('p09', 'Bersandar di bahu saat senja', 'Senja dan bahu tempat bersandar'), ph('p01', 'Di taman, tangan di pipi', 'Tatapan yang sudah saling hafal'), ph('p03', 'Malam di pinggir jalan', 'Malam di pinggir jalan, tetap dekat')] },
    { id: 'merangkul', title: 'Ke mana pun, selalu ada yang merangkul', dateLabel: '',
      story: 'Dari sawah saat senja sampai perahu di sore hari, apa pun tempatnya, kita saling jaga dan saling menguatkan. Di hari yang melelahkan pun, ada satu tangan yang siap menggenggam.',
      photos: [ph('p02', 'Senja di tengah sawah', 'Senja di tengah sawah'), ph('p08', 'Di atas perahu', 'Di atas perahu, sore hari')] },
    { id: 'konyol', title: 'Makin dewasa, tetap konyol bareng', dateLabel: '',
      story: 'Kita sama-sama bertumbuh, tapi sisi iseng kita nggak ikut hilang. Masih ada kedipan, manyun, dan tawa untuk hal-hal kecil yang cuma kita yang ngerti.',
      photos: [ph('p05', 'Kedipan dan manyun', 'Satu kedipan, satu manyun'), ph('p06', 'Selfie dekat sekali', 'Dekat sekali, seperti biasa'), ph('p12', 'Cahaya hangat dan senyum', 'Cahaya hangat dan senyum kamu')] },
    { id: 'merawat', title: 'Hal-hal kecil yang kita rawat', dateLabel: '',
      story: 'Makan bareng, foto dulu sebelum makan, malam-malam yang tenang, dan kejutan kecil di sela hari. Hal-hal sederhana inilah yang kita jaga supaya hubungan ini tetap hangat.',
      photos: [ph('p10', 'Makan bareng', 'Makan bareng, foto dulu'), ph('p04', 'Malam, tangan di pipi', 'Malam yang tenang'), ph('p11', 'Reaksi saat menerima cincin', 'Reaksi kamu ketika menerima cincin dariku')] },
  ] as Chapter[],
  letter: [
    'Sayang, aku melihat lagi foto-foto kita, dan aku sadar kita sudah melewati banyak hal bareng: senja, malam, makan sederhana, dan tawa yang nggak pernah habis.',
    'Terima kasih sudah bertahan, mau belajar, dan tetap memilih aku di hari-hari yang nggak mudah. Semoga di umur barumu kamu makin bahagia, dan kita terus saling menjaga.',
    'Niat aku membuat ini untuk hari ulang tahun mu, tapi seperti nya kamu sangat ini kita selesai di sini, aku ingin berterimakasih sudah memberikan waktumu ke aku, memberikan perjalanan yang hangat. maaf gagal ngeyakinin diri kamu kalau aku bisa',
  ],
}
