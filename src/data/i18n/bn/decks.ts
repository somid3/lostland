/**
 * Feast Cards — Bengali deck metadata: 20 game decks and 19 feast decks.
 * Polite আপনি forms. Feast (month) names stay in Latin letters; only their
 * meanings and descriptions are translated.
 */
import type { DeckTranslation } from '@/lib/types';

export const bnDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: 'স্বাগত আসর',
    description: 'নতুন অতিথি ও পুরোনো বন্ধুদের জন্য সহজ সূচনা',
    scoreNoun: 'গভীরতা',
  },
  'what-would-you-do': {
    name: 'আপনি হলে কী করতেন?',
    description: 'জমজমাট আলোচনা জাগানোর মতো কাল্পনিক দোটানা',
    scoreNoun: 'সাহসিকতা',
  },
  'would-you-rather': {
    name: 'কোনটা বেছে নেবেন?',
    description: 'দুটি বিকল্প, একটি পছন্দ, আর বন্ধুসুলভ তর্ক',
    scoreNoun: 'দোটানা',
  },
  'hot-seat': {
    name: 'প্রশ্নের মুখোমুখি',
    description: 'ব্যক্তিগত প্রশ্ন, যা আসর গরম করে তোলে',
    scoreNoun: 'ঝাঁঝ',
  },
  'story-harvest': {
    name: 'গল্পের ফসল',
    description: 'জীবনের স্মৃতি আর গল্প ভাগ করে নিন',
    scoreNoun: 'খোলামন',
  },
  'gratitude-garden': {
    name: 'কৃতজ্ঞতার বাগান',
    description: 'প্রতিদিনের আশীর্বাদ খেয়াল করা ও ভাগ করে নেওয়া',
    scoreNoun: 'উষ্ণতা',
  },
  'virtue-charades': {
    name: 'গুণের অভিনয়',
    description: 'আপনি গুণের অভিনয় করুন, বন্ধুরা ঝটপট ধরুক',
    scoreNoun: 'চ্যালেঞ্জ',
    howToPlay:
      'একটি কার্ড উল্টান, তারপর ৬০ সেকেন্ড কথা না বলে গুণটি অভিনয় করে দেখান, আর সবাই অনুমান করুক।',
  },
  'draw-that': {
    name: 'এঁকে দেখান!',
    description: 'সূত্রটি আঁকুন, আপনার দল অনুমান করুক',
    scoreNoun: 'কাঠিন্য',
    howToPlay: '৯০ সেকেন্ডে সূত্রটি আঁকুন — কোনো অক্ষর, সংখ্যা বা কথা নয়।',
  },
  'two-truths-one-tale': {
    name: 'দুই সত্য, এক গল্প',
    description: 'সত্যি ঘটনার ভিড়ে বানানো গল্পটি ধরুন',
    scoreNoun: 'চাতুরী',
    howToPlay:
      'কার্ডের বিষয় নিয়ে তিনটি ছোট গল্প বলুন; কোনটি বানানো, দল ভোট দিয়ে ঠিক করুক।',
  },
  'sing-or-say': {
    name: 'গান বা বলুন',
    description: 'গান, প্রার্থনা আর প্রিয় প্রেরণাদায়ী পঙ্‌ক্তি ভাগ করে নিন',
    scoreNoun: 'সাহস',
    howToPlay: 'কার্ডে যা বলা আছে তা করুন — অথবা হাসিমুখে কোনো সাহসী বন্ধুকে দিয়ে দিন।',
  },
  'kids-corner': {
    name: 'ছোটদের কোণ',
    description: 'ছোট্ট বন্ধুদের জন্য বিশেষভাবে তৈরি মজার প্রশ্ন',
    scoreNoun: 'দুষ্টুমি',
  },
  'quote-quest': {
    name: 'বাণীর খোঁজে',
    description: 'বিখ্যাত পবিত্র বাণীর উৎস অনুমান করুন',
    scoreNoun: 'দুর্লভতা',
  },
  'dawn-breakers': {
    name: 'প্রভাতের অগ্রদূত',
    description: 'ধর্মের বীরত্বপূর্ণ ঊষালগ্ন নিয়ে কুইজ',
    scoreNoun: 'কাঠিন্য',
  },
  'exile-trails': {
    name: 'নির্বাসনের পথে',
    description: 'কুইজের মাধ্যমে বাহাউল্লাহর যাত্রাপথ অনুসরণ করুন',
    scoreNoun: 'কাঠিন্য',
  },
  'nineteen-days': {
    name: 'উনিশ দিন',
    description: 'বাদী পঞ্জিকা সম্পর্কে আপনার জ্ঞান যাচাই করুন',
    scoreNoun: 'কাঠিন্য',
  },
  'around-the-world': {
    name: 'বিশ্বজুড়ে',
    description: 'একসঙ্গে ঘুরে দেখুন বিশ্বব্যাপী বাহাই সমাজ',
    scoreNoun: 'ভ্রমণতৃষ্ণা',
  },
  'huququllah': {
    name: "Huqúqu'lláh",
    description: 'কুইজের মাধ্যমে ঈশ্বরের অধিকার সম্পর্কে জানুন',
    scoreNoun: 'কাঠিন্য',
  },
  'memory-lane': {
    name: 'স্মৃতির সরণি',
    description: 'আমাদের সমাজজীবনের প্রিয় মুহূর্তগুলো আবার ফিরে দেখুন',
    scoreNoun: 'স্মৃতিমেদুরতা',
  },
  'consultation-corner': {
    name: 'পরামর্শের কোণ',
    description: 'ভেবেচিন্তে দলগত আলোচনার জন্য বড় বড় প্রশ্ন',
    scoreNoun: 'গভীরতা',
  },
  'service-sprints': {
    name: 'সেবার ছোট দৌড়',
    description: 'এই মাসে চেষ্টা করার মতো সেবার ছোট ছোট কাজ',
    scoreNoun: 'পরিশ্রম',
    howToPlay: 'একটি কার্ড তুলুন এবং পরবর্তী ভোজের আগে সেটি করার সংকল্প নিন।',
  },
  'future-visions': {
    name: 'আগামীর স্বপ্ন',
    description: 'আগামী দিন কল্পনা করুন, সবাই মিলে মন খুলে স্বপ্ন দেখুন',
    scoreNoun: 'কল্পনা',
  },

  /* The 19 feast decks: names are the months' own names, in Latin letters. */
  'feast-baha': { name: 'Bahá', description: 'জ্যোতি-মহিমা — বছরের উজ্জ্বল প্রভাত', scoreNoun: 'গভীরতা' },
  'feast-jalal': { name: 'Jalál', description: 'গৌরব — পূর্ণতার দিকে বেড়ে ওঠা আলো', scoreNoun: 'গভীরতা' },
  'feast-jamal': { name: 'Jamál', description: 'সৌন্দর্য — একে অপরের মাঝে যে মাধুর্য আমরা দেখি', scoreNoun: 'গভীরতা' },
  'feast-azamat': { name: '‘Aẓamat', description: 'মহত্ত্ব — যে বিশালতা আমাদের ধারণ করে আছে', scoreNoun: 'গভীরতা' },
  'feast-nur': { name: 'Núr', description: 'আলো — যা নীরবে পথ দেখায়', scoreNoun: 'গভীরতা' },
  'feast-rahmat': { name: 'Raḥmat', description: 'করুণা — নিঃশর্তে দেওয়া কোমলতা', scoreNoun: 'গভীরতা' },
  'feast-kalimat': { name: 'Kalimát', description: 'বাণী — আমাদের উচ্চারিত কথার শক্তি', scoreNoun: 'গভীরতা' },
  'feast-kamal': { name: 'Kamál', description: 'পূর্ণতা — যে সম্পূর্ণতার দিকে আমরা এগিয়ে চলি', scoreNoun: 'গভীরতা' },
  'feast-asma': { name: 'Asmá’', description: 'নামসমূহ — ঈশ্বরকে জানার নানা পথ', scoreNoun: 'গভীরতা' },
  'feast-izzat': { name: '‘Izzat', description: 'শক্তিমত্তা — বিনয়ের সঙ্গে ধারণ করা বল', scoreNoun: 'গভীরতা' },
  'feast-mashiyyat': { name: 'Mashíyyat', description: 'ইচ্ছা — যে সংকল্প আমাদের কর্মে চালিত করে', scoreNoun: 'গভীরতা' },
  'feast-ilm': { name: '‘Ilm', description: 'জ্ঞান — সবার সঙ্গে ভাগ করা উপলব্ধি', scoreNoun: 'গভীরতা' },
  'feast-qudrat': { name: 'Qudrat', description: 'সামর্থ্য — কল্যাণের জন্য জেগে ওঠা ক্ষমতা', scoreNoun: 'গভীরতা' },
  'feast-qawl': { name: 'Qawl', description: 'বচন — যত্ন করে বলা কথা', scoreNoun: 'গভীরতা' },
  'feast-masail': { name: 'Masá’il', description: 'প্রশ্নাবলি — তাড়াহুড়ো ছাড়া একসঙ্গে বিস্মিত হওয়া', scoreNoun: 'গভীরতা' },
  'feast-sharaf': { name: 'Sharaf', description: 'সম্মান — সবাইকে যে মর্যাদা আমরা দিই', scoreNoun: 'গভীরতা' },
  'feast-sultan': { name: 'Sulṭán', description: 'সার্বভৌমত্ব — পার্থিবতার ঊর্ধ্বে এক মহিমা', scoreNoun: 'গভীরতা' },
  'feast-mulk': { name: 'Mulk', description: 'রাজ্য — আমাদের হাতে অর্পিত এই পৃথিবী', scoreNoun: 'গভীরতা' },
  'feast-ala': { name: '‘Alá’', description: 'উচ্চতা — উপবাসের শান্ত শিখর', scoreNoun: 'গভীরতা' },
};
