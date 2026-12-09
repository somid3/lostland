/**
 * Daily — sung versions of the texts.
 *
 * Maps a text to recordings in which that passage is sung, one link per
 * music service. A card whose text is listed here shows a small music
 * button that opens the recording in the visitor's preferred player
 * (chosen in the tips dialog); cards without an entry show none.
 *
 * THE KEY is the first 80 characters of the text exactly as it appears in
 * public/data/daily/*.json (its paragraphs joined by single spaces) — many
 * texts share a source name or an opening line ("O Son of Man!"), but
 * these 80 characters are unique across all 732. `songKey` builds it.
 *
 * Only recordings that sing the same words respectfully. Never guess a
 * link: every one is checked to resolve before it is added.
 */
export const PLAYERS = ['youtube', 'spotify', 'soundcloud'] as const;
export type Player = (typeof PLAYERS)[number];
/** Brand names — never translated. */
export const PLAYER_NAMES: Record<Player, string> = {
  youtube: 'YouTube',
  spotify: 'Spotify',
  soundcloud: 'SoundCloud',
};

export interface SongLinks {
  /** Shown as the button's tooltip: "Title — Artist". */
  title: string;
  youtube?: string;
  spotify?: string;
  soundcloud?: string;
}

/* YouTube recordings with over 1,000 views (counted 9 Dec 2026), plus the
   same text's SoundCloud / Spotify recording where one was found.
   Recordings that look machine-generated are left out. */
