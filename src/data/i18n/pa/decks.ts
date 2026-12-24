/**
 * Lostland — Punjabi (Gurmukhi) deck metadata.
 * Warm, polite ਤੁਸੀਂ register. Feast names stay in Latin letters;
 * Feast is ਦਾਅਵਤ. deckIds are locale-invariant.
 */
import type { DeckTranslation } from '@/lib/types';

export const paDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: "ਸੁਆਗਤ ਮੰਡਲੀ",
    description: "ਨਵੇਂ ਆਏ ਸਾਥੀਆਂ ਅਤੇ ਪੁਰਾਣੇ ਦੋਸਤਾਂ ਲਈ ਸੌਖੇ ਸਵਾਲ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'what-would-you-do': {
    name: "ਤੁਸੀਂ ਕੀ ਕਰੋਗੇ?",
    description: "ਗੱਲਬਾਤ ਭਖਾਉਣ ਵਾਲੀਆਂ ਖ਼ਿਆਲੀ ਦੁਚਿੱਤੀਆਂ",
    scoreNoun: "ਦਲੇਰੀ",
  },
  'would-you-rather': {
    name: "ਕਿਹੜਾ ਚੁਣੋਗੇ?",
    description: "ਦੋ ਰਾਹ, ਇੱਕ ਚੋਣ, ਮੁੱਕਦੀ ਨਾ ਦੋਸਤਾਨਾ ਬਹਿਸ",
    scoreNoun: "ਔਖਿਆਈ",
  },
  'hot-seat': {
    name: "ਤੱਤੀ ਕੁਰਸੀ",
    description: "ਨਿੱਜੀ ਸਵਾਲ ਜੋ ਮਾਹੌਲ ਗਰਮਾ ਦੇਣ",
    scoreNoun: "ਤਿੱਖਾਪਣ",
  },
  'story-harvest': {
    name: "ਕਹਾਣੀਆਂ ਦੀ ਫ਼ਸਲ",
    description: "ਆਪਣੀ ਜ਼ਿੰਦਗੀ ਦੀਆਂ ਯਾਦਾਂ ਅਤੇ ਕਿੱਸੇ ਸਾਂਝੇ ਕਰੋ",
    scoreNoun: "ਖੁੱਲ੍ਹਾਪਣ",
  },
  'gratitude-garden': {
    name: "ਸ਼ੁਕਰਾਨੇ ਦਾ ਬਗ਼ੀਚਾ",
    description: "ਰੋਜ਼ ਦੀਆਂ ਨਿਆਮਤਾਂ ਪਛਾਣਨ ਅਤੇ ਸਾਂਝੀਆਂ ਕਰਨ ਲਈ ਸਵਾਲ",
    scoreNoun: "ਨਿੱਘ",
  },
  'virtue-charades': {
    name: "ਗੁਣਾਂ ਦਾ ਸਾਂਗ",
    description: "ਤੁਸੀਂ ਗੁਣ ਦਾ ਸਾਂਗ ਕਰੋ, ਦੋਸਤ ਝਟਪਟ ਬੁੱਝਣ",
    scoreNoun: "ਚੁਣੌਤੀ",
    howToPlay: "ਕਾਰਡ ਪਲਟੋ, ਫਿਰ 60 ਸਕਿੰਟ ਬਿਨਾਂ ਬੋਲੇ ਉਸ ਗੁਣ ਦਾ ਸਾਂਗ ਕਰੋ ਤੇ ਬਾਕੀ ਸਾਰੇ ਬੁੱਝਣ।",
  },
  'draw-that': {
    name: "ਇਹ ਬਣਾਓ!",
    description: "ਤੁਸੀਂ ਇਸ਼ਾਰੇ ਦੀ ਤਸਵੀਰ ਬਣਾਓ, ਟੀਮ ਬੁੱਝੇ",
    scoreNoun: "ਮੁਸ਼ਕਲ",
    howToPlay: "90 ਸਕਿੰਟਾਂ ਵਿੱਚ ਤਸਵੀਰ ਬਣਾਓ — ਨਾ ਅੱਖਰ, ਨਾ ਅੰਕ, ਨਾ ਬੋਲਣਾ।",
  },
  'two-truths-one-tale': {
    name: "ਦੋ ਸੱਚ, ਇੱਕ ਗੱਪ",
    description: "ਸੱਚੀਆਂ ਕਹਾਣੀਆਂ ਵਿੱਚੋਂ ਘੜੀ ਹੋਈ ਲੱਭੋ",
    scoreNoun: "ਚਲਾਕੀ",
    howToPlay: "ਕਾਰਡ ਦੇ ਵਿਸ਼ੇ ’ਤੇ ਤਿੰਨ ਛੋਟੀਆਂ ਕਹਾਣੀਆਂ ਸੁਣਾਓ; ਸਾਰੇ ਵੋਟ ਪਾ ਕੇ ਘੜੀ ਹੋਈ ਕਹਾਣੀ ਚੁਣਨ।",
  },
  'sing-or-say': {
    name: "ਗਾਓ ਜਾਂ ਸੁਣਾਓ",
    description: "ਗੀਤ, ਪ੍ਰਾਰਥਨਾਵਾਂ ਅਤੇ ਮਨ ਨੂੰ ਚੁੱਕਣ ਵਾਲੀਆਂ ਸਤਰਾਂ ਸਾਂਝੀਆਂ ਕਰੋ",
    scoreNoun: "ਹਿੰਮਤ",
    howToPlay: "ਕਾਰਡ ਜੋ ਕਹੇ ਉਹ ਕਰੋ — ਜਾਂ ਨਿਮਰਤਾ ਨਾਲ ਕਿਸੇ ਦਲੇਰ ਦੋਸਤ ਨੂੰ ਫੜਾ ਦਿਓ।",
  },
  'kids-corner': {
    name: "ਬੱਚਿਆਂ ਦਾ ਕੋਨਾ",
    description: "ਨਿੱਕੇ ਦੋਸਤਾਂ ਲਈ ਖ਼ਾਸ ਹਾਸੇ-ਖੇਡ ਵਾਲੇ ਸਵਾਲ",
    scoreNoun: "ਸ਼ਰਾਰਤ",
  },
  'quote-quest': {
    name: "ਕਥਨ ਦੀ ਖੋਜ",
    description: "ਮਸ਼ਹੂਰ ਪਵਿੱਤਰ ਸ਼ਬਦਾਂ ਦਾ ਸਰੋਤ ਬੁੱਝੋ",
    scoreNoun: "ਅਣਜਾਣਤਾ",
  },
  'dawn-breakers': {
    name: "ਡਾਅਨ-ਬ੍ਰੇਕਰਜ਼",
    description: "ਧਰਮ ਦੀ ਸੂਰਮਗਤੀ ਭਰੀ ਸਵੇਰ ਬਾਰੇ ਸਵਾਲ",
    scoreNoun: "ਔਖਿਆਈ",
  },
  'exile-trails': {
    name: "ਜਲਾਵਤਨੀ ਦੇ ਰਾਹ",
    description: "ਸਵਾਲਾਂ ਰਾਹੀਂ ਬਹਾਉੱਲਾਹ ਦੇ ਸਫ਼ਰਾਂ ਦਾ ਪਿੱਛਾ ਕਰੋ",
    scoreNoun: "ਔਖਿਆਈ",
  },
  'nineteen-days': {
    name: "ਉੱਨੀ ਦਿਨ",
    description: "ਬਦੀ' ਕੈਲੰਡਰ ਬਾਰੇ ਆਪਣਾ ਗਿਆਨ ਪਰਖੋ",
    scoreNoun: "ਔਖਿਆਈ",
  },
  'around-the-world': {
    name: "ਦੁਨੀਆ ਦੀ ਸੈਰ",
    description: "ਸੰਸਾਰ ਭਰ ਦੇ ਬਹਾਈ ਭਾਈਚਾਰੇ ਨੂੰ ਇਕੱਠੇ ਜਾਣੋ",
    scoreNoun: "ਘੁਮੱਕੜੀ",
  },
  'huququllah': {
    name: "Huqúqu'lláh",
    description: "ਸਵਾਲਾਂ ਰਾਹੀਂ ਰੱਬ ਦੇ ਹੱਕ ਬਾਰੇ ਜਾਣੋ",
    scoreNoun: "ਔਖਿਆਈ",
  },
  'memory-lane': {
    name: "ਯਾਦਾਂ ਦੀ ਗਲੀ",
    description: "ਸਾਡੇ ਭਾਈਚਾਰੇ ਦੇ ਸੋਹਣੇ ਪਲ ਮੁੜ ਜੀਓ",
    scoreNoun: "ਉਦਰੇਵਾਂ",
  },
  'consultation-corner': {
    name: "ਸਲਾਹ-ਮਸ਼ਵਰੇ ਦਾ ਕੋਨਾ",
    description: "ਸੋਚ-ਭਰੀ ਸਾਂਝੀ ਗੱਲਬਾਤ ਲਈ ਵੱਡੇ ਸਵਾਲ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'service-sprints': {
    name: "ਸੇਵਾ ਦੀਆਂ ਦੌੜਾਂ",
    description: "ਇਸ ਮਹੀਨੇ ਅਜ਼ਮਾਉਣ ਲਈ ਸੇਵਾ ਦੇ ਛੋਟੇ-ਛੋਟੇ ਕੰਮ",
    scoreNoun: "ਮਿਹਨਤ",
    howToPlay: "ਇੱਕ ਕਾਰਡ ਕੱਢੋ ਅਤੇ ਅਗਲੀ ਦਾਅਵਤ ਤੋਂ ਪਹਿਲਾਂ ਉਹ ਕੰਮ ਕਰਨ ਦਾ ਵਾਅਦਾ ਕਰੋ।",
  },
  'future-visions': {
    name: "ਭਵਿੱਖ ਦੇ ਸੁਪਨੇ",
    description: "ਆਉਣ ਵਾਲੇ ਕੱਲ੍ਹ ਦੀ ਕਲਪਨਾ ਕਰੋ ਅਤੇ ਰਲ ਕੇ ਸੁਪਨੇ ਵੇਖੋ",
    scoreNoun: "ਕਲਪਨਾ",
  },
  'feast-baha': {
    name: "Bahá",
    description: "ਸ਼ੋਭਾ — ਸਾਲ ਦੀ ਜਗਮਗਾਉਂਦੀ ਸਵੇਰ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-jalal': {
    name: "Jalál",
    description: "ਮਹਿਮਾ — ਭਰਪੂਰ ਹੁੰਦਾ ਚਾਨਣ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-jamal': {
    name: "Jamál",
    description: "ਸੁੰਦਰਤਾ — ਇੱਕ-ਦੂਜੇ ਵਿੱਚ ਦਿਸਦੀ ਸੁਹਜ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-azamat': {
    name: "'Aẓamat",
    description: "ਵਿਸ਼ਾਲਤਾ — ਸਾਨੂੰ ਆਪਣੀ ਗੋਦ ਵਿੱਚ ਲੈਣ ਵਾਲਾ ਅਸੀਮ ਪਸਾਰਾ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-nur': {
    name: "Núr",
    description: "ਨੂਰ — ਚੁੱਪ-ਚਾਪ ਰਾਹ ਰੁਸ਼ਨਾਉਣ ਵਾਲਾ ਚਾਨਣ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-rahmat': {
    name: "Raḥmat",
    description: "ਰਹਿਮਤ — ਖੁੱਲ੍ਹੇ ਦਿਲ ਨਾਲ ਵੰਡੀ ਨਰਮੀ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-kalimat': {
    name: "Kalimát",
    description: "ਸ਼ਬਦ — ਸਾਡੇ ਬੋਲਾਂ ਦੀ ਤਾਕਤ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-kamal': {
    name: "Kamál",
    description: "ਸੰਪੂਰਨਤਾ — ਜਿਸ ਪੂਰਨਤਾ ਵੱਲ ਅਸੀਂ ਵਧਦੇ ਹਾਂ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-asma': {
    name: "Asmá'",
    description: "ਨਾਮ — ਰੱਬ ਨੂੰ ਜਾਣਨ ਦੇ ਅਨੇਕ ਰਾਹ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-izzat': {
    name: "'Izzat",
    description: "ਬਲ — ਨਿਮਰਤਾ ਨਾਲ ਸਾਂਭੀ ਸ਼ਕਤੀ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-mashiyyat': {
    name: "Mashíyyat",
    description: "ਰਜ਼ਾ — ਸਾਨੂੰ ਕਰਮ ਵੱਲ ਤੋਰਦਾ ਇਰਾਦਾ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-ilm': {
    name: "'Ilm",
    description: "ਗਿਆਨ — ਸੰਗਤ ਵਿੱਚ ਸਾਂਝੀ ਹੁੰਦੀ ਸਮਝ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-qudrat': {
    name: "Qudrat",
    description: "ਸ਼ਕਤੀ — ਭਲਾਈ ਲਈ ਜਾਗੀ ਸਮਰੱਥਾ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-qawl': {
    name: "Qawl",
    description: "ਬਾਣੀ-ਬੋਲ — ਸੋਚ-ਸਮਝ ਕੇ ਕਹੇ ਬੋਲ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-masail': {
    name: "Masá'il",
    description: "ਸਵਾਲ — ਬਿਨਾਂ ਕਾਹਲੀ ਦੇ ਇਕੱਠਿਆਂ ਸੋਚਣਾ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-sharaf': {
    name: "Sharaf",
    description: "ਆਦਰ — ਹਰ ਕਿਸੇ ਨੂੰ ਦਿੱਤਾ ਜਾਂਦਾ ਮਾਣ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-sultan': {
    name: "Sulṭán",
    description: "ਬਾਦਸ਼ਾਹੀ — ਦੁਨਿਆਵੀ ਤੋਂ ਪਰੇ ਦੀ ਵਡਿਆਈ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-mulk': {
    name: "Mulk",
    description: "ਰਾਜ — ਸਾਨੂੰ ਸੌਂਪਿਆ ਧਰਤੀ ਦਾ ਸੰਸਾਰ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
  'feast-ala': {
    name: "'Alá'",
    description: "ਉੱਚਤਾ — ਵਰਤ ਦੀਆਂ ਸ਼ਾਂਤ ਉਚਾਈਆਂ",
    scoreNoun: "ਡੂੰਘਾਈ",
  },
};
