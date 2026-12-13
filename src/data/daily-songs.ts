/**
 * Daily — sung versions of the texts.
 *
 * Maps a text to recordings in which that passage is sung, one link per
 * music service. A card whose text is listed here shows a small music
 * button that opens a floating list: each recording's artist and song
 * name, with a link to every service that carries it (SoundCloud, then
 * Spotify, then YouTube). Nothing is embedded. Cards without an entry
 * show no button.
 *
 * THE KEY is the first 80 characters of the text exactly as it appears in
 * public/data/daily/*.json (its paragraphs joined by single spaces) — many
 * texts share a source name or an opening line ("O Son of Man!"), but
 * these 80 characters are unique across all 732. `songKey` builds it.
 *
 * Only recordings that sing the same words respectfully. Never guess a
 * link: every one is checked to resolve before it is added.
 */
import type { SongGenre } from './song-genres';

export const PLAYERS = ['soundcloud', 'spotify', 'youtube'] as const;
export type Player = (typeof PLAYERS)[number];
/** Brand names — never translated. */
export const PLAYER_NAMES: Record<Player, string> = {
  youtube: 'YouTube',
  spotify: 'Spotify',
  soundcloud: 'SoundCloud',
};

/** One recording of a text, with a link on each service that carries it. */
export interface Recording {
  artist: string;
  title: string;
  /** The genre Apple Music files the recording under (see SONG_GENRES),
   *  when Apple carries it; shown in the Listen card. */
  genre?: SongGenre;
  /** The Apple Music page the genre was read from (13 Dec 2026). */
  genreFrom?: string;
  youtube?: string;
  spotify?: string;
  soundcloud?: string;
}

/* YouTube recordings with over 1,000 views (counted 9 Dec 2026), plus the
   same text's SoundCloud / Spotify recordings where found. Recordings
   that look machine-generated are left out. */