export const DAILY_SONGS: Record<string, SongLinks> = {
  // The Hidden Words, Arabic no. 1 · 3,389 views
  'O Son of Spirit! My first counsel is this: Possess a pure, kindly and radiant he': {
    title: '“My First Counsel” by Cynthia Norris — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=Zs6RCQR_ImU',
    soundcloud: 'https://soundcloud.com/bahai-blog/my-first-counsel-cynthia-norris',
  },
  // The Hidden Words, Arabic no. 10 · 3,234 views
  'O Son of Utterance! Thou art My stronghold; enter therein that thou mayest abide': {
    title: '"O Son of Utterance!" by Aashi & Ramin — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=IW1VfocuPww',
    soundcloud: 'https://soundcloud.com/bahai-blog/o-son-of-utterance-aashi-ramin',
  },
  // The Hidden Words, Arabic no. 11 · 179,580 views
  'O Son of Being! Thou art My lamp and My light is in thee. Get thou from it thy r': {
    title: '"My Light Is in Thee" by Oisin & Bahiyyih Devine — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=-sUnMMFOZE4',
    soundcloud: 'https://soundcloud.com/bahai-blog/my-light-is-in-thee-oisin-bahiyyih-devine',
  },
  // The Hidden Words, Arabic no. 12 · 212,124 views
  'O Son of Being! With the hands of power I made thee and with the fingers of stre': {
    title: '"O Son of Being" by Bakang Nakedi — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=hxKsMp7g5d4',
    soundcloud: 'https://soundcloud.com/bahai-blog/o-son-of-being-bakang-nakedi',
  },
  // The Hidden Words, Arabic no. 14 · 5,853 views
  'O Son of Man! Thou art My dominion and My dominion perisheth not; wherefore fear': {
    title: '"Thou Art My dominion" by Shameem Taheri-Lee — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=GGrS-wuEvrs',
    soundcloud: 'https://soundcloud.com/bahai-blog/thou-art-my-dominion-shameem-taheri-lee',
  },
  // The Hidden Words, Arabic no. 16 · 5,529 views
  'O Son of Light! Forget all save Me and commune with My spirit. This is of the es': {
    title: '"O Son of Light" by Carl Brehmer — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=BPrU8m43h24',
    soundcloud: 'https://soundcloud.com/bahai-blog/o-son-of-light-carl-brehmer',
  },
  // The Hidden Words, Arabic no. 17 · 7,002 views
  'O Son of Man! Be thou content with Me and seek no other helper. For none but Me ': {
    title: '“Be Thou Content” by Earl Henrikson — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=rV0ygILGyCM',
    soundcloud: 'https://soundcloud.com/bahai-blog/o-son-of-man-earl-henrikson',
  },
  // The Hidden Words, Arabic no. 19 · 6,127 views
  'O Son of the Wondrous Vision! I have breathed within thee a breath of My own Spi': {
    title: '"O Son of the Wondrous Vision!" by Delia, Hero & Charli — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=uWpo8Q22FUU',
    soundcloud: 'https://soundcloud.com/bahai-blog/o-son-of-the-wondrous-vision-delia-hero-charli',
  },
  // The Hidden Words, Arabic no. 22 · 18,683 views
  'O Son of Spirit! Noble have I created thee, yet thou hast abased thyself. Rise t': {
    title: '"Noble Have I Created Thee" by Benjamin, Aaron, Camila & Shay — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=Rli3rcKuB1U',
  },
  // The Hidden Words, Arabic no. 3 · 2,412 views
  'O Son of Man! Veiled in My immemorial being and in the ancient eternity of My es': {
    title: '"Veiled in My Immemorial Being" by Raju Karia — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=pLMSBg2meW0',
    soundcloud: 'https://soundcloud.com/bahai-blog/veiled-in-my-immemorial-being-raju-karia',
  },
  // The Hidden Words, Arabic no. 31 · 29,158 views · match less certain
  'O Son of Being! Bring thyself to account each day ere thou art summoned to a rec': {
    title: 'Luke Slott - Reckoning — Luke Slott',
    youtube: 'https://www.youtube.com/watch?v=XKo1wvkVGZc',
  },
  // The Hidden Words, Arabic no. 32 · 2,165 views
  'O Son of the Supreme! I have made death a messenger of joy to thee. Wherefore do': {
    title: '"O Son of the Supreme" by Carsten Oostema — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=g2IgWLCoQMA',
    soundcloud: 'https://soundcloud.com/bahai-blog/o-son-of-the-supreme-carsten-oostema',
  },
  // The Hidden Words, Arabic no. 34 · 6,841 views
  'O Son of Spirit! The spirit of holiness beareth unto thee the joyful tidings of ': {
    title: '"Spirit of Holiness" by Lauren Herrmann — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=Cg15mrLF6jY',
    soundcloud: 'https://soundcloud.com/bahai-blog/spirit-of-holiness-lauren-hermann',
  },
  // The Hidden Words, Arabic no. 36 · 1,855 views
  'O Son of Man! Rejoice in the gladness of thine heart, that thou mayest be worthy': {
    title: 'Rejoice in the gladness of thine heart — Goleta Burriston',
    youtube: 'https://www.youtube.com/watch?v=p9GunLzqbyQ',
  },
  // The Hidden Words, Arabic no. 39 · 3,245 views
  'O Son of Man! Neglect not My commandments if thou lovest My beauty, and forget n': {
    title: 'Neglect Not My Commandments - Elika Mahony — Elika Mahony',
    youtube: 'https://www.youtube.com/watch?v=0L6JWOlUV5E',
  },
  // The Hidden Words, Arabic no. 4 · 9,164 views
  'O Son of Man! I loved thy creation, hence I created thee. Wherefore, do thou lov': {
    title: '"I Loved Thy Creation" by Victoria Jane Leith — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=o3Ez-sdGSi0',
    soundcloud: 'https://soundcloud.com/bahai-blog/i-loved-thy-creation-victoria-jane-leith',
  },
  // The Hidden Words, Arabic no. 41 · 3,110 views
  'O Son of Man! Magnify My cause that I may reveal unto thee the mysteries of My g': {
    title: '"Magnify My Cause" by Vassella, Sue & Nasreen — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=TZkQHmiEHKk',
    soundcloud: 'https://soundcloud.com/bahai-blog/magnify-my-cause-vassella-sue-nasreen',
  },
  // The Hidden Words, Arabic no. 42 · 20,937 views
  'O Son of Man! Humble thyself before Me, that I may graciously visit thee. Arise ': {
    title: '"Humble Thyself" by Grant Hindin Miller — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=kkYNUIHXV_Y',
    soundcloud: 'https://soundcloud.com/bahai-blog/humble-thyself-grant-hindin-miller',
  },
  // The Hidden Words, Arabic no. 43 · 2,842 views
  'O Son of Being! Make mention of Me on My earth, that in My heaven I may remember': {
    title: '"Make Mention of Me/Love Me that I May Love Thee" by Goleta, Kingsley, Sonya, Mesbah & Danika — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=tn37TUmglXg',
    soundcloud: 'https://soundcloud.com/bahai-blog/make-mention-of-melove-me-that-i-may-love-thee',
  },
  // The Hidden Words, Arabic no. 48 · 12,708 views
  'O Son of Man! For everything there is a sign. The sign of love is fortitude unde': {
    title: '"The Sign of Love" (Music Video) ~ Bahá\'í Hidden Word — Unite The Hearts',
    youtube: 'https://www.youtube.com/watch?v=91zYNaPYQ58',
  },
  // The Hidden Words, Arabic no. 5 · 4,083 views
  'O Son of Being! Love Me, that I may love thee. If thou lovest Me not, My love ca': {
    title: '"If Thou Lovest Me Not" by Zarreen Moghbelpour — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=Fel1hbP5BZw',
    soundcloud: 'https://soundcloud.com/bahai-blog/make-mention-of-melove-me-that-i-may-love-thee',
  },
  // The Hidden Words, Arabic no. 59 · 16,751 views · match less certain
  'O Son of Being! Thy heart is My home; sanctify it for My descent. Thy spirit is ': {
    title: '“Thy Heart is My Home (Tu corazón es Mi morada)” by Oisin Devine — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=W_BflddqUN4',
  },
  // The Hidden Words, Arabic no. 7 · 6,726 views
  'O Son of Man! If thou lovest Me, turn away from thyself; and if thou seekest My ': {
    title: '"If Thou Lovest Me" by Matt McGrath — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=8TPhLrPBreo',
    soundcloud: 'https://soundcloud.com/bahai-blog/if-thou-lovest-me-matt-mcgrath',
  },
  // The Hidden Words, Arabic no. 9 · 10,788 views
  'O Son of Being! My love is My stronghold; he that entereth therein is safe and s': {
    title: '"Love Is My Stronghold" by Jordan Raj — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=opbv7BX1Z8Q',
    soundcloud: 'https://soundcloud.com/bahai-blog/love-is-my-stronghold-jordan-raj',
  },
  // The Hidden Words, Persian no. 10 · 2,842 views
  'O Son of Desire! Give ear unto this: Never shall mortal eye recognize the everla': {
    title: '"O Son of Desire" by Kimia, Sarah & Rafie — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=BvcByTflTVA',
    soundcloud: 'https://soundcloud.com/bahai-blog/o-son-of-desire',
  },
  // The Hidden Words, Persian no. 12 · 15,886 views
  'O Man of Two Visions! Close one eye and open the other. Close one to the world a': {
    title: '"Man of Two Visions" by Benjamin, Sina & Saba — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=fHG-tnyMYKc',
    soundcloud: 'https://soundcloud.com/bahai-blog/man-of-two-visions-benjamin-sina-saba',
  },
  // The Hidden Words, Persian no. 26 · 1,666 views
  'O My Friend in Word! Ponder awhile. Hast thou ever heard that friend and foe sho': {
    title: 'Dariush Rashidi - O My Friend in Word [Official Video] — Dariush Rashidi',
    youtube: 'https://www.youtube.com/watch?v=bw6QZqbPWag',
  },
  // The Hidden Words, Persian no. 3 · 9,786 views
  'O Friend! In the garden of thy heart plant naught but the rose of love, and from': {
    title: '“Rose of Love” by Beeta Vahdat — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=tLKrqHF51K0',
    soundcloud: 'https://soundcloud.com/bahai-blog/rose-of-love-beeta-vahdat',
  },
  // The Hidden Words, Persian no. 32 · 2,596 views
  'O Befriended Stranger! The candle of thine heart is lighted by the hand of My po': {
    title: '"O Befriended Stranger" by Nabil & Felix — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=bwF4k1CUtCg',
    soundcloud: 'https://soundcloud.com/bahai-blog/o-befriended-stranger-nabil-felix',
  },
  // The Hidden Words, Persian no. 4 · 2,934 views
  'O Son of Justice! Whither can a lover go but to the land of his beloved? and wha': {
    title: '"Whither Can a Lover Go?" by Delia Olam — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=o0MDZCydQuc',
    soundcloud: 'https://soundcloud.com/bahai-blog/whither-can-a-lover-go-delia-olam',
  },
  // The Hidden Words, Persian no. 40 · 1,678 views
  'O My Servant! Free thyself from the fetters of this world, and loose thy soul fr': {
    title: 'Free Thyself - Baha\'i Hidden Word — Goleta Burriston',
    youtube: 'https://www.youtube.com/watch?v=tZZm7OTbkKc',
  },
  // The Hidden Words, Persian no. 7 · 4,474 views
  'O Son of Love! Thou art but one step away from the glorious heights above and fr': {
    title: '"O Son of Love" by Alia Golestani — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=cyFnGp-fSEM',
    soundcloud: 'https://soundcloud.com/bahai-blog/o-son-of-love-alia',
  },
  // The Hidden Words, Persian no. 73 · 4,215 views
  'O My Friend! Thou art the daystar of the heavens of My holiness, let not the def': {
    title: '"O My Friend" by Aashi & Ramin — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=xW8W_4rf4wA',
    soundcloud: 'https://soundcloud.com/bahai-blog/o-my-friend-aashi-ramin',
  },
  // Bahá’í Prayers · 288,689 views
  'O God, my God, my Beloved, my heart’s Desire.': {
    title: 'My Beloved - a Baha\'i Prayer by the Báb — Elika Mahony',
    youtube: 'https://www.youtube.com/watch?v=GoQAcap6JwI',
  },
  // Bahá’í Prayers · 10,213 views
  'He is God! O God, my God! Bestow upon me a pure heart, like unto a pearl.': {
    title: 'Pure Heart - He is God! - Tim Urbonya — Sing Out: Baháʼí Songs of Joy',
    youtube: 'https://www.youtube.com/watch?v=OROmdhKkV8I',
  },
  // Bahá’í Prayers · 22,319 views
  'O God, guide me, protect me, make of me a shining lamp and a brilliant star. Tho': {
    title: '"O God Guide Me" by Klare Kuolga — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=LOHGo3VP__E',
    soundcloud: 'https://soundcloud.com/bahai-blog/o-god-guide-me-klare-kuolga',
  },
  // Bahá’í Prayers · 8,579 views
  'Is there any Remover of difficulties save God? Say: Praised be God! He is God! A': {
    title: '"Remover of Difficulties" by Brianna Butler — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=Q52Tk0hKlOw',
    soundcloud: 'https://soundcloud.com/bahai-blog/remover-of-difficulties-brianna-butler',
  },
  // Bahá’í Prayers · 188,131 views
  'Say: God sufficeth all things above all things, and nothing in the heavens or in': {
    title: '"Say God Sufficeth" by Tom Francis — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=PEB0aNOi2PU',
    soundcloud: 'https://soundcloud.com/bahai-blog/god-sufficeth-tom-francis',
  },
  // Bahá’í Prayers · 7,982 views
  'O Lord! Thou art the Remover of every anguish and the Dispeller of every afflict': {
    title: '"Remover of Every Anguish" by Gloria Akhterjahan — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=knzZQvlR2E0',
    soundcloud: 'https://soundcloud.com/bahai-blog/remover-of-every-anguish-gloria-akhterjahan',
  },
  // Bahá’í Prayers · 3,872 views
  'Thy name is my healing, O my God, and remembrance of Thee is my remedy. Nearness': {
    title: '“Thy Name Is My Healing” by Cynthia Norris — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=YlAmVkg9qB0',
    soundcloud: 'https://soundcloud.com/bahai-blog/thy-name-is-my-healing-cynthia-norris',
  },
  // Bahá’í Prayers · 23,387 views
  'O God, my God! Aid Thou Thy trusted servants to have loving and tender hearts. H': {
    title: 'Baha’i Prayer- Aid Thou Thy Trusted Servants — Nightingales of Bahá',
    youtube: 'https://www.youtube.com/watch?v=bNS3LYfuoU0',
  },
  // Bahá’í Prayers · 53,646 views
  'O Lord! I am a child; enable me to grow beneath the shadow of Thy loving-kindnes': {
    title: 'Tender Plant ( O Lord! I am a Child prayer ) — Baha\'i Musical Melodies',
    youtube: 'https://www.youtube.com/watch?v=U4uXfJ6atEk',
  },
  // Bahá’í Prayers · 8,396 views
  'O God! Educate these children. These children are the plants of Thine orchard, t': {
    title: '"Educate These Children" by Erik — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=PGkz3m5HgOA',
    soundcloud: 'https://soundcloud.com/bahai-blog/educate-these-children-erik',
  },
  // Bahá’í Prayers · 2,633 views
  'O my God! O my God! Unite the hearts of Thy servants, and reveal to them Thy gre': {
    title: '"Unite the Hearts” by Nik — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=tfwMszyyc5A',
    soundcloud: 'https://soundcloud.com/bahai-blog/unite-the-hearts-nik',
  },
  // Bahá’í Prayers · 3,066 views
  'I have risen this morning by Thy grace, O my God, and left my home trusting whol': {
    title: 'Morning Prayer — bahá\'í song project',
    youtube: 'https://www.youtube.com/watch?v=TraNZgVIFxA',
  },
  // Bahá’í Prayers · 8,306 views
  'O Lord! Make this youth radiant, and confer Thy bounty upon this poor creature. ': {
    title: 'Youth Prayer — bahá\'í song project',
    youtube: 'https://www.youtube.com/watch?v=Qu1SNFmK66s',
  },
  // Bahá’í Prayers · 1,510 views
  'O Lord! In this Most Great Dispensation Thou dost accept the intercession of chi': {
    title: 'This Most Great Dispensation — bahá\'í song project',
    youtube: 'https://www.youtube.com/watch?v=1JC-MkAXJiM',
  },
  // Bahá’í Prayers · 15,992 views
  'I beg Thee to forgive me, O my Lord, for every mention but the mention of Thee, ': {
    title: 'Prayer for Forgiveness - Ali Youssefi [@home Sessions] — Ali Youssefi Music',
    youtube: 'https://www.youtube.com/watch?v=12UqPIgb2os',
  },
  // Bahá’í Prayers · 2,153 views
  'O Lord! Unto Thee I repair for refuge, and toward all Thy signs I set my heart. ': {
    title: 'Unto Thee I Repair For Refuge — bahá\'í song project',
    youtube: 'https://www.youtube.com/watch?v=nNdLFfnp-VM',
  },
  // Bahá’í Prayers · 2,032 views
  'O my Lord, my Beloved, my Desire! Befriend me in my loneliness and accompany me ': {
    title: 'Befriend Me — Shahram Sabet',
    youtube: 'https://www.youtube.com/watch?v=99T05zW-bY4',
  },
  // Bahá’í Prayers · 1,764 views
  'O Lord! Provide for the speedy growth of the Tree of Thy divine Unity; water it ': {
    title: 'O Lord Provide — bahá\'í song project',
    youtube: 'https://www.youtube.com/watch?v=khxDgc8_5Zg',
  },
  // Bahá’í Prayers · 898,357 views
  'Create in me a pure heart, O my God, and renew a tranquil conscience within me, ': {
    title: 'Luke Slott - Create In Me a Pure Heart — Justin de Leon',
    youtube: 'https://youtube.com/watch?pp=ygUMI2JhaGF3ZWxwdXJl&v=priSx7SvZ5Q',
    spotify: 'https://open.spotify.com/track/6MxUrpCJ5JXr4mTFLmtQUK',
    soundcloud: 'https://soundcloud.com/bahai-blog/create-in-me-a-pure-heart-negin-zabihi',
  },
  // Bahá’í Prayers · 247,116 views · match less certain
  'My God, my Adored One, my King, my Desire! What tongue can voice my thanks to Th': {
    title: 'My God, My Adored One, a Baha\'i Prayer, performed by Shadi & Shidan Toloui-Wallace — Nightingales of Bahá',
    youtube: 'https://www.youtube.com/watch?v=H_42cx6CMFY',
  },
  // Bahá’í Prayers · 2,983 views
  'O God, my God! I beg of Thee by the ocean of Thy healing, and by the splendors o': {
    title: '« I Beg of Thee by the Ocean of Thy Healing » – by Bahá’u’lláh – In Arabic with English Subtitles — The Utterance Project',
    youtube: 'https://www.youtube.com/watch?v=hxoLREi5daE',
    spotify: 'https://open.spotify.com/intl-es/album/6QQ9nTvmUCWxFGFN5IOuau',
  },
  // Bahá’í Prayers · 37,250 views
  'Ordain for me, O my Lord, and for those who believe in Thee that which is deemed': {
    title: 'Ali Youssefi - Ordain for Me — Ali Youssefi Music',
    youtube: 'https://m.youtube.com/watch?v=536xmHw1cP4',
  },
  // Bahá’í Prayers · 152,463 views · match less certain
  'O God, my God! Fill up for me the cup of detachment from all things, and in the ': {
    title: '"Loving Thee" - Nabil M. — nabilinho',
    youtube: 'https://www.youtube.com/watch?v=KNhPcp9iqSE',
  },
  // Bahá’í Prayers · 2,253 views · match less certain
  'Make firm our steps, O Lord, in Thy path and strengthen Thou our hearts in Thine': {
    title: 'Make Firm Our Steps — yunanimuse',
    youtube: 'https://www.youtube.com/watch?v=YCzrt5UiiQc',
  },
  // Bahá’í Prayers · 1,207 views
  'Suffer me, O my God, to draw nigh unto Thee, and to abide within the precincts o': {
    title: 'Suffer Me, O My God - Music by Alan Manifold (Australian Baha\'i Choral Festival 2016) — Australian Baha\'i Choral Festival',
    youtube: 'https://www.youtube.com/watch?v=PLQAH3cgPAE',
  },
  // Bahá’í Prayers · 9,108 views · match less certain
  'I know not, O my God, what the Fire is which Thou didst kindle in Thy land. Eart': {
    title: 'I know not, O my God — Bahaichannel',
    youtube: 'https://www.youtube.com/watch?v=IlYSj6boy6Q',
  },
  // Bahá’í Prayers · 2,028 views · match less certain
  'Many a chilled heart, O my God, hath been set ablaze with the fire of Thy Cause,': {
    title: 'Many a Chilled Heart — bahá\'í song project',
    youtube: 'https://www.youtube.com/watch?v=ZNdxOxvTrOI',
    spotify: 'https://open.spotify.com/track/5dmnFU7LfJFtRFQGeJcxk9',
  },
  // Bahá’í Prayers · 25,921 views
  'O my God! There is no one but Thee to allay the anguish of my soul, and Thou art': {
    title: 'No One But Thee — Calla Kinglit - Topic',
    youtube: 'https://www.youtube.com/watch?v=Y5kF5ApfiEE',
  },
  // Bahá’í Prayers · 8,711 views
  'Verily I am Thy servant, O my God, and Thy poor one and Thy suppliant and Thy wr': {
    title: '"I Am Thy Servant" by Asher & Jasmin — Baha\'i Blog',
    youtube: 'https://www.youtube.com/watch?v=NUci6utdopE',
  },
};

/** The lookup key for a text's paragraphs. */
export const songKey = (paras: string[]): string => paras.join(' ').slice(0, 80);

/**
 * The recording to offer: on the preferred player when the text has one
 * there, otherwise on whichever service does have it.
 */
export function pickSong(paras: string[], preferred: Player): { url: string; player: Player; title: string } | null {
  const links = DAILY_SONGS[songKey(paras)];
  if (!links) return null;
  const player = [preferred, ...PLAYERS].find((p) => links[p]);
  return player ? { url: links[player] as string, player, title: links.title } : null;
}
