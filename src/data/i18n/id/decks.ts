/**
 * Lostland — Indonesian deck metadata: all game decks and the 19 Feast decks.
 * Feast deck names are the Bahá'í transliterations and stay untranslated;
 * only their meanings are translated.
 */
import type { DeckTranslation } from '@/lib/types';

export const idDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: "Lingkaran Sambutan",
    description: "Pembuka ringan untuk pendatang baru dan sahabat lama",
    scoreNoun: "Kedalaman",
  },
  'what-would-you-do': {
    name: "Apa yang Akan Anda Lakukan?",
    description: "Dilema andaian untuk memantik diskusi yang hidup",
    scoreNoun: "Keberanian",
  },
  'would-you-rather': {
    name: "Pilih yang Mana?",
    description: "Dua pilihan, satu keputusan, debat akrab tanpa akhir",
    scoreNoun: "Kesulitan",
  },
  'hot-seat': {
    name: "Kursi Panas",
    description: "Pertanyaan pribadi yang bikin suasana menghangat",
    scoreNoun: "Kepedasan",
  },
  'story-harvest': {
    name: "Panen Cerita",
    description: "Berbagi kenangan dan cerita dari hidup Anda",
    scoreNoun: "Keterbukaan",
  },
  'gratitude-garden': {
    name: "Taman Syukur",
    description: "Ajakan untuk melihat dan berbagi berkah sehari-hari",
    scoreNoun: "Kehangatan",
  },
  'virtue-charades': {
    name: "Tebak Gerak Kebajikan",
    description: "Peragakan kebajikan sementara teman-teman cepat menebak",
    scoreNoun: "Tantangan",
    howToPlay: "Buka satu kartu, lalu peragakan kebajikannya tanpa suara selama 60 detik sementara semua menebak.",
  },
  'draw-that': {
    name: "Gambar Itu!",
    description: "Gambar petunjuknya sementara tim Anda menebak",
    scoreNoun: "Kerumitan",
    howToPlay: "Gambar petunjuknya dalam 90 detik — tanpa huruf, angka, atau bicara.",
  },
  'two-truths-one-tale': {
    name: "Dua Fakta, Satu Karangan",
    description: "Temukan cerita rekaan di antara cerita yang benar",
    scoreNoun: "Kelicikan",
    howToPlay: "Ceritakan tiga kisah pendek sesuai tema kartu; kelompok memilih mana yang karangan.",
  },
  'sing-or-say': {
    name: "Nyanyikan atau Ucapkan",
    description: "Berbagi lagu, doa, dan ayat kesukaan yang menggugah hati",
    scoreNoun: "Keberanian",
    howToPlay: "Lakukan permintaan kartu — atau oper dengan anggun kepada teman yang berani.",
  },
  'kids-corner': {
    name: "Pojok Anak",
    description: "Pertanyaan seru khusus untuk sahabat-sahabat cilik",
    scoreNoun: "Kelucuan",
  },
  'quote-quest': {
    name: "Berburu Kutipan",
    description: "Tebak sumber kata-kata suci yang terkenal",
    scoreNoun: "Kelangkaan",
  },
  'dawn-breakers': {
    name: "Para Penyingsing Fajar",
    description: "Kuis dari masa fajar kepahlawanan Agama",
    scoreNoun: "Kesulitan",
  },
  'exile-trails': {
    name: "Jejak Pengasingan",
    description: "Ikuti perjalanan Bahá'u'lláh lewat pertanyaan kuis",
    scoreNoun: "Kesulitan",
  },
  'nineteen-days': {
    name: "Sembilan Belas Hari",
    description: "Uji pengetahuan Anda tentang kalender Badí'",
    scoreNoun: "Kesulitan",
  },
  'around-the-world': {
    name: "Keliling Dunia",
    description: "Jelajahi bersama komunitas Bahá'í sedunia",
    scoreNoun: "Jiwa Petualang",
  },
  'huququllah': {
    name: "Huqúqu'lláh",
    description: "Pelajari Hak Tuhan lewat pertanyaan kuis",
    scoreNoun: "Kesulitan",
  },
  'memory-lane': {
    name: "Lorong Kenangan",
    description: "Hidupkan lagi momen kesukaan dari kehidupan komunitas kita",
    scoreNoun: "Nostalgia",
  },
  'consultation-corner': {
    name: "Pojok Musyawarah",
    description: "Pertanyaan besar untuk percakapan kelompok yang mendalam",
    scoreNoun: "Kedalaman",
  },
  'service-sprints': {
    name: "Aksi Kilat Pengabdian",
    description: "Tindakan pengabdian kecil untuk dicoba bulan ini",
    scoreNoun: "Usaha",
    howToPlay: "Ambil satu kartu dan bertekadlah melakukannya sebelum Perayaan berikutnya.",
  },
  'future-visions': {
    name: "Visi Masa Depan",
    description: "Bayangkan hari esok dan bermimpi bersama dengan lantang",
    scoreNoun: "Imajinasi",
  },
  'feast-baha': { name: "Bahá", description: "Kemegahan — fajar gemilang di awal tahun", scoreNoun: 'Kedalaman' },
  'feast-jalal': { name: "Jalál", description: "Kemuliaan — cahaya yang kian penuh", scoreNoun: 'Kedalaman' },
  'feast-jamal': { name: "Jamál", description: "Keindahan — keanggunan yang tampak pada satu sama lain", scoreNoun: 'Kedalaman' },
  'feast-azamat': { name: "'Aẓamat", description: "Keagungan — keluasan yang menaungi kita", scoreNoun: 'Kedalaman' },
  'feast-nur': { name: "Núr", description: "Cahaya — yang menerangi jalan dengan tenang", scoreNoun: 'Kedalaman' },
  'feast-rahmat': { name: "Raḥmat", description: "Rahmat — kelembutan yang diberikan dengan cuma-cuma", scoreNoun: 'Kedalaman' },
  'feast-kalimat': { name: "Kalimát", description: "Kata-kata — kekuatan dari apa yang kita ucapkan", scoreNoun: 'Kedalaman' },
  'feast-kamal': { name: "Kamál", description: "Kesempurnaan — keutuhan yang kita tuju saat bertumbuh", scoreNoun: 'Kedalaman' },
  'feast-asma': { name: "Asmá'", description: "Nama-nama — beragam cara kita mengenal Yang Ilahi", scoreNoun: 'Kedalaman' },
  'feast-izzat': { name: "'Izzat", description: "Keperkasaan — kekuatan yang dijaga dengan kerendahan hati", scoreNoun: 'Kedalaman' },
  'feast-mashiyyat': { name: "Mashíyyat", description: "Kehendak — niat yang menggerakkan kita bertindak", scoreNoun: 'Kedalaman' },
  'feast-ilm': { name: "'Ilm", description: "Pengetahuan — pemahaman yang dibagi dalam persahabatan", scoreNoun: 'Kedalaman' },
  'feast-qudrat': { name: "Qudrat", description: "Kekuasaan — kemampuan yang dibangkitkan untuk kebaikan", scoreNoun: 'Kedalaman' },
  'feast-qawl': { name: "Qawl", description: "Ucapan — kata-kata yang disampaikan dengan hati-hati", scoreNoun: 'Kedalaman' },
  'feast-masail': { name: "Masá'il", description: "Pertanyaan — merenung bersama tanpa terburu-buru", scoreNoun: 'Kedalaman' },
  'feast-sharaf': { name: "Sharaf", description: "Kehormatan — martabat yang kita berikan kepada semua", scoreNoun: 'Kedalaman' },
  'feast-sultan': { name: "Sulṭán", description: "Kedaulatan — kebesaran yang melampaui duniawi", scoreNoun: 'Kedalaman' },
  'feast-mulk': { name: "Mulk", description: "Kerajaan — alam dunia yang diamanahkan kepada kita", scoreNoun: 'Kedalaman' },
  'feast-ala': { name: "'Alá'", description: "Keluhuran — puncak-puncak hening masa Puasa", scoreNoun: 'Kedalaman' },
};