export const DAILY_SONGS: Record<string, Recording[]> = {
  // The Hidden Words, Arabic no. 1 · 3,389 YouTube views
  'O Son of Spirit! My first counsel is this: Possess a pure, kindly and radiant he': [
    { artist: 'Cynthia Norris', title: 'My First Counsel', soundcloud: 'https://soundcloud.com/bahai-blog/my-first-counsel-cynthia-norris', youtube: 'https://www.youtube.com/watch?v=Zs6RCQR_ImU' },
  ],
  // The Hidden Words, Arabic no. 10 · 3,234 YouTube views
  'O Son of Utterance! Thou art My stronghold; enter therein that thou mayest abide': [
    { artist: 'Aashi & Ramin', title: 'O Son of Utterance!', soundcloud: 'https://soundcloud.com/bahai-blog/o-son-of-utterance-aashi-ramin', youtube: 'https://www.youtube.com/watch?v=IW1VfocuPww' },
  ],
  // The Hidden Words, Arabic no. 11 · 179,580 YouTube views
  'O Son of Being! Thou art My lamp and My light is in thee. Get thou from it thy r': [
    { artist: 'Oisin & Bahiyyih Devine', title: 'My Light Is in Thee', soundcloud: 'https://soundcloud.com/bahai-blog/my-light-is-in-thee-oisin-bahiyyih-devine', youtube: 'https://www.youtube.com/watch?v=-sUnMMFOZE4', genre: 'world', genreFrom: 'https://music.apple.com/us/album/my-light-is-in-thee/1590488201?i=1590488324&uo=4' },
  ],
  // The Hidden Words, Arabic no. 12 · 212,124 YouTube views
  'O Son of Being! With the hands of power I made thee and with the fingers of stre': [
    { artist: 'Bakang Nakedi', title: 'O Son of Being', soundcloud: 'https://soundcloud.com/bahai-blog/o-son-of-being-bakang-nakedi', youtube: 'https://www.youtube.com/watch?v=hxKsMp7g5d4', genre: 'world', genreFrom: 'https://music.apple.com/us/album/o-son-of-being/1609069426?i=1609069445&uo=4' },
  ],
  // The Hidden Words, Arabic no. 14 · 5,853 YouTube views
  'O Son of Man! Thou art My dominion and My dominion perisheth not; wherefore fear': [
    { artist: 'Shameem Taheri-Lee', title: 'Thou Art My dominion', soundcloud: 'https://soundcloud.com/bahai-blog/thou-art-my-dominion-shameem-taheri-lee', youtube: 'https://www.youtube.com/watch?v=GGrS-wuEvrs', genre: 'inspirational', genreFrom: 'https://music.apple.com/us/album/thou-art-my-dominion/1885928792?i=1885928804&uo=4' },
  ],
  // The Hidden Words, Arabic no. 16 · 5,529 YouTube views
  'O Son of Light! Forget all save Me and commune with My spirit. This is of the es': [
    { artist: 'Carl Brehmer', title: 'O Son Of Light', soundcloud: 'https://soundcloud.com/bahai-blog/o-son-of-light-carl-brehmer', youtube: 'https://www.youtube.com/watch?v=BPrU8m43h24', genre: 'world', genreFrom: 'https://music.apple.com/us/album/o-son-of-light/1617215089?i=1617215098&uo=4' },
  ],
  // The Hidden Words, Arabic no. 17 · 7,002 YouTube views
  'O Son of Man! Be thou content with Me and seek no other helper. For none but Me ': [
    { artist: 'Earl Henrikson', title: 'Be Thou Content', soundcloud: 'https://soundcloud.com/bahai-blog/o-son-of-man-earl-henrikson', youtube: 'https://www.youtube.com/watch?v=rV0ygILGyCM', genre: 'world', genreFrom: 'https://music.apple.com/us/album/be-thou-content/1589646702?i=1589646817&uo=4' },
  ],
  // The Hidden Words, Arabic no. 19 · 6,127 YouTube views
  'O Son of the Wondrous Vision! I have breathed within thee a breath of My own Spi': [
    { artist: 'Delia, Hero & Charli', title: 'O Son of the Wondrous Vision!', soundcloud: 'https://soundcloud.com/bahai-blog/o-son-of-the-wondrous-vision-delia-hero-charli', youtube: 'https://www.youtube.com/watch?v=uWpo8Q22FUU', genre: 'folk', genreFrom: 'https://music.apple.com/us/album/o-son-of-the-wondrous-vision/1767123762?i=1767124077&uo=4' },
  ],
  // The Hidden Words, Arabic no. 22 · 18,683 YouTube views
  'O Son of Spirit! Noble have I created thee, yet thou hast abased thyself. Rise t': [
    { artist: 'Benjamin, Aaron, Camila & Shay', title: 'Noble Have I Created Thee', youtube: 'https://www.youtube.com/watch?v=Rli3rcKuB1U' },
  ],
  // The Hidden Words, Arabic no. 3 · 2,412 YouTube views
  'O Son of Man! Veiled in My immemorial being and in the ancient eternity of My es': [
    { artist: 'Raju Karia', title: 'Veiled in My Immemorial Being', soundcloud: 'https://soundcloud.com/bahai-blog/veiled-in-my-immemorial-being-raju-karia', youtube: 'https://www.youtube.com/watch?v=pLMSBg2meW0' },
  ],
  // The Hidden Words, Arabic no. 31 · 29,158 YouTube views · match less certain
  'O Son of Being! Bring thyself to account each day ere thou art summoned to a rec': [
    { artist: 'Luke Slott', title: 'Reckoning', youtube: 'https://www.youtube.com/watch?v=XKo1wvkVGZc', genre: 'singer-songwriter', genreFrom: 'https://music.apple.com/us/album/reckoning/1216655227?i=1216655312&uo=4' },
  ],
  // The Hidden Words, Arabic no. 32 · 2,165 YouTube views
  'O Son of the Supreme! I have made death a messenger of joy to thee. Wherefore do': [
    { artist: 'Carsten Oostema', title: 'O Son of the Supreme', soundcloud: 'https://soundcloud.com/bahai-blog/o-son-of-the-supreme-carsten-oostema', youtube: 'https://www.youtube.com/watch?v=g2IgWLCoQMA' },
  ],
  // The Hidden Words, Arabic no. 34 · 6,841 YouTube views
  'O Son of Spirit! The spirit of holiness beareth unto thee the joyful tidings of ': [
    { artist: 'Lauren Hermann', title: 'Spirit of Holiness', soundcloud: 'https://soundcloud.com/bahai-blog/spirit-of-holiness-lauren-hermann', youtube: 'https://www.youtube.com/watch?v=Cg15mrLF6jY', genre: 'religious', genreFrom: 'https://music.apple.com/us/album/spirit-of-holiness/1518183520?i=1518183793&uo=4' },
  ],
  // The Hidden Words, Arabic no. 36 · 1,855 YouTube views
  'O Son of Man! Rejoice in the gladness of thine heart, that thou mayest be worthy': [
    { artist: 'Goleta Burriston', title: 'Rejoice in the gladness of thine heart', youtube: 'https://www.youtube.com/watch?v=p9GunLzqbyQ' },
  ],
  // The Hidden Words, Arabic no. 39 · 3,245 YouTube views
  'O Son of Man! Neglect not My commandments if thou lovest My beauty, and forget n': [
    { artist: 'Elika Mahony', title: 'Neglect Not My Commandments', youtube: 'https://www.youtube.com/watch?v=0L6JWOlUV5E', genre: 'new-age', genreFrom: 'https://music.apple.com/us/album/neglect-not-my-commandments/275059711?i=275059795&uo=4' },
  ],
  // The Hidden Words, Arabic no. 4 · 9,164 YouTube views
  'O Son of Man! I loved thy creation, hence I created thee. Wherefore, do thou lov': [
    { artist: 'Victoria Jane Leith', title: 'I Loved Thy Creation', soundcloud: 'https://soundcloud.com/bahai-blog/i-loved-thy-creation-victoria-jane-leith', youtube: 'https://www.youtube.com/watch?v=o3Ez-sdGSi0', genre: 'world', genreFrom: 'https://music.apple.com/us/album/i-loved-thy-creation/1609049167?i=1609049185&uo=4' },
  ],
  // The Hidden Words, Arabic no. 41 · 3,110 YouTube views
  'O Son of Man! Magnify My cause that I may reveal unto thee the mysteries of My g': [
    { artist: 'Vassella, Sue & Nasreen', title: 'Magnify My Cause', soundcloud: 'https://soundcloud.com/bahai-blog/magnify-my-cause-vassella-sue-nasreen', youtube: 'https://www.youtube.com/watch?v=TZkQHmiEHKk' },
  ],
  // The Hidden Words, Arabic no. 42 · 20,937 YouTube views
  'O Son of Man! Humble thyself before Me, that I may graciously visit thee. Arise ': [
    { artist: 'Grant Hindin-Miller', title: 'Humble Thyself', soundcloud: 'https://soundcloud.com/bahai-blog/humble-thyself-grant-hindin-miller', youtube: 'https://www.youtube.com/watch?v=kkYNUIHXV_Y', genre: 'world', genreFrom: 'https://music.apple.com/us/album/humble-thyself/1589075992?i=1589076069&uo=4' },
  ],
  // The Hidden Words, Arabic no. 43 · 2,842 YouTube views
  'O Son of Being! Make mention of Me on My earth, that in My heaven I may remember': [
    { artist: 'Goleta, Kingsley, Sonya, Mesbah & Danika', title: 'Make Mention of Me/Love Me that I May Love Thee', soundcloud: 'https://soundcloud.com/bahai-blog/make-mention-of-melove-me-that-i-may-love-thee', youtube: 'https://www.youtube.com/watch?v=tn37TUmglXg' },
  ],
  // The Hidden Words, Arabic no. 48 · 12,708 YouTube views
  'O Son of Man! For everything there is a sign. The sign of love is fortitude unde': [
    { artist: 'Unite The Hearts', title: 'The Sign of Love', youtube: 'https://www.youtube.com/watch?v=91zYNaPYQ58', genre: 'rnb-soul', genreFrom: 'https://music.apple.com/us/album/the-sign-of-love-bah%C3%A1%C3%AD-hidden-word/1816414884?i=1816414885&uo=4' },
  ],
  // The Hidden Words, Arabic no. 5 · 4,083 YouTube views
  'O Son of Being! Love Me, that I may love thee. If thou lovest Me not, My love ca': [
    { artist: 'Goleta, Kingsley, Sonya, Mesbah & Danika', title: 'Make Mention of Me/Love Me that I May Love Thee', soundcloud: 'https://soundcloud.com/bahai-blog/make-mention-of-melove-me-that-i-may-love-thee' },
    { artist: 'Zarreen Moghbelpour', title: 'If Thou Lovest Me Not', youtube: 'https://www.youtube.com/watch?v=Fel1hbP5BZw' },
  ],
  // The Hidden Words, Arabic no. 59 · 16,751 YouTube views · match less certain
  'O Son of Being! Thy heart is My home; sanctify it for My descent. Thy spirit is ': [
    { artist: 'Oisin Devine', title: 'Thy Heart is My Home (Tu corazón es Mi morada)', youtube: 'https://www.youtube.com/watch?v=W_BflddqUN4', genre: 'world', genreFrom: 'https://music.apple.com/us/album/tu-coraz%C3%B3n-es-mi-morada/1589646702?i=1589646720&uo=4' },
  ],
  // The Hidden Words, Arabic no. 7 · 6,726 YouTube views
  'O Son of Man! If thou lovest Me, turn away from thyself; and if thou seekest My ': [
    { artist: 'Matt McGrath', title: 'If Thou Lovest Me', soundcloud: 'https://soundcloud.com/bahai-blog/if-thou-lovest-me-matt-mcgrath', youtube: 'https://www.youtube.com/watch?v=8TPhLrPBreo', genre: 'world', genreFrom: 'https://music.apple.com/us/album/if-thou-lovest-me/1590488499?i=1590488557&uo=4' },
  ],
  // The Hidden Words, Arabic no. 9 · 10,788 YouTube views
  'O Son of Being! My love is My stronghold; he that entereth therein is safe and s': [
    { artist: 'Jordan Raj', title: 'Love Is My Stronghold', soundcloud: 'https://soundcloud.com/bahai-blog/love-is-my-stronghold-jordan-raj', youtube: 'https://www.youtube.com/watch?v=opbv7BX1Z8Q', genre: 'world', genreFrom: 'https://music.apple.com/us/album/love-is-my-stronghold/1589476009?i=1589476016&uo=4' },
  ],
  // The Hidden Words, Persian no. 10 · 2,842 YouTube views
  'O Son of Desire! Give ear unto this: Never shall mortal eye recognize the everla': [
    { artist: 'Kimia, Sarah & Rafie', title: 'O Son of Desire', soundcloud: 'https://soundcloud.com/bahai-blog/o-son-of-desire', youtube: 'https://www.youtube.com/watch?v=BvcByTflTVA' },
  ],
  // The Hidden Words, Persian no. 12 · 15,886 YouTube views
  'O Man of Two Visions! Close one eye and open the other. Close one to the world a': [
    { artist: 'Benjamin, Sina & Saba', title: 'Man of Two Visions', soundcloud: 'https://soundcloud.com/bahai-blog/man-of-two-visions-benjamin-sina-saba', youtube: 'https://www.youtube.com/watch?v=fHG-tnyMYKc', genre: 'world', genreFrom: 'https://music.apple.com/us/album/man-of-two-visions/1617215089?i=1617215316&uo=4' },
  ],
  // The Hidden Words, Persian no. 26 · 1,666 YouTube views
  'O My Friend in Word! Ponder awhile. Hast thou ever heard that friend and foe sho': [
    { artist: 'Dariush Rashidi', title: 'O My Friend in Word', youtube: 'https://www.youtube.com/watch?v=bw6QZqbPWag', genre: 'alternative', genreFrom: 'https://music.apple.com/us/album/o-my-friend-in-word/1652226632?i=1652226635&uo=4' },
  ],
  // The Hidden Words, Persian no. 3 · 9,786 YouTube views
  'O Friend! In the garden of thy heart plant naught but the rose of love, and from': [
    { artist: 'Beeta Vahdat', title: 'Rose of Love', soundcloud: 'https://soundcloud.com/bahai-blog/rose-of-love-beeta-vahdat', youtube: 'https://www.youtube.com/watch?v=tLKrqHF51K0', genre: 'world', genreFrom: 'https://music.apple.com/us/album/rose-of-love/1589646702?i=1589646712&uo=4' },
  ],
  // The Hidden Words, Persian no. 32 · 2,596 YouTube views
  'O Befriended Stranger! The candle of thine heart is lighted by the hand of My po': [
    { artist: 'Nabil & Felix', title: 'O Befriended Stranger', soundcloud: 'https://soundcloud.com/bahai-blog/o-befriended-stranger-nabil-felix', youtube: 'https://www.youtube.com/watch?v=bwF4k1CUtCg' },
  ],
  // The Hidden Words, Persian no. 4 · 2,934 YouTube views
  'O Son of Justice! Whither can a lover go but to the land of his beloved? and wha': [
    { artist: 'Delia Olam', title: 'Whither Can a Lover Go?', soundcloud: 'https://soundcloud.com/bahai-blog/whither-can-a-lover-go-delia-olam', youtube: 'https://www.youtube.com/watch?v=o0MDZCydQuc' },
  ],
  // The Hidden Words, Persian no. 40 · 1,678 YouTube views
  'O My Servant! Free thyself from the fetters of this world, and loose thy soul fr': [
    { artist: 'Goleta Burriston', title: 'Free Thyself', youtube: 'https://www.youtube.com/watch?v=tZZm7OTbkKc' },
  ],
  // The Hidden Words, Persian no. 7 · 4,474 YouTube views
  'O Son of Love! Thou art but one step away from the glorious heights above and fr': [
    { artist: 'Alia Golestani', title: 'O Son of Love', soundcloud: 'https://soundcloud.com/bahai-blog/o-son-of-love-alia', youtube: 'https://www.youtube.com/watch?v=cyFnGp-fSEM' },
  ],
  // The Hidden Words, Persian no. 73 · 4,215 YouTube views
  'O My Friend! Thou art the daystar of the heavens of My holiness, let not the def': [
    { artist: 'Aashi & Ramin', title: 'O My Friend', soundcloud: 'https://soundcloud.com/bahai-blog/o-my-friend-aashi-ramin', youtube: 'https://www.youtube.com/watch?v=xW8W_4rf4wA' },
  ],
  // Bahá’í Prayers · 288,689 YouTube views
  'O God, my God, my Beloved, my heart’s Desire.': [
    { artist: 'Elika Mahony', title: 'My Beloved', youtube: 'https://www.youtube.com/watch?v=GoQAcap6JwI', genre: 'inspirational', genreFrom: 'https://music.apple.com/us/album/my-beloved-feat-ali-youssefi-auntieclare-rezin-tracy/1462180839?i=1462180841&uo=4' },
  ],
  // Bahá’í Prayers · 10,213 YouTube views
  'He is God! O God, my God! Bestow upon me a pure heart, like unto a pearl.': [
    { artist: 'Tim Urbonya', title: 'Pure Heart - He is God!', youtube: 'https://www.youtube.com/watch?v=OROmdhKkV8I' },
  ],
  // Bahá’í Prayers · 22,319 YouTube views
  'O God, guide me, protect me, make of me a shining lamp and a brilliant star. Tho': [
    { artist: 'Klare Kuolga', title: 'O God Guide Me', soundcloud: 'https://soundcloud.com/bahai-blog/o-god-guide-me-klare-kuolga', youtube: 'https://www.youtube.com/watch?v=LOHGo3VP__E', genre: 'religious', genreFrom: 'https://music.apple.com/us/album/o-god-guide-me/1518183520?i=1518183803&uo=4' },
  ],
  // Bahá’í Prayers · 8,579 YouTube views
  'Is there any Remover of difficulties save God? Say: Praised be God! He is God! A': [
    { artist: 'Brianna Butler', title: 'Remover of Difficulties', soundcloud: 'https://soundcloud.com/bahai-blog/remover-of-difficulties-brianna-butler', youtube: 'https://www.youtube.com/watch?v=Q52Tk0hKlOw', genre: 'world', genreFrom: 'https://music.apple.com/us/album/remover-of-difficulties/1609087383?i=1609087575&uo=4' },
  ],
  // Bahá’í Prayers · 188,131 YouTube views
  'Say: God sufficeth all things above all things, and nothing in the heavens or in': [
    { artist: 'Tom Francis', title: 'Say God Sufficeth', soundcloud: 'https://soundcloud.com/bahai-blog/god-sufficeth-tom-francis', youtube: 'https://www.youtube.com/watch?v=PEB0aNOi2PU' },
  ],
  // Bahá’í Prayers · 7,982 YouTube views
  'O Lord! Thou art the Remover of every anguish and the Dispeller of every afflict': [
    { artist: 'Gloria Akhterjahan', title: 'Remover Of Every Anguish', soundcloud: 'https://soundcloud.com/bahai-blog/remover-of-every-anguish-gloria-akhterjahan', youtube: 'https://www.youtube.com/watch?v=knzZQvlR2E0', genre: 'world', genreFrom: 'https://music.apple.com/us/album/remover-of-every-anguish/1609049167?i=1609049191&uo=4' },
  ],
  // Bahá’í Prayers · 3,872 YouTube views
  'Thy name is my healing, O my God, and remembrance of Thee is my remedy. Nearness': [
    { artist: 'Cynthia Norris', title: 'Thy Name Is My Healing', soundcloud: 'https://soundcloud.com/bahai-blog/thy-name-is-my-healing-cynthia-norris', youtube: 'https://www.youtube.com/watch?v=YlAmVkg9qB0' },
  ],
  // Bahá’í Prayers · 23,387 YouTube views
  'O God, my God! Aid Thou Thy trusted servants to have loving and tender hearts. H': [
    { artist: 'Rebecca Johnston-Gavin', title: 'Aid Thou Thy Trusted Servants', youtube: 'https://www.youtube.com/watch?v=bNS3LYfuoU0' },
  ],
  // Bahá’í Prayers · 53,646 YouTube views
  'O Lord! I am a child; enable me to grow beneath the shadow of Thy loving-kindnes': [
    { artist: 'Julie Iraninejad', title: 'Tender Plant', youtube: 'https://www.youtube.com/watch?v=U4uXfJ6atEk', genre: 'childrens', genreFrom: 'https://music.apple.com/us/album/tender-plant/312454924?i=312455145&uo=4' },
  ],
  // Bahá’í Prayers · 8,396 YouTube views
  'O God! Educate these children. These children are the plants of Thine orchard, t': [
    { artist: 'Erik Peterson', title: 'Educate These Children', soundcloud: 'https://soundcloud.com/bahai-blog/educate-these-children-erik', youtube: 'https://www.youtube.com/watch?v=PGkz3m5HgOA' },
  ],
  // Bahá’í Prayers · 2,633 YouTube views
  'O my God! O my God! Unite the hearts of Thy servants, and reveal to them Thy gre': [
    { artist: 'Nik', title: 'Unite the Hearts', soundcloud: 'https://soundcloud.com/bahai-blog/unite-the-hearts-nik', youtube: 'https://www.youtube.com/watch?v=tfwMszyyc5A' },
  ],
  // Bahá’í Prayers · 3,066 YouTube views
  'I have risen this morning by Thy grace, O my God, and left my home trusting whol': [
    { artist: 'bahá\'í song project', title: 'Morning Prayer', youtube: 'https://www.youtube.com/watch?v=TraNZgVIFxA' },
  ],
  // Bahá’í Prayers · 8,306 YouTube views
  'O Lord! Make this youth radiant, and confer Thy bounty upon this poor creature. ': [
    { artist: 'bahá\'í song project', title: 'Youth Prayer', youtube: 'https://www.youtube.com/watch?v=Qu1SNFmK66s' },
  ],
  // Bahá’í Prayers · 1,510 YouTube views
  'O Lord! In this Most Great Dispensation Thou dost accept the intercession of chi': [
    { artist: 'bahá\'í song project', title: 'This Most Great Dispensation', youtube: 'https://www.youtube.com/watch?v=1JC-MkAXJiM' },
  ],
  // Bahá’í Prayers · 15,992 YouTube views
  'I beg Thee to forgive me, O my Lord, for every mention but the mention of Thee, ': [
    { artist: 'Ali Youssefi', title: 'Prayer for Forgiveness', youtube: 'https://www.youtube.com/watch?v=12UqPIgb2os' },
  ],
  // Bahá’í Prayers · 2,153 YouTube views
  'O Lord! Unto Thee I repair for refuge, and toward all Thy signs I set my heart. ': [
    { artist: 'bahá\'í song project', title: 'Unto Thee I Repair For Refuge', youtube: 'https://www.youtube.com/watch?v=nNdLFfnp-VM' },
  ],
  // Bahá’í Prayers · 2,032 YouTube views
  'O my Lord, my Beloved, my Desire! Befriend me in my loneliness and accompany me ': [
    { artist: 'KC Porter', title: 'Befriend Me', youtube: 'https://www.youtube.com/watch?v=99T05zW-bY4' },
  ],
  // Bahá’í Prayers · 1,764 YouTube views
  'O Lord! Provide for the speedy growth of the Tree of Thy divine Unity; water it ': [
    { artist: 'bahá\'í song project', title: 'O Lord Provide', youtube: 'https://www.youtube.com/watch?v=khxDgc8_5Zg' },
  ],
  // Bahá’í Prayers · 898,357 YouTube views
  'Create in me a pure heart, O my God, and renew a tranquil conscience within me, ': [
    { artist: 'Negin Zabihi', title: 'Create In Me A Pure Heart', soundcloud: 'https://soundcloud.com/bahai-blog/create-in-me-a-pure-heart-negin-zabihi', genre: 'world', genreFrom: 'https://music.apple.com/us/album/create-in-me-a-pure-heart/1589475910?i=1589475924&uo=4' },
    { artist: 'David Noll', title: 'Create in Me a Pure Heart O My God', spotify: 'https://open.spotify.com/track/6MxUrpCJ5JXr4mTFLmtQUK' },
    { artist: 'Luke Slott', title: 'Create In Me a Pure Heart', youtube: 'https://www.youtube.com/watch?v=priSx7SvZ5Q', genre: 'singer-songwriter', genreFrom: 'https://music.apple.com/us/album/create-in-me-a-pure-heart/1430317104?i=1430317368&uo=4' },
  ],
  // Bahá’í Prayers · 247,116 YouTube views · match less certain
  'My God, my Adored One, my King, my Desire! What tongue can voice my thanks to Th': [
    { artist: 'Shadi & Shidan Toloui-Wallace', title: 'My God, My Adored One', youtube: 'https://www.youtube.com/watch?v=H_42cx6CMFY', genre: 'religious', genreFrom: 'https://music.apple.com/us/album/my-adored-one/1471428247?i=1471428249&uo=4' },
  ],
  // Bahá’í Prayers · 2,983 YouTube views
  'O God, my God! I beg of Thee by the ocean of Thy healing, and by the splendors o': [
    { artist: 'Elahi Tarani', title: 'I beg of Thee by the ocean of Thy healing', spotify: 'https://open.spotify.com/intl-es/album/6QQ9nTvmUCWxFGFN5IOuau', youtube: 'https://www.youtube.com/watch?v=hxoLREi5daE', genre: 'world', genreFrom: 'https://music.apple.com/us/album/i-beg-of-thee-by-the-ocean-of-thy-healing/1499538229?i=1499538230&uo=4' },
  ],
  // Bahá’í Prayers · 37,250 YouTube views
  'Ordain for me, O my Lord, and for those who believe in Thee that which is deemed': [
    { artist: 'Ali Youssefi', title: 'Ordain for Me', youtube: 'https://m.youtube.com/watch?v=536xmHw1cP4', genre: 'singer-songwriter', genreFrom: 'https://music.apple.com/us/album/ordain-for-me-feat-afshin-cohen/1570500040?i=1570500041&uo=4' },
  ],
  // Bahá’í Prayers · 152,463 YouTube views · match less certain
  'O God, my God! Fill up for me the cup of detachment from all things, and in the ': [
    { artist: 'Nabil M.', title: 'Loving Thee', youtube: 'https://www.youtube.com/watch?v=KNhPcp9iqSE' },
  ],
  // Bahá’í Prayers · 2,253 YouTube views · match less certain
  'Make firm our steps, O Lord, in Thy path and strengthen Thou our hearts in Thine': [
    { artist: 'Joe Crone', title: 'Make Firm Our Steps', youtube: 'https://www.youtube.com/watch?v=YCzrt5UiiQc' },
  ],
  // Bahá’í Prayers · 1,207 YouTube views
  'Suffer me, O my God, to draw nigh unto Thee, and to abide within the precincts o': [
    { artist: 'Alan Manifold', title: 'Suffer Me, O My God', youtube: 'https://www.youtube.com/watch?v=PLQAH3cgPAE' },
  ],
  // Bahá’í Prayers · 9,108 YouTube views · match less certain
  'I know not, O my God, what the Fire is which Thou didst kindle in Thy land. Eart': [
    { artist: 'Bahaichannel', title: 'I know not, O my God', youtube: 'https://www.youtube.com/watch?v=IlYSj6boy6Q' },
  ],
  // Bahá’í Prayers · 2,028 YouTube views · match less certain
  'Many a chilled heart, O my God, hath been set ablaze with the fire of Thy Cause,': [
    { artist: 'Bonnie Lisbeth, Saba Forsyth', title: 'Many a Chilled Heart', spotify: 'https://open.spotify.com/track/5dmnFU7LfJFtRFQGeJcxk9', genre: 'singer-songwriter', genreFrom: 'https://music.apple.com/us/album/many-a-chilled-heart-feat-saba-forsyth/1093688590?i=1093689090&uo=4' },
    { artist: 'bahá\'í song project', title: 'Many a Chilled Heart', youtube: 'https://www.youtube.com/watch?v=ZNdxOxvTrOI' },
  ],
  // Bahá’í Prayers · 25,921 YouTube views
  'O my God! There is no one but Thee to allay the anguish of my soul, and Thou art': [
    { artist: 'Calla Kinglit', title: 'No One But Thee', youtube: 'https://www.youtube.com/watch?v=Y5kF5ApfiEE', genre: 'alternative-folk', genreFrom: 'https://music.apple.com/us/album/no-one-but-thee/1409515357?i=1409515581&uo=4' },
  ],
  // Bahá’í Prayers · 8,711 YouTube views
  'Verily I am Thy servant, O my God, and Thy poor one and Thy suppliant and Thy wr': [
    { artist: 'Asher & Jasmin', title: 'I Am Thy Servant', youtube: 'https://www.youtube.com/watch?v=NUci6utdopE', genre: 'world', genreFrom: 'https://music.apple.com/us/album/i-am-thy-servant/1590488499?i=1590488504&uo=4' },
  ],
};

/** The lookup key for a text's paragraphs. */
export const songKey = (paras: string[]): string => paras.join(' ').slice(0, 80);

/** The recordings listed for a text, or null when it has none. */
export function songLinks(paras: string[]): Recording[] | null {
  return DAILY_SONGS[songKey(paras)] ?? null;
}
