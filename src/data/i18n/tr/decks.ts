/**
 * Feast Cards — Turkish deck names, descriptions, score nouns and how-to-play
 * lines. Feast names stay as the Bahá'í transliterations; only their meaning
 * is translated.
 */
import type { DeckTranslation } from '@/lib/types';

export const trDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: 'Hoş Geldin Halkası',
    description: 'Yeni gelenler ve eski dostlar için kolay sorular',
    scoreNoun: 'Derinlik',
  },
  'what-would-you-do': {
    name: 'Siz Ne Yapardınız?',
    description: 'Canlı sohbet başlatan varsayımsal ikilemler',
    scoreNoun: 'Cesaret',
  },
  'would-you-rather': {
    name: 'Hangisini Seçerdiniz?',
    description: 'İki seçenek, tek tercih, bitmeyen tatlı tartışma',
    scoreNoun: 'Zorluk',
  },
  'hot-seat': {
    name: 'Sıcak Koltuk',
    description: 'Ortamı ısıtan kişisel sorular',
    scoreNoun: 'Acılık',
  },
  'story-harvest': {
    name: 'Hikâye Hasadı',
    description: 'Hayatınızdan anılar ve hikâyeler paylaşın',
    scoreNoun: 'Açıklık',
  },
  'gratitude-garden': {
    name: 'Şükran Bahçesi',
    description: 'Günlük nimetleri fark edip paylaşmak için sorular',
    scoreNoun: 'Sıcaklık',
  },
  'virtue-charades': {
    name: 'Sessiz Erdemler',
    description: 'Siz erdemi canlandırın, dostlar hemen tahmin etsin',
    scoreNoun: 'Meydan Okuma',
    howToPlay:
      'Bir kart açın, herkes tahmin ederken erdemi 60 saniye boyunca konuşmadan canlandırın.',
  },
  'draw-that': {
    name: 'Çiz Bakalım!',
    description: 'Takımınız tahmin ederken ipucunu çizin',
    scoreNoun: 'Zorluk',
    howToPlay: 'İpucunu 90 saniyede çizin — harf, rakam ve konuşmak yok.',
  },
  'two-truths-one-tale': {
    name: 'İki Doğru, Bir Masal',
    description: 'Gerçekler arasındaki uydurma hikâyeyi bulun',
    scoreNoun: 'Kurnazlık',
    howToPlay:
      'Karttaki konuda üç kısa hikâye anlatın; grup uydurma olanı oylar.',
  },
  'sing-or-say': {
    name: 'Söyle ya da Anlat',
    description: 'Şarkılar, dualar ve ruh yükselten sözler paylaşın',
    scoreNoun: 'Cesaret',
    howToPlay: 'Kartın istediğini yapın — ya da nazikçe cesur bir dosta devredin.',
  },
  'kids-corner': {
    name: 'Çocuk Köşesi',
    description: 'Küçük dostlar için hazırlanmış eğlenceli sorular',
    scoreNoun: 'Komiklik',
  },
  'quote-quest': {
    name: 'Söz Avı',
    description: 'Ünlü kutsal sözlerin kaynağını tahmin edin',
    scoreNoun: 'Nadirlik',
  },
  'dawn-breakers': {
    name: 'Şafağın Öncüleri',
    description: 'Emrin kahramanlık dolu şafağından bilgi soruları',
    scoreNoun: 'Zorluk',
  },
  'exile-trails': {
    name: 'Sürgün Yolları',
    description: 'Sorularla Hz. Bahaullah’ın yolculuklarını izleyin',
    scoreNoun: 'Zorluk',
  },
  'nineteen-days': {
    name: 'On Dokuz Gün',
    description: 'Bedi takvimi hakkındaki bilginizi sınayın',
    scoreNoun: 'Zorluk',
  },
  'around-the-world': {
    name: 'Dünyanın Dört Bir Yanı',
    description: 'Dünya Bahai toplumunu birlikte keşfedin',
    scoreNoun: 'Gezginlik',
  },
  'huququllah': {
    name: "Huqúqu'lláh",
    description: 'Bilgi sorularıyla Allah’ın Hakkı’nı öğrenin',
    scoreNoun: 'Zorluk',
  },
  'memory-lane': {
    name: 'Anılar Sokağı',
    description: 'Toplum hayatımızın güzel anlarını yeniden yaşayın',
    scoreNoun: 'Özlem',
  },
  'consultation-corner': {
    name: 'İstişare Köşesi',
    description: 'Düşündüren grup sohbetleri için büyük sorular',
    scoreNoun: 'Derinlik',
  },
  'service-sprints': {
    name: 'Hizmet Adımları',
    description: 'Bu ay deneyebileceğiniz küçük hizmetler',
    scoreNoun: 'Emek',
    howToPlay: 'Bir kart çekin ve sonraki Ziyafetten önce yapmaya söz verin.',
  },
  'future-visions': {
    name: 'Gelecek Hayalleri',
    description: 'Yarını birlikte, yüksek sesle hayal edin',
    scoreNoun: 'Hayal Gücü',
  },

  /* --- On Dokuz Gün Ziyafeti desteleri --- */
  'feast-baha': { name: 'Bahá', description: 'Görkem — yılın ışıl ışıl şafağı', scoreNoun: 'Derinlik' },
  'feast-jalal': { name: 'Jalál', description: 'İhtişam — doruğuna erişen ışık', scoreNoun: 'Derinlik' },
  'feast-jamal': { name: 'Jamál', description: 'Güzellik — birbirimizde gördüğümüz zarafet', scoreNoun: 'Derinlik' },
  'feast-azamat': { name: "'Aẓamat", description: 'Azamet — bizi kuşatan enginlik', scoreNoun: 'Derinlik' },
  'feast-nur': { name: 'Núr', description: 'Nur — yolu sessizce aydınlatan', scoreNoun: 'Derinlik' },
  'feast-rahmat': { name: 'Raḥmat', description: 'Rahmet — karşılıksız sunulan şefkat', scoreNoun: 'Derinlik' },
  'feast-kalimat': { name: 'Kalimát', description: 'Kelimeler — söylediklerimizin gücü', scoreNoun: 'Derinlik' },
  'feast-kamal': { name: 'Kamál', description: 'Kemal — yöneldiğimiz bütünlük', scoreNoun: 'Derinlik' },
  'feast-asma': { name: "Asmá'", description: 'İsimler — ilahi olanı tanımanın pek çok yolu', scoreNoun: 'Derinlik' },
  'feast-izzat': { name: "'Izzat", description: 'İzzet — alçakgönüllülükle taşınan güç', scoreNoun: 'Derinlik' },
  'feast-mashiyyat': { name: 'Mashíyyat', description: 'Meşiyet — bizi harekete geçiren niyet', scoreNoun: 'Derinlik' },
  'feast-ilm': { name: "'Ilm", description: 'İlim — dostlukla paylaşılan anlayış', scoreNoun: 'Derinlik' },
  'feast-qudrat': { name: 'Qudrat', description: 'Kudret — iyilik için uyanan yetenek', scoreNoun: 'Derinlik' },
  'feast-qawl': { name: 'Qawl', description: 'Söz — özenle sunulan kelimeler', scoreNoun: 'Derinlik' },
  'feast-masail': { name: "Masá'il", description: 'Sorular — acele etmeden birlikte merak etmek', scoreNoun: 'Derinlik' },
  'feast-sharaf': { name: 'Sharaf', description: 'Şeref — herkese gösterdiğimiz saygınlık', scoreNoun: 'Derinlik' },
  'feast-sultan': { name: 'Sulṭán', description: 'Saltanat — dünyevi olanı aşan bir yücelik', scoreNoun: 'Derinlik' },
  'feast-mulk': { name: 'Mulk', description: 'Mülk — bize emanet edilen yeryüzü', scoreNoun: 'Derinlik' },
  'feast-ala': { name: "'Alá'", description: 'Yücelik — Orucun dingin doruğu', scoreNoun: 'Derinlik' },
};
