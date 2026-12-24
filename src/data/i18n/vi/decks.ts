/**
 * Feast Cards — Vietnamese deck names, descriptions and score nouns.
 * Feast names (Bahá, Jalál, …) stay untranslated; only their meaning and
 * the score noun are in Vietnamese.
 */
import type { DeckTranslation } from '@/lib/types';

export const viDecks: Record<string, DeckTranslation> = {
  'welcome-circle': {
    name: "Vòng Tròn Chào Đón",
    description: "Câu hỏi nhẹ nhàng cho bạn mới và bạn cũ",
    scoreNoun: "Độ sâu",
  },
  'what-would-you-do': {
    name: "Bạn Sẽ Làm Gì?",
    description: "Những tình huống giả định cho cuộc trò chuyện sôi nổi",
    scoreNoun: "Độ táo bạo",
  },
  'would-you-rather': {
    name: "Bạn Chọn Gì?",
    description: "Hai phương án, một lựa chọn, tranh luận vui bất tận",
    scoreNoun: "Độ khó chọn",
  },
  'hot-seat': {
    name: "Ghế Nóng",
    description: "Những câu hỏi riêng tư khiến không khí nóng lên",
    scoreNoun: "Độ cay",
  },
  'story-harvest': {
    name: "Mùa Gặt Chuyện Kể",
    description: "Chia sẻ kỷ niệm và chuyện đời bạn",
    scoreNoun: "Độ cởi mở",
  },
  'gratitude-garden': {
    name: "Vườn Biết Ơn",
    description: "Gợi ý để nhận ra và chia sẻ phúc lành mỗi ngày",
    scoreNoun: "Độ ấm áp",
  },
  'virtue-charades': {
    name: "Đoán Đức Hạnh",
    description: "Diễn tả đức hạnh để bạn bè đoán thật nhanh",
    scoreNoun: "Độ thử thách",
    howToPlay: "Lật một thẻ, rồi diễn tả đức hạnh ấy không nói lời nào trong 60 giây để mọi người đoán.",
  },
  'draw-that': {
    name: "Vẽ Đi Nào!",
    description: "Phác họa gợi ý để đội của bạn đoán",
    scoreNoun: "Độ khó",
    howToPlay: "Vẽ gợi ý trong 90 giây — không chữ, không số, không nói.",
  },
  'two-truths-one-tale': {
    name: "Hai Thật Một Bịa",
    description: "Tìm ra câu chuyện bịa giữa những chuyện thật",
    scoreNoun: "Độ đánh lừa",
    howToPlay: "Kể ba mẩu chuyện ngắn theo chủ đề trên thẻ; cả nhóm bỏ phiếu chọn chuyện bịa.",
  },
  'sing-or-say': {
    name: "Hát Hoặc Nói",
    description: "Chia sẻ bài hát, lời cầu nguyện và câu thơ nâng đỡ tâm hồn",
    scoreNoun: "Độ can đảm",
    howToPlay: "Làm theo thẻ yêu cầu — hoặc nhã nhặn chuyển cho một người bạn dũng cảm.",
  },
  'kids-corner': {
    name: "Góc Thiếu Nhi",
    description: "Câu hỏi vui dành riêng cho các bạn nhỏ",
    scoreNoun: "Độ ngộ nghĩnh",
  },
  'quote-quest': {
    name: "Truy Tìm Lời Trích",
    description: "Đoán nguồn gốc của những lời thiêng nổi tiếng",
    scoreNoun: "Độ hiếm gặp",
  },
  'dawn-breakers': {
    name: "Những Người Phá Bóng Đêm",
    description: "Đố vui về buổi bình minh oanh liệt của Đạo",
    scoreNoun: "Độ khó",
  },
  'exile-trails': {
    name: "Dấu Chân Lưu Đày",
    description: "Theo bước hành trình của Đức Baha’u’llah qua câu đố",
    scoreNoun: "Độ khó",
  },
  'nineteen-days': {
    name: "Mười Chín Ngày",
    description: "Thử kiến thức của bạn về lịch Badí’",
    scoreNoun: "Độ khó",
  },
  'around-the-world': {
    name: "Vòng Quanh Thế Giới",
    description: "Cùng khám phá cộng đồng Baha’i toàn cầu",
    scoreNoun: "Độ viễn du",
  },
  'huququllah': {
    name: "Huqúqu'lláh",
    description: "Tìm hiểu về Quyền của Thượng Đế qua câu đố",
    scoreNoun: "Độ khó",
  },
  'memory-lane': {
    name: "Miền Ký Ức",
    description: "Sống lại những khoảnh khắc đẹp của đời sống cộng đồng",
    scoreNoun: "Độ hoài niệm",
  },
  'consultation-corner': {
    name: "Góc Tham Vấn",
    description: "Câu hỏi lớn cho cuộc trò chuyện sâu lắng",
    scoreNoun: "Độ sâu",
  },
  'service-sprints': {
    name: "Phụng Sự Tức Thì",
    description: "Những việc phụng sự nhỏ để thử trong tháng này",
    scoreNoun: "Công sức",
    howToPlay: "Rút một thẻ và cam kết thực hiện trước kỳ Lễ tới.",
  },
  'future-visions': {
    name: "Viễn Cảnh Tương Lai",
    description: "Hình dung ngày mai và cùng nhau mơ thành lời",
    scoreNoun: "Độ tưởng tượng",
  },
  'feast-baha': { name: "Bahá", description: "Huy hoàng — bình minh rạng rỡ của năm", scoreNoun: 'Độ sâu' },
  'feast-jalal': { name: "Jalál", description: "Vinh quang — ánh sáng dâng đến tròn đầy", scoreNoun: 'Độ sâu' },
  'feast-jamal': { name: "Jamál", description: "Mỹ lệ — vẻ đẹp ân phúc ta thấy nơi nhau", scoreNoun: 'Độ sâu' },
  'feast-azamat': { name: "'Aẓamat", description: "Hùng vĩ — cõi bao la ôm giữ chúng ta", scoreNoun: 'Độ sâu' },
  'feast-nur': { name: "Núr", description: "Ánh sáng — điều lặng lẽ soi đường", scoreNoun: 'Độ sâu' },
  'feast-rahmat': { name: "Raḥmat", description: "Từ bi — sự dịu dàng trao đi vô điều kiện", scoreNoun: 'Độ sâu' },
  'feast-kalimat': { name: "Kalimát", description: "Ngôn từ — sức mạnh của điều ta nói", scoreNoun: 'Độ sâu' },
  'feast-kamal': { name: "Kamál", description: "Hoàn thiện — sự toàn vẹn ta vươn tới", scoreNoun: 'Độ sâu' },
  'feast-asma': { name: "Asmá'", description: "Danh xưng — muôn cách ta nhận biết Đấng Thiêng liêng", scoreNoun: 'Độ sâu' },
  'feast-izzat': { name: "'Izzat", description: "Uy lực — sức mạnh đi cùng khiêm cung", scoreNoun: 'Độ sâu' },
  'feast-mashiyyat': { name: "Mashíyyat", description: "Ý chí — chủ tâm thúc giục ta hành động", scoreNoun: 'Độ sâu' },
  'feast-ilm': { name: "'Ilm", description: "Tri thức — hiểu biết sẻ chia trong tình thân hữu", scoreNoun: 'Độ sâu' },
  'feast-qudrat': { name: "Qudrat", description: "Quyền năng — khả năng được đánh thức để làm điều thiện", scoreNoun: 'Độ sâu' },
  'feast-qawl': { name: "Qawl", description: "Lời nói — lời trao đi với sự ân cần", scoreNoun: 'Độ sâu' },
  'feast-masail': { name: "Masá'il", description: "Câu hỏi — cùng nhau suy tư, không vội vã", scoreNoun: 'Độ sâu' },
  'feast-sharaf': { name: "Sharaf", description: "Danh dự — phẩm giá ta dành cho mọi người", scoreNoun: 'Độ sâu' },
  'feast-sultan': { name: "Sulṭán", description: "Vương quyền — sự cao cả vượt trên thế tục", scoreNoun: 'Độ sâu' },
  'feast-mulk': { name: "Mulk", description: "Vương quốc — cõi trần được phó thác cho ta", scoreNoun: 'Độ sâu' },
  'feast-ala': { name: "'Alá'", description: "Cao cả — đỉnh cao tĩnh lặng của Mùa Chay", scoreNoun: 'Độ sâu' },
};
