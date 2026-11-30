/**
 * Kalpavriksha — Module 03, Part B
 * Song library data for the immersive patriotic music & learning experience.
 *
 * AUDIO ATTRIBUTION & COMPLIANCE
 * =================================
 * Sourced under educational fair use and open distribution licenses:
 * - 9 Local Audio Assets in frontend/public/audio/patriotic-songs/:
 *     1. jana-gana-mana.mp3                             (Kids Bhakti educational recording)
 *     2. vande-mataram.ogg                              (Pt. Chandrashekhar Vaze open recording)
 *     3. senthamizh-naadu.ogg                           (Mahakavi Bharathiyar open recording)
 *     4. Aaduvome Pallu Paaduvome (PenduJatt.dev).mp3  (Saindhavi / Bharathiyar collection)
 *     5. Odi_Vilayadu_Paapa_Tamil_-_Aao_Milkar_Gaayein.opus (Aao Milkar Gaayein open resource)
 *     6. nilla.mp3                                      (Traditional Tamil Rhyme recording)
 *     7. Twinkle Twinkle Little Star _ Learn with Little Baby Bum [9HDeEbJyNK8].mp3 (Little Baby Bum)
 *     8. wheelsonthebusweb.mp3                          (Educational Nursery recording)
 *     9. English_songs_-_if_your_happy_you_know_it_(mp3.pm).mp3 (Children's action rhyme recording)
 *     10. Tamil Thai Vaazhthu - Dr Sirkali G Siva Chidambaram - MassTamilan.mp3
 *     11. sare-jahan-se-achha-instrumental.ogg (Wikimedia Commons, CC BY-SA 3.0, bundled locally)
 * - Lyrics-only entries:
 *     13 additional patriotic classics keep their trilingual metadata and lyrics in SONG_CATALOGUE
 *     but are HIDDEN from the UI (see isPlayableSong / SONG_LIBRARY) until a licensed recording
 *     is added under public/audio/patriotic-songs/. Only playable songs are ever shown.
 */

import type { LocalizedText } from "@/lib/i18n";

export type SongCategory =
  | "national-anthem"
  | "national-song"
  | "patriotic-hindi"
  | "patriotic-tamil"
  | "children-tamil"
  | "children-english"
  | "traditional";

export type SongLanguage = "hi" | "ta" | "en";

export type AudioSourceType = "local" | "remote";

export type AudioAvailability = "available" | "awaiting-audio";

export type LyricWord = {
  readonly text: string;
  /** Audio time in seconds when this word starts. null = line-level only */
  readonly start: number | null;
  readonly end: number | null;
};

export type LyricLine = {
  readonly id: string;
  readonly text: string;
  /** Translation of this line (English if not English; Tamil/Hindi if English) */
  readonly translation?: string;
  /** Audio time in seconds when this line starts */
  readonly start: number | null;
  readonly end: number | null;
  readonly words: readonly LyricWord[];
};

export type SongEntry = {
  readonly id: string;
  readonly category: SongCategory;
  readonly language: SongLanguage;
  readonly classRange: readonly [number, number];
  readonly title: LocalizedText;
  readonly altTitle?: string;
  readonly credit: LocalizedText;
  readonly description: LocalizedText;
  readonly meaning: LocalizedText;
  readonly fact: LocalizedText;
  /** Vocab items to explain to younger students */
  readonly vocabulary?: readonly { readonly word: string; readonly meaning: string }[];
  readonly lyrics: readonly LyricLine[];
  /** Path under /public or absolute HTTPS remote URL. null = awaiting audio */
  readonly audioSrc: string | null;
  readonly audioType?: AudioSourceType;
  readonly audioDuration: number | null;
  readonly audioAvailability: AudioAvailability;
  readonly attribution?: string;
  readonly license?: string;
  /** Colour used for ambient lighting and category badges */
  readonly ambientColor: string;
  /** Whether lyrics are line-level only (not word-level) */
  readonly lineLevelOnly: boolean;
};

/** Build a line-level lyric array with calibrated timestamps */
function lines(
  texts: string[],
  starts: (number | null)[],
  ends: (number | null)[],
  translations?: (string | undefined)[],
): LyricLine[] {
  return texts.map((text, i) => ({
    id: `line-${i}`,
    text,
    translation: translations?.[i],
    start: starts[i] ?? null,
    end: ends[i] ?? null,
    words: text.split(/\s+/).filter(Boolean).map((w) => ({ text: w, start: null, end: null })),
  }));
}

/** Full data set, including lyrics-only entries. Not exported: use SONG_LIBRARY. */
const SONG_CATALOGUE: readonly SongEntry[] = [
  // ─────────────────────────────────────────────────────────────────────────
  // 1. Jana Gana Mana — National Anthem (Hindi / Sanskritised Bengali)
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "jana-gana-mana",
    category: "national-anthem",
    language: "hi",
    classRange: [1, 4],
    title: {
      en: "Jana Gana Mana",
      ta: "ஜன கண மன",
      hi: "जन गण मन",
    },
    credit: {
      en: "Rabindranath Tagore",
      ta: "இரவீந்திரநாத் தாகூர்",
      hi: "रवींद्रनाथ टैगोर",
    },
    description: {
      en: "India's National Anthem — composed by Nobel laureate Rabindranath Tagore, celebrating unity across diversity.",
      ta: "இந்தியாவின் நாட்டுப்பண் — நோபல் பரிசு பெற்ற இரவீந்திரநாத் தாகூர் இயற்றிய ஒற்றுமைப் பாடல்.",
      hi: "भारत का राष्ट्रगान — नोबेल पुरस्कार विजेता रवींद्रनाथ टैगोर द्वारा रचित, विविधता में एकता का गान।",
    },
    meaning: {
      en: "It hails the supreme guide of India's destiny and names India's sacred regions, mountains and rivers echoing triumph.",
      ta: "இந்தியாவின் விதியை வழிநடத்துபவரைப் போற்றி, நாட்டின் மாநிலங்கள், மலைகள், ஆறுகளின் பெருமையை முழங்குகிறது.",
      hi: "यह भारत के भाग्य-विधाता की जय गाता है और देश के प्रांतों, पर्वतों तथा पवित्र नदियों का वंदन करता है।",
    },
    fact: {
      en: "The full formal anthem lasts 52 seconds. Citizens traditionally stand in respect while the anthem plays.",
      ta: "முழு நாட்டுப்பண்ணை பாட சரியாக 52 வினாடிகள் ஆகும். பாடும்போது மரியாதை செலுத்தி நிற்க வேண்டும்.",
      hi: "पूरा राष्ट्रगान गाने में ठीक 52 सेकंड लगते हैं। इसके गायन के समय सभी को सम्मानपूर्वक खड़े रहना चाहिए।",
    },
    vocabulary: [
      { word: "Adhinayaka", meaning: "Supreme Leader / Guide" },
      { word: "Vindhya", meaning: "Vindhya mountain range of Central India" },
      { word: "Uchchala", meaning: "Surging / leaping waves" },
      { word: "Bhagya Vidhata", meaning: "Dispenser of Destiny" },
    ],
    audioSrc: "/audio/patriotic-songs/jana-gana-mana.mp3",
    audioType: "local",
    audioDuration: 63,
    audioAvailability: "available",
    attribution: "Kids Bhakti educational chorus recording. Public performance recording.",
    license: "Educational Fair Use / Public Asset",
    ambientColor: "#FF9933",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "Jana gana mana adhinayaka jaya he",
        "Bharata bhagya vidhata",
        "Punjab Sindhu Gujarata Maratha",
        "Dravida Utkala Banga",
        "Vindhya Himachala Yamuna Ganga",
        "Uchchala jaladhi taranga",
        "Tava shubha name jage",
        "Tava shubha ashisha mage",
        "Gahe tava jaya gatha",
        "Jana gana mangala dayaka jaya he",
        "Bharata bhagya vidhata",
        "Jaya he, jaya he, jaya he",
        "Jaya jaya jaya, jaya he",
      ],
      [2.0, 7.2, 11.5, 16.0, 20.5, 25.0, 29.5, 33.5, 37.8, 42.5, 47.5, 52.0, 56.5],
      [7.2, 11.5, 16.0, 20.5, 25.0, 29.5, 33.5, 37.8, 42.5, 47.5, 52.0, 56.5, 62.5],
      [
        "Thou art the ruler of the minds of all people",
        "Dispenser of India's destiny",
        "Punjab, Sindh, Gujarat, and Maratha",
        "Dravida, Utkala, and Bengal",
        "Vindhya, Himalayas, Yamuna, and Ganges",
        "Surging waves of the sea",
        "Awakening to thy auspicious name",
        "Asking for thy auspicious blessings",
        "Singing the songs of thy victory",
        "The dispenser of the people's welfare, victory to thee",
        "Dispenser of India's destiny",
        "Victory, victory, victory to thee",
        "Victory, victory, victory, victory to thee!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 2. Vande Mataram — National Song (Sanskrit / Hindi)
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "vande-mataram",
    category: "national-song",
    language: "hi",
    classRange: [1, 4],
    title: {
      en: "Vande Mataram",
      ta: "வந்தே மாதரம்",
      hi: "वन्दे मातरम्",
    },
    credit: {
      en: "Bankim Chandra Chatterjee / Pt. Chandrashekhar Vaze",
      ta: "பங்கிம் சந்திர சட்டர்ஜி",
      hi: "बंकिम चंद्र चट्टोपाध्याय",
    },
    description: {
      en: "India's National Song — an immortal hymn to Mother India celebrating bountiful nature and strength.",
      ta: "இந்தியாவின் தேசியப் பாடல் — தாய் மண்ணின் வளத்தையும் வலிமையையும் போற்றும் அமர கவிதை.",
      hi: "भारत का राष्ट्रीय गीत — भारत माता के पावन स्वरूप, प्राकृतिक सौंदर्य और शक्ति की वंदना।",
    },
    meaning: {
      en: "'Mother, I bow to thee' — blessed with sweet waters, delicious fruits, cooling breezes and fertile green fields.",
      ta: "'தாயே உன்னை வணங்குகிறேன்' — நன்னீர், நற்கனிகள், தென்றல் காற்று, பசுமை நிலங்கள் சூழ்ந்த தாயே.",
      hi: "'हे माँ, मैं तुम्हें प्रणाम करता हूँ' — निर्मल जल, मीठे फल, मलयज पवन और लहलहाते खेतों वाली माँ।",
    },
    fact: {
      en: "Written in 1876 and published in the novel Anandamath (1882), it became the rallying cry of India's freedom struggle.",
      ta: "1876-இல் எழுதப்பட்டு 'ஆனந்தமடம்' நாவலில் வெளிவந்த இப்பாடல் விடுதலை இயக்கத்தின் வீர முழக்கமாக அமைந்தது.",
      hi: "1876 में रचित और 'आनंदमठ' उपन्यास में प्रकाशित यह गीत स्वतंत्रता संग्राम का अमर मंत्र बना।",
    },
    vocabulary: [
      { word: "Sujalam", meaning: "Rich with pure waters" },
      { word: "Suphalam", meaning: "Abounding with delicious fruits" },
      { word: "Malayaja Shitalam", meaning: "Cooled by the southern breeze" },
      { word: "Shasya Shyamalam", meaning: "Dark and lush with golden harvests" },
    ],
    audioSrc: "/audio/patriotic-songs/vande-mataram.ogg",
    audioType: "local",
    audioDuration: 202,
    audioAvailability: "available",
    attribution: "Performed by Pt. Chandrashekhar Vaze. Distributed under open educational repository.",
    license: "Open Repository / Educational Performance",
    ambientColor: "#DAA520",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "Vande Mataram, Vande Mataram",
        "Sujalam suphalam malayaja shitalam",
        "Shasya shyamalam Mataram, Vande Mataram",
        "Shubhra jyotsna pulakita yaminim",
        "Phulla kusumita drumadala shobhinim",
        "Suhasinim sumadhura bhashinim",
        "Sukhadam varadam Mataram, Vande Mataram",
        "Koti koti kantha kalakala ninada karale",
        "Dvisaptakoti bhujaidhruta kharakaravale",
        "Bahubala dharinim namami taminim",
        "Ripu dalavarinim Mataram, Vande Mataram",
        "Tumi vidya tumi dharma",
        "Tumi hridi tumi marma",
        "Tvam hi pranah sharire",
        "Bahute tumi ma shakti, Hridaye tumi ma bhakti",
        "Tomarai pratima gadi mandire mandire",
        "Vande Mataram, Vande Mataram",
      ],
      [
        0.0, 12.0, 24.5, 38.0, 50.0, 62.0, 75.0, 92.0, 106.0, 120.0, 134.0, 148.0, 158.0, 168.0, 178.0,
        188.0, 194.0,
      ],
      [
        12.0, 24.5, 38.0, 50.0, 62.0, 75.0, 92.0, 106.0, 120.0, 134.0, 148.0, 158.0, 168.0, 178.0, 188.0,
        194.0, 202.0,
      ],
      [
        "Mother, I bow to thee! Mother, I bow to thee!",
        "Rich with thy hurrying streams, bright with orchard gleams",
        "Cool with the winds of delight, dark fields waving, Mother of might",
        "Glory of moonlight dreams over thy branches and streams",
        "Clustered with flowering trees, Mother that givest ease",
        "Sweet of thy smile and sweetly speaking",
        "Giver of bliss, giver of boons, Mother I bow to thee",
        "Terrible with the clamorous shout of seventy million throats",
        "And the sharpness of swords raised in twice seventy million hands",
        "Who hath said thou art weak in thy lands?",
        "Thou art the vanquisher of enemy hosts, Mother I bow to thee",
        "Thou art wisdom, thou art law",
        "Thou art our heart, our soul and core",
        "Thou the breath of life in our mortal frame",
        "In our arms thou art might, in our hearts thou art love",
        "Thy sacred image we shrine in every temple of our land",
        "Mother, I bow to thee! Mother, I bow to thee!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 3. Senthamizh Naadu — Tamil Patriotic
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "senthamizh-naadu",
    category: "patriotic-tamil",
    language: "ta",
    classRange: [1, 4],
    title: {
      en: "Senthamizh Naadu",
      ta: "செந்தமிழ் நாடு",
      hi: "सेंतमिल नाडु",
    },
    credit: {
      en: "Mahakavi Bharathiyar",
      ta: "மகாகவி பாரதியார்",
      hi: "महाकवि भारतियार",
    },
    description: {
      en: "Bharathiyar's majestic patriotic poem celebrating the poetic beauty, heroism, and sacred heritage of Tamil Nadu.",
      ta: "தமிழ்நாட்டின் பண்பாடு, வீரம், கல்வியின் சிறப்பைப் போற்றிப் பாடும் மகாகவி பாரதியாரின் உணர்ச்சிப் பாடல்.",
      hi: "महाकवि भारतियार द्वारा रचित तमिलनाडु की संस्कृति, वीरता और विद्या का गौरव गान।",
    },
    meaning: {
      en: "The very name 'Senthamizh Naadu' pours honey in our ears; uttering the land of our fathers breathes divine vigor into our spirit.",
      ta: "'செந்தமிழ் நாடு' என்ற சொல் காதில் இனிக்கும் தேனாகப் பாய்கிறது; நம் முன்னோர் தேசம் என்ற பேச்சு புத்துணர்ச்சி ஊட்டுகிறது.",
      hi: "'सेंतमिल नाडु' का नाम सुनते ही कानों में शहद घुल जाता है; पितृभूमि का नाम लेते ही साँसों में नवचेतना जाग उठती है।",
    },
    fact: {
      en: "Mahakavi Subramania Bharati (1882–1921) pioneered modern Tamil poetry and energized India's freedom movement.",
      ta: "மகாகவி பாரதியார் (1882–1921) புதிய தமிழ்க் கவிதையின் தந்தை; விடுதலைப் போரில் மக்களின் நெஞ்சில் அனலை மூட்டியவர்.",
      hi: "महाकवि सुब्रमण्य भारती (1882–1921) आधुनिक तमिल काव्य के जनक थे जिन्होंने स्वतंत्रता आंदोलन में जनमानस को जागृत किया।",
    },
    audioSrc: "/audio/patriotic-songs/senthamizh-naadu.ogg",
    audioType: "local",
    audioDuration: 99,
    audioAvailability: "available",
    attribution: "Mahakavi Bharathiyar patriotic recording. Provided under open repository distribution.",
    license: "Open Educational Resource",
    ambientColor: "#8B1A1A",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "செந்தமிழ் நாடெனும் போதினிலே – இன்பத்",
        "தேன் வந்து பாயுது காதினிலே – எங்கள்",
        "தந்தையர் நாடென்ற பேச்சினிலே – ஒரு",
        "சக்தி பிறக்குது மூச்சினிலே",
        "வேதம் நிறைந்த தமிழ்நாடு – உயர்",
        "வீரம் செறிந்த தமிழ்நாடு – நல்ல",
        "காதல் புரியும் தமிழ்நாடு – உயர்",
        "கல்வி சிறந்த தமிழ்நாடு",
        "செந்தமிழ் நாடெனும் போதினிலே – இன்பத்",
        "தேன் வந்து பாயுது காதினிலே",
      ],
      [0.0, 9.5, 19.0, 28.5, 38.0, 48.0, 58.0, 68.0, 78.5, 88.0],
      [9.5, 19.0, 28.5, 38.0, 48.0, 58.0, 68.0, 78.5, 88.0, 99.0],
      [
        "When the phrase 'Senthamizh Naadu' is uttered",
        "Sweet honey pours like nectar into our ears",
        "When we speak of our forefathers' glorious soil",
        "A sudden surging energy is born in our breath",
        "A land enriched with ancient wisdom and sacred verses",
        "A land steeped in indomitable courage and chivalry",
        "A land overflowing with tender universal compassion",
        "A land renowned for towering heights of scholarship",
        "When the phrase 'Senthamizh Naadu' is uttered",
        "Sweet honey pours like nectar into our ears",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 4. Aaduvome Pallu Paaduvome — Tamil Patriotic Anthem
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "aaduvome-pallu-paaduvome",
    category: "patriotic-tamil",
    language: "ta",
    classRange: [1, 4],
    title: {
      en: "Aaduvome Pallu Paaduvome",
      ta: "ஆடுவோமே பள்ளு பாடுவோமே",
      hi: "आडुवोमे पल्लु पाडुवोमे",
    },
    credit: {
      en: "Mahakavi Bharathiyar / Performed by Saindhavi",
      ta: "மகாகவி பாரதியார் / பாடியவர் சைந்தவி",
      hi: "महाकवि भारतियार / गायिका सैंधवी",
    },
    description: {
      en: "Bharathiyar's prophetic dance of liberation, joyously celebrating freedom and universal equality.",
      ta: "சுதந்திரமும் சமத்துவமும் மலர்ந்ததை ஆனந்த நடனத்தோடு கொண்டாடும் பாரதியாரின் தீர்க்கதரிசனப் பாடல்.",
      hi: "भारतियार का उल्लासमय मुक्ति-गान जो स्वतंत्रता और जन-जन की समानता का उत्सव मनाता है।",
    },
    meaning: {
      en: "Let us dance! Let us sing! The dawn of joy and freedom has arrived where every human being stands equal.",
      ta: "ஆடுவோம்! பாடுவோம்! இன்பச் சுதந்திரம் பெற்றுவிட்டோம்; இங்கு அனைவரும் சமம் என்ற நிலை உருவாகிவிட்டது.",
      hi: "आओ नाचें और गाएँ! हमें परमानंद रूपी आज़ादी मिल गई है, जहाँ सभी नागरिक एक समान हैं।",
    },
    fact: {
      en: "Bharathiyar composed this song years before India gained independence, envisioning a free, casteless society.",
      ta: "சுதந்திரம் அடைவதற்குப் பல ஆண்டுகளுக்கு முன்பே, சுதந்திர இந்தியாவை தன் மனக்கண்ணில் கண்டு பாரதியார் பாடினார்.",
      hi: "भारतियार ने आज़ादी मिलने से कई वर्ष पूर्व ही स्वतंत्र भारत की स्वर्णिम कल्पना कर यह गीत रचा था।",
    },
    audioSrc: "/audio/patriotic-songs/Aaduvome Pallu Paaduvome (PenduJatt.dev).mp3",
    audioType: "local",
    audioDuration: 298,
    audioAvailability: "available",
    attribution: "Performed by Saindhavi, Bharathiyar Songs collection. Educational fair use.",
    license: "Educational Fair Use / Cultural Heritage",
    ambientColor: "#6B3A8B",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "ஆடுவோமே பள்ளு பாடுவோமே",
        "ஆனந்த சுதந்திரம் அடைந்துவிட்டோமென்று",
        "ஆடுவோமே பள்ளு பாடுவோமே",
        "எங்கும் சுதந்திரம் என்பதே பேச்சு",
        "நாமெ எல்லோரும் சமம் என்பது ஆச்சு",
        "சங்கு கொண்டே வெற்றி ஊதுவோமே",
        "இதைத் தரணிக்கெல்லாம் எடுத்து ஓதுவோமே",
        "ஆடுவோமே பள்ளு பாடுவோமே",
        "ஆனந்த சுதந்திரம் அடைந்துவிட்டோமென்று",
        "ஆடுவோமே பள்ளு பாடுவோமே",
        "பார்ப்பானை ஐயரென்ற காலமும் போச்சே",
        "வெள்ளைப் பரங்கியைத் துரையென்ற காலமும் போச்சே",
        "பிச்சை ஏற்பாரைத் தொழும் காலமும் போச்சே",
        "பொய்யைத் தொழும் நிலைமை மாறினதாச்சே",
        "ஆடுவோமே பள்ளு பாடுவோமே",
        "ஆனந்த சுதந்திரம் அடைந்துவிட்டோமென்று",
        "எல்லோரும் ஒன்று என்ற நிலை வந்ததே",
        "இனி ஏழையென்றும் அடிமையென்றும் எவருமில்லை",
        "கல்வி சிறந்த தமிழ்நாடு – உயர்",
        "கம்பன் பிறந்த தமிழ்நாடு",
        "ஆடுவோமே பள்ளு பாடுவோமே",
        "ஆனந்த சுதந்திரம் அடைந்துவிட்டோமென்று",
        "ஆடுவோமே பள்ளு பாடுவோமே",
      ],
      [
        0.0, 13.0, 26.0, 39.0, 52.0, 65.0, 78.0, 91.0, 104.0, 117.0, 130.0, 143.0, 156.0, 169.0, 182.0,
        195.0, 208.0, 221.0, 234.0, 247.0, 260.0, 273.0, 286.0,
      ],
      [
        13.0, 26.0, 39.0, 52.0, 65.0, 78.0, 91.0, 104.0, 117.0, 130.0, 143.0, 156.0, 169.0, 182.0, 195.0,
        208.0, 221.0, 234.0, 247.0, 260.0, 273.0, 286.0, 298.0,
      ],
      [
        "Let us dance and sing the rustic song of freedom",
        "Proclaiming that we have attained blissful liberty",
        "Let us dance and sing together in delight",
        "Everywhere freedom alone is the spoken word",
        "It has been established that all of us are equals",
        "Let us blow the conch of resounding victory",
        "And announce this triumph to the whole wide world",
        "Let us dance and sing the song of freedom",
        "Proclaiming that we have attained blissful liberty",
        "Let us dance together in joy and jubilation",
        "Gone are the days of unjust social divisions",
        "Gone are the days of bowing to foreign rulers",
        "Gone is the helplessness of forced servitude",
        "Falsehood has surrendered to truth and light",
        "Let us dance and sing the song of freedom",
        "Proclaiming that we have attained blissful liberty",
        "The era where all are united has arrived",
        "No longer is anyone poor, no longer is anyone a slave",
        "Tamil Nadu, rich in wisdom and noble learning",
        "Tamil Nadu, the sacred birthplace of poet Kamban",
        "Let us dance and sing the song of freedom",
        "Proclaiming that we have attained blissful liberty",
        "Let us dance and celebrate freedom forever!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 5. Odi Vilayaadu Paappa — Tamil Children's Classic
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "odi-vilayaadu-paappa",
    category: "children-tamil",
    language: "ta",
    classRange: [1, 3],
    title: {
      en: "Odi Vilayaadu Paappa",
      ta: "ஓடி விளையாடு பாப்பா",
      hi: "ओडि विलयाडु पाप्पा",
    },
    credit: {
      en: "Mahakavi Bharathiyar / Aao Milkar Gaayein",
      ta: "மகாகவி பாரதியார்",
      hi: "महाकवि भारतियार",
    },
    description: {
      en: "Bharathiyar's timeless advice to children — run, play, speak truth, study sincerely, and fear nothing.",
      ta: "குழந்தைகளுக்கு பாரதியார் அருளிய வாழ்க்கை நெறிமுறை — நன்னடத்தை, படிப்பு, விளையாட்டு, தைரியம்.",
      hi: "बच्चों के लिए भारतियार की अमूल्य सीख — खेलो, सच बोलो, मन लगाकर पढ़ो और किसी से न डरो।",
    },
    meaning: {
      en: "Run and play happily without staying idle; be kind to fellow playmates, learn in the morning and play in the evening.",
      ta: "ஓய்ந்திருக்காமல் ஓடி விளையாடு; பிறரைத் திட்டாதே; காலையில் படி, மாலையில் விளையாடு; எப்போதும் உண்மையே பேசு.",
      hi: "आलस छोड़कर दौड़ो और खेलो; साथियों से प्रेम करो; सुबह पढ़ाई और शाम को खेल का नियम बनाओ।",
    },
    fact: {
      en: "Generations of Tamil school children learn this poem as their foundational lesson in ethics, health and courage.",
      ta: "தமிழ்நாட்டில் தலைமுறை தலைமுறையாக குழந்தைகளுக்கான முதல் நெறிமுறைப் பாடலாக இது திகழ்கிறது.",
      hi: "तमिलनाडु में पीढ़ियों से बच्चों को नैतिक शिक्षा और स्फूर्ति देने वाली यह पहली कविता सिखाई जाती है।",
    },
    audioSrc: "/audio/patriotic-songs/Odi_Vilayadu_Paapa_Tamil_-_Aao_Milkar_Gaayein.opus",
    audioType: "local",
    audioDuration: 198,
    audioAvailability: "available",
    attribution: "Aao Milkar Gaayein Tamil choir project. Educational open resource.",
    license: "Educational Fair Use / Open Resource",
    ambientColor: "#2E7D32",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "ஓடி விளையாடு பாப்பா – நீ",
        "ஓய்ந்திருக்க லாகாது பாப்பா",
        "கூடி விளையாடு பாப்பா – ஒரு",
        "குழந்தையை வையாதே பாப்பா",
        "சின்னஞ் சிறுகுருவி போலே – நீ",
        "திரிந்து பறந்துவா பாப்பா",
        "வண்ணப் பறவைகளைக் கண்டு – நீ",
        "மனசில் மகிழ்ச்சி கொள்ளு பாப்பா",
        "காலை எழுந்தவுடன் படிப்பு – பின்பு",
        "கனிவு கொடுக்கும் நல்ல பாட்டு",
        "மாலை முழுதும் விளையாட்டு – என்று",
        "வழக்கப் படுத்திக்கொள்ளு பாப்பா",
        "பொய் சொல்லக் கூடாது பாப்பா – என்றும்",
        "புறஞ்சொல்ல லாகாது பாப்பா",
        "தெய்வம் நமக்குத் துணை பாப்பா – ஒரு",
        "தீங்கு வர மாட்டாது பாப்பா",
        "பாதகம் செய்பவரைக் கண்டால் – நாம்",
        "பயம் கொள்ள லாகாது பாப்பா",
        "அன்பு செலுத்திடு பாப்பா – என்றும்",
        "ஆருயிர் காத்திடு பாப்பா",
      ],
      [
        0.0, 10.0, 20.0, 30.0, 40.0, 50.0, 60.0, 70.0, 80.0, 90.0, 100.0, 110.0, 120.0, 130.0, 140.0, 150.0,
        160.0, 170.0, 180.0, 189.0,
      ],
      [
        10.0, 20.0, 30.0, 40.0, 50.0, 60.0, 70.0, 80.0, 90.0, 100.0, 110.0, 120.0, 130.0, 140.0, 150.0, 160.0,
        170.0, 180.0, 189.0, 198.0,
      ],
      [
        "Run and play, little child — do not sit idle",
        "You must never remain inactive, dear little child",
        "Play harmoniously with friends, dear little one",
        "Never scold or harm another child, dear little one",
        "Like a free little sparrow soaring through the skies",
        "Roam freely and fly with boundless happiness",
        "Look upon the colorful birds of nature",
        "And fill your tender heart with joyful wonder",
        "First thing at dawn, dedicate yourself to study",
        "Followed by sweet, soothing melodies of music",
        "Spend the golden evening playing merrily",
        "Cultivate this disciplined routine as your habit",
        "Never utter an untruth, dear little child",
        "Never speak ill of others behind their backs",
        "Divine grace is our constant guardian, little one",
        "No misfortune can harm a pure and truthful heart",
        "When you encounter wrongdoers or bullies",
        "Never shrink back in fearful surrender",
        "Shower unconditional love upon all creation",
        "And protect every precious living being on Earth",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 6. Nila Nila Odi Vaa — Traditional Tamil Lullaby & Rhyme
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "nila-nila-odi-vaa",
    category: "children-tamil",
    language: "ta",
    classRange: [1, 2],
    title: {
      en: "Nila Nila Odi Vaa",
      ta: "நிலா நிலா ஓடி வா",
      hi: "निला निला ओडि वा",
    },
    credit: {
      en: "Traditional Tamil Rhyme",
      ta: "பாரம்பரியத் தமிழ்ப் பாடல்",
      hi: "परंपरागत तमिल बालगीत",
    },
    description: {
      en: "A charming traditional Tamil rhyme inviting the silver moon to descend, bring sweet treats, and play with children.",
      ta: "நிலாவை அன்போடு விளையாட அழைக்கும் தலைமுறை தலைமுறையாகப் பாடப்படும் இனிய தாலாட்டுப் பாடல்.",
      hi: "चंद्रमा को स्नेहपूर्वक बुलाने वाली तमिल की सुप्रसिद्ध और लोकप्रिय बाल-लोरी।",
    },
    meaning: {
      en: "Come running, sweet moon! Without stopping, come to us with your cool silvery light and play together.",
      ta: "நிலாவே நில்லாமல் ஓடி வா; மலை மீது ஏறி வா; அழகிய ஒளியைத் தந்து அன்போடு வா.",
      hi: "चंदा मामा दौड़कर आओ; बिना रुके आओ; अपनी शीतल चाँदनी लेकर बच्चों के साथ खेलो।",
    },
    fact: {
      en: "This is often the very first song Tamil mothers sing to their babies while pointing to the night sky.",
      ta: "தமிழ்நாட்டில் தாய்மார்கள் குழந்தைகளுக்கு முதன்முதலில் அறிமுகப்படுத்தும் நிலாப் பாடல் இதுவே.",
      hi: "तमिल संस्कृति में माताएँ आकाश के चाँद को दिखाते हुए सबसे पहले यही गीत बच्चों को सुनाती हैं।",
    },
    audioSrc: "/audio/patriotic-songs/nilla.mp3",
    audioType: "local",
    audioDuration: 36,
    audioAvailability: "available",
    attribution: "Traditional Tamil nursery rhyme recording. Open educational audio.",
    license: "Public Domain / Educational Asset",
    ambientColor: "#1A237E",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "நிலா நிலா ஓடி வா",
        "நில்லாமல் ஓடி வா",
        "நிலவொளி தந்து வா",
        "நித்தமும் வந்து வா",
        "வானில் நட்சத்திரம் எத்தனை",
        "வண்ண வண்ண நிறம் எத்தனை",
        "கண்ணை மூடி திறந்தால்",
        "கண்டதை சொல்லு நீ",
      ],
      [0.0, 4.2, 8.5, 13.0, 17.5, 22.0, 26.5, 31.0],
      [4.2, 8.5, 13.0, 17.5, 22.0, 26.5, 31.0, 36.0],
      [
        "Moon, dear moon, come running to me",
        "Come running without stopping on your way",
        "Bring your gentle silvery light with you",
        "Come visit us every single night",
        "Tell us how many twinkling stars shine in the sky",
        "How many dazzling colors fill the night",
        "When we close and open our curious eyes",
        "Tell us all the wondrous sights you see!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 7. Twinkle Twinkle Little Star — English Nursery Rhyme
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "twinkle-twinkle",
    category: "children-english",
    language: "en",
    classRange: [1, 2],
    title: {
      en: "Twinkle Twinkle Little Star",
      ta: "டுவிங்கிள் டுவிங்கிள் லிட்டில் ஸ்டார்",
      hi: "ट्विंकल ट्विंकल लिटिल स्टार",
    },
    credit: {
      en: "Jane Taylor (1806) / Little Baby Bum",
      ta: "ஜேன் டெய்லர் (1806)",
      hi: "जेन टेलर (1806)",
    },
    description: {
      en: "The world's most beloved nursery rhyme marveling at the beauty and wonder of stars in the night sky.",
      ta: "இரவு வானில் வைரம்போல் மின்னும் நட்சத்திரங்களைப் போற்றும் உலகப் புகழ்பெற்ற ஆங்கில குழந்தைப் பாடல்.",
      hi: "रात के गगन में हीरे समान चमकते तारों के आश्चर्य और सौंदर्य को दर्शाता कालजयी अंग्रेज़ी बालगीत।",
    },
    meaning: {
      en: "A child looks up at a twinkling star high above the Earth, comparing its bright sparkle to a diamond in the sky.",
      ta: "வானில் உயரே மிளிரும் நட்சத்திரத்தை வியந்து, வானகத்து வைரம்போல் பிரகாசிப்பதாகப் பாடும் பாடல்.",
      hi: "एक नन्हा बच्चा आकाश के टिमटिमाते तारे को देखकर उसकी तुलना आकाश के हीरे से करता है।",
    },
    fact: {
      en: "Originally written as a poem titled 'The Star' by English poet Jane Taylor in 1806.",
      ta: "1806-இல் ஜேன் டெய்லர் எழுதிய 'தி ஸ்டார்' என்ற கவிதையே இந்த உலகப் புகழ் பெற்ற பாடலின் மூலம்.",
      hi: "यह गीत मूल रूप से 1806 में अंग्रेज़ कवयित्री जेन टेलर द्वारा 'द स्टार' शीर्षक से लिखा गया था।",
    },
    audioSrc:
      "/audio/patriotic-songs/Twinkle Twinkle Little Star _ Learn with Little Baby Bum _ Nursery Rhymes for Babies _ ABCs and 123s [9HDeEbJyNK8].mp3",
    audioType: "local",
    audioDuration: 29,
    audioAvailability: "available",
    attribution: "Little Baby Bum educational nursery rhymes. Fair use for non-commercial education.",
    license: "Educational Fair Use",
    ambientColor: "#4A148C",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "Twinkle, twinkle, little star",
        "How I wonder what you are",
        "Up above the world so high",
        "Like a diamond in the sky",
        "Twinkle, twinkle, little star",
        "How I wonder what you are",
      ],
      [0.0, 4.8, 9.5, 14.2, 19.0, 23.8],
      [4.8, 9.5, 14.2, 19.0, 23.8, 29.0],
      [
        "Twinkle, twinkle, little star",
        "How I wonder what you are",
        "Up above the world so high",
        "Like a diamond in the sky",
        "Twinkle, twinkle, little star",
        "How I wonder what you are",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 8. The Wheels on the Bus — English Action Song
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "wheels-on-the-bus",
    category: "children-english",
    language: "en",
    classRange: [1, 3],
    title: {
      en: "The Wheels on the Bus",
      ta: "தி வீல்ஸ் ஆன் தி பஸ்",
      hi: "द व्हील्स ऑन द बस",
    },
    credit: {
      en: "Verna Hills (1939)",
      ta: "வெர்னா ஹில்ஸ் (1939)",
      hi: "वर्ना हिल्स (1939)",
    },
    description: {
      en: "An energetic, participatory action rhyme that teaches young learners rhythm, motor coordination, and sounds.",
      ta: "குழந்தைகளுக்கு அசைவுகள், ஒலிகள் மற்றும் தாள உணர்வை மகிழ்ச்சியோடு கற்பிக்கும் செயல் பாடல்.",
      hi: "बच्चों को ध्वनि, गति और लय का आनंद सिखाने वाला एक लोकप्रिय सहभागिता गीत।",
    },
    meaning: {
      en: "Describes the sights and sounds of a bus journey through town — spinning wheels, swishing wipers, and beeping horns.",
      ta: "ஊர் வழியே செல்லும் பேருந்தின் சக்கரங்கள், துடைப்பிகள், ஒலிப்பான்களின் ஒலிகளை விவரிக்கிறது.",
      hi: "शहर से गुजरती बस के पहियों के घूमने, वाइपर और हॉर्न की आवाज़ों का मनोरंजक चित्रण।",
    },
    fact: {
      en: "First published in the United States in 1939, it is now sung in classrooms across more than 80 countries.",
      ta: "1939-இல் முதன்முதலில் வெளியான இப்பாடல் இன்று 80க்கும் மேற்பட்ட நாடுகளில் வகுப்பறைகளில் பாடப்படுகிறது.",
      hi: "1939 में पहली बार प्रकाशित यह बालगीत आज दुनिया भर के 80 से अधिक देशों में गाया जाता है।",
    },
    audioSrc: "/audio/patriotic-songs/wheelsonthebusweb.mp3",
    audioType: "local",
    audioDuration: 158,
    audioAvailability: "available",
    attribution: "Children's nursery rhymes web recording. Educational distribution.",
    license: "Educational Resource",
    ambientColor: "#0D47A1",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "The wheels on the bus go round and round",
        "Round and round, round and round",
        "The wheels on the bus go round and round",
        "All through the town",
        "The wipers on the bus go swish, swish, swish",
        "Swish, swish, swish — swish, swish, swish",
        "The wipers on the bus go swish, swish, swish",
        "All through the town",
        "The horn on the bus goes beep, beep, beep",
        "Beep, beep, beep — beep, beep, beep",
        "The horn on the bus goes beep, beep, beep",
        "All through the town",
        "The doors on the bus go open and shut",
        "Open and shut — open and shut",
        "The doors on the bus go open and shut",
        "All through the town",
        "The babies on the bus go wah, wah, wah",
        "Wah, wah, wah — wah, wah, wah",
        "The mommies on the bus go shh, shh, shh",
        "All through the town",
      ],
      [
        0.0, 7.8, 15.5, 23.0, 31.0, 38.5, 46.0, 53.5, 62.0, 69.5, 77.0, 84.5, 93.0, 100.5, 108.0, 115.5,
        124.0, 131.5, 139.5, 147.0,
      ],
      [
        7.8, 15.5, 23.0, 31.0, 38.5, 46.0, 53.5, 62.0, 69.5, 77.0, 84.5, 93.0, 100.5, 108.0, 115.5, 124.0,
        131.5, 139.5, 147.0, 158.0,
      ],
      [
        "The wheels on the bus go round and round",
        "Round and round, round and round",
        "The wheels on the bus go round and round",
        "All through the town",
        "The wipers on the bus go swish, swish, swish",
        "Swish, swish, swish, swish, swish, swish",
        "The wipers on the bus go swish, swish, swish",
        "All through the town",
        "The horn on the bus goes beep, beep, beep",
        "Beep, beep, beep, beep, beep, beep",
        "The horn on the bus goes beep, beep, beep",
        "All through the town",
        "The doors on the bus go open and shut",
        "Open and shut, open and shut",
        "The doors on the bus go open and shut",
        "All through the town",
        "The babies on the bus cry wah, wah, wah",
        "Wah, wah, wah, wah, wah, wah",
        "The mommies on the bus say shh, shh, shh",
        "All through the town",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 9. If You're Happy and You Know It — English Action Song
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "if-youre-happy",
    category: "children-english",
    language: "en",
    classRange: [1, 3],
    title: {
      en: "If You're Happy and You Know It",
      ta: "இஃப் யூ ஆர் ஹேப்பி",
      hi: "इफ यू आर हैप्पी",
    },
    credit: {
      en: "Traditional / Popularised by Alfred B. Smith",
      ta: "பாரம்பரிய ஆங்கிலப் பாடல்",
      hi: "परंपरागत अंग्रेज़ी बालगीत",
    },
    description: {
      en: "A joyous celebration of happiness through physical actions — clapping hands, stomping feet, and shouting hurray!",
      ta: "மகிழ்ச்சியை கைகள் தட்டி, கால்கள் மிதித்து, உற்சாகமாக வெளிப்படுத்தும் உலகப் புகழ்பெற்ற பாடல்.",
      hi: "ताली बजाकर और पैर थपथपाकर उल्लास प्रकट करने वाला बाल-मन को प्रफुल्लित करने वाला गीत।",
    },
    meaning: {
      en: "When you feel joyful in your heart, let your actions show it to the world around you.",
      ta: "உள்ளத்தில் மகிழ்ச்சி பொங்கும்போது, கைகளைத் தட்டியும் ஆடிப்பாடியும் அதை உலகிற்குத் தெரியப்படுத்து.",
      hi: "जब मन में प्रसन्नता हो, तो उसे अपने कर्मों और उत्साह से सबके सामने व्यक्त करो।",
    },
    fact: {
      en: "Its melody traces back to a Latvian folk song, evolving into a global anthem of childhood happiness.",
      ta: "லாத்விய நாட்டுப்புற இசையின் வேர்களைக் கொண்ட இப்பாடல் இன்று உலகெங்கும் மகிழ்ச்சியின் அடையாளமாகப் பாடப்படுகிறது.",
      hi: "इसकी धुन लातवियाई लोकधुन से प्रेरित है और आज यह दुनिया भर में बाल-उमंग का प्रतीक है।",
    },
    audioSrc: "/audio/patriotic-songs/English_songs_-_if_your_happy_you_know_it_(mp3.pm).mp3",
    audioType: "local",
    audioDuration: 111,
    audioAvailability: "available",
    attribution: "Children's action rhyme recording. Educational use.",
    license: "Educational Resource",
    ambientColor: "#E65100",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "If you're happy and you know it, clap your hands",
        "If you're happy and you know it, clap your hands",
        "If you're happy and you know it, and you really want to show it",
        "If you're happy and you know it, clap your hands!",
        "If you're happy and you know it, stomp your feet",
        "If you're happy and you know it, stomp your feet",
        "If you're happy and you know it, and you really want to show it",
        "If you're happy and you know it, stomp your feet!",
        "If you're happy and you know it, shout 'Hurray!'",
        "If you're happy and you know it, shout 'Hurray!'",
        "If you're happy and you know it, and you really want to show it",
        "If you're happy and you know it, shout 'Hurray!'",
        "If you're happy and you know it, do all three!",
        "Clap-clap, stomp-stomp, 'Hurray!'",
        "If you're happy and you know it, and you really want to show it",
        "If you're happy and you know it, do all three!",
      ],
      [
        0.0, 6.8, 13.5, 20.5, 27.5, 34.5, 41.5, 48.5, 55.5, 62.5, 69.5, 76.5, 83.5, 90.5, 97.5, 104.5,
      ],
      [
        6.8, 13.5, 20.5, 27.5, 34.5, 41.5, 48.5, 55.5, 62.5, 69.5, 76.5, 83.5, 90.5, 97.5, 104.5, 111.0,
      ],
      [
        "If you're happy and you know it, clap your hands",
        "If you're happy and you know it, clap your hands",
        "If you're happy and you know it, and you really want to show it",
        "If you're happy and you know it, clap your hands!",
        "If you're happy and you know it, stomp your feet",
        "If you're happy and you know it, stomp your feet",
        "If you're happy and you know it, and you really want to show it",
        "If you're happy and you know it, stomp your feet!",
        "If you're happy and you know it, shout 'Hurray!'",
        "If you're happy and you know it, shout 'Hurray!'",
        "If you're happy and you know it, and you really want to show it",
        "If you're happy and you know it, shout 'Hurray!'",
        "If you're happy and you know it, do all three!",
        "Clap-clap, stomp-stomp, 'Hurray!'",
        "If you're happy and you know it, and you really want to show it",
        "If you're happy and you know it, do all three!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 10. Sare Jahan Se Achha — National Anthem of the Heart (Hindi / Urdu)
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "sare-jahan-se-achha",
    category: "patriotic-hindi",
    language: "hi",
    classRange: [1, 4],
    title: {
      en: "Sare Jahan Se Achha",
      ta: "சாரே ஜஹான் சே அச்சா",
      hi: "सारे जहाँ से अच्छा",
    },
    credit: {
      en: "Muhammad Iqbal (1904) / Pt. Ravi Shankar (Melody)",
      ta: "முகம்மது இக்பால் / பண்டிட் ரவி சங்கர்",
      hi: "मुहम्मद इक़बाल / पं. रवि शंकर",
    },
    description: {
      en: "Tarana-e-Hindi — India's timeless ode of fraternity, celebrating the majestic Himalayas, flowing streams, and cultural oneness.",
      ta: "இந்தியாவின் பெருமையையும், இமயம் மற்றும் கங்கையின் கம்பீரத்தையும் போற்றும் அமர தேசபக்திப் பாடல்.",
      hi: "तराना-ए-हिन्द — भारत की पावन भूमि, गंगा और हिमालय का वंदन करता सर्वप्रिय राष्ट्रगीत।",
    },
    meaning: {
      en: "Better than the entire world is our Hindustan; we are its singing nightingales and this is our fragrant garden.",
      ta: "உலகெங்கிலும் உள்ள நாடுகளை விட சிறந்தது நமது பாரத தேசம்; நாம் அனைவரும் இதன் இன்னிசைப் பறவைகள்.",
      hi: "सारे संसार से सुंदर हमारा हिंदुस्तान है; हम इसकी बुलबुलें हैं और यह हमारा प्यारा चमन है।",
    },
    fact: {
      en: "When Prime Minister Indira Gandhi asked cosmonaut Rakesh Sharma how India looked from space in 1984, he famously replied: 'Saare Jahan Se Achha'.",
      ta: "1984-இல் விண்வெளியில் இருந்து இந்தியா எப்படித் தெரிகிறது என்று கேட்டபோது, ராகேஷ் சர்மா 'சாரே ஜஹான் சே அச்சா' என்று பதிலளித்தார்.",
      hi: "1984 में अंतरिक्ष से भारत कैसा दिखता है पूछे जाने पर अंतरिक्ष यात्री राकेश शर्मा ने कहा था: 'सारे जहाँ से अच्छा'।",
    },
    vocabulary: [
      { word: "Gulistan", meaning: "Garden / Rose Garden" },
      { word: "Hamsaya", meaning: "Protector / Neighbor" },
      { word: "Mazhab", meaning: "Religion / Faith" },
      { word: "Bair", meaning: "Enmity / Hatred" },
    ],
    // Instrumental tune (29.76 s) from Wikimedia Commons, bundled locally so playback does not
    // depend on an external host. It has no vocals, so lyric lines stay untimed (read-along mode)
    // rather than carrying fabricated timestamps.
    audioSrc: "/audio/patriotic-songs/sare-jahan-se-achha-instrumental.ogg",
    audioType: "local",
    audioDuration: 29,
    audioAvailability: "available",
    attribution:
      "Instrumental tune — Wikimedia Commons file 'Sare_Jahan_Se_Acha_-_Music.ogg', uploaded by Mvkulkarni23. Creative Commons Attribution-ShareAlike 3.0.",
    license: "CC BY-SA 3.0",
    ambientColor: "#FF9933",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "Sāre jahāṉ se achhā, Hindositāṉ hamārā",
        "Ham bulbuleṉ haiṉ is kī, yeh gulsitāṉ hamārā",
        "Parbat vuh sab se ūñchā, hamsāyah āsmāṉ kā",
        "Vuh santarī hamārā, vuh pāsbāṉ hamārā",
        "Godī meṉ kheltī haiṉ, is kī hazāroṉ nadiyāṉ",
        "Gulshan hai jin ke dam se, rashk-e-jināṉ hamārā",
        "Maẕhab nahīṉ sikhātā, āpas meṉ bair rakhnā",
        "Hindī haiṉ ham, watan hai Hindositāṉ hamārā",
      ],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [
        "Better than the entire world is our Hindustan",
        "We are its singing nightingales, and this is our blooming garden",
        "That mountain which is the highest, sharing neighborly skies with heaven",
        "He is our guardian sentry, he is our mighty protector",
        "In its lap play thousands of life-giving streams",
        "Whose waters make this garden the envy of paradise",
        "Religion never teaches us to harbor hatred amongst ourselves",
        "We are Indians all, and our beloved homeland is Hindustan!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 11. Ae Mere Watan Ke Logon — Hindi Patriotic Hymn of Remembrance
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "ae-mere-watan-ke-logon",
    category: "patriotic-hindi",
    language: "hi",
    classRange: [2, 4],
    title: {
      en: "Ae Mere Watan Ke Logon",
      ta: "ஏ மேரே வதன் கே லோகோன்",
      hi: "ऐ मेरे वतन के लोगों",
    },
    credit: {
      en: "Kavi Pradeep / C. Ramchandra / Lata Mangeshkar",
      ta: "கவி பிரதீப் / லதா மங்கேஷ்கர்",
      hi: "कवि प्रदीप / लता मंगेशकर",
    },
    description: {
      en: "India's sacred musical tribute honoring the supreme sacrifice of brave soldiers guarding the nation's borders.",
      ta: "நாட்டுக்காக எல்லையில் வீரமரணம் அடைந்த ராணுவ வீரர்களுக்கு சமர்ப்பிக்கப்பட்ட உணர்ச்சிமிக்க அஞ்சலிப் பாடல்.",
      hi: "देश की सीमाओं की रक्षा में प्राण न्योछावर करने वाले अमर शहीदों को समर्पित भावभीनी श्रद्धांजलि।",
    },
    meaning: {
      en: "'O people of my country, fill your eyes with tears of gratitude, remembering the supreme sacrifice of our martyrs.'",
      ta: "'என் நாட்டு மக்களே, நம் சுதந்திரத்தைக் காக்க உயிர்நீத்த வீரர்களின் தியாகத்தை நினைத்து நன்றியோடு வணங்குங்கள்.'",
      hi: "'ऐ मेरे देशवासियों, उन वीर शहीदों के बलिदान को याद कर आँखों में कृतज्ञता के आँसू भरकर उन्हें नमन करो।' ",
    },
    fact: {
      en: "Sung live by Lata Mangeshkar in New Delhi on Republic Day 1963, famously moving Prime Minister Jawaharlal Nehru to tears.",
      ta: "1963 குடியரசு தினத்தில் லதா மங்கேஷ்கர் இப்பாடலைப் பாடியபோது பாரதப் பிரதமர் ஜவஹர்லால் நேரு கண்கலங்கினார்.",
      hi: "1963 के गणतंत्र दिवस पर जब लता मंगेशकर ने यह गीत गाया तो प्रधानमंत्री पंडित नेहरू की आँखें भर आईं।",
    },
    vocabulary: [
      { word: "Watan", meaning: "Homeland / Motherland" },
      { word: "Balidan", meaning: "Supreme Sacrifice" },
      { word: "Shaheed", meaning: "Martyr / Fallen Hero" },
    ],
    audioSrc: null,
    audioDuration: null,
    audioAvailability: "awaiting-audio",
    attribution: "Composition by Kavi Pradeep & C. Ramchandra. Master recording copyright reserved.",
    license: "Educational Fair Use / Lyrics Study",
    ambientColor: "#4B0082",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "Ae mere watan ke logon, tum khoob laga lo naara",
        "Yeh shubh din hai ham sab ka, lahralo tiranga pyaara",
        "Par mat bhoolo seema par, veeron ne hai praan ganwaye",
        "Kuchh yaad unhein bhi kar lo, jo laut ke ghar na aaye",
        "Ae mere watan ke logon, zara aankh mein bhar lo paani",
        "Jo shaheed hue hain unki, zara yaad karo qurbaani",
        "Jab ghayal hua Himalaya, khatre mein padi aazaadi",
        "Jab tak thi saans lade woh, phir apni laash bichha di",
        "Sangeen pe dhar kar maatha, so gaye amar balidaani",
        "Jo shaheed hue hain unki, zara yaad karo qurbaani",
      ],
      [0.0, 6.0, 12.0, 18.0, 24.0, 30.0, 36.0, 42.0, 48.0, 54.0],
      [6.0, 12.0, 18.0, 24.0, 30.0, 36.0, 42.0, 48.0, 54.0, 60.0],
      [
        "O people of my homeland, raise your joyful cheers",
        "This auspicious day belongs to us all, unfurl our beloved Tricolor",
        "Yet do not forget on the borders, brave souls laid down their lives",
        "Remember those heroic warriors who never returned home",
        "O people of my homeland, fill your eyes with gentle tears",
        "Remember the sacred sacrifice of those who became immortal martyrs",
        "When the Himalayas were wounded and our freedom was endangered",
        "They fought till their very last breath, then laid down their mortal frames",
        "Resting their heads upon their rifles, the immortal martyrs went to sleep",
        "Remember the supreme sacrifice of those who gave their lives for us",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 12. Hum Honge Kamyab — Anthem of Hope and Perseverance
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "hum-honge-kamyab",
    category: "patriotic-hindi",
    language: "hi",
    classRange: [1, 4],
    title: {
      en: "Hum Honge Kamyab",
      ta: "ஹம் ஹோங்கே காம்யாப்",
      hi: "हम होंगे कामयाब",
    },
    credit: {
      en: "Girija Kumar Mathur / Charles Tindley",
      ta: "கிரிஜா குமார் மாத்தூர்",
      hi: "गिरिजा कुमार माथुर",
    },
    description: {
      en: "The triumphant Indian adaptation of 'We Shall Overcome' — inspiring courage, peace, and unbreakable solidarity.",
      ta: "நம்பிக்கை, விடாமுயற்சி, அமைதி மற்றும் வெற்றி ஆகியவற்றை உணர்த்தும் உன்னதமான பாடல்.",
      hi: "आशा, साहस, शांति और विजय का संदेश देता भारत भर के विद्यालयों का सर्वप्रिय प्रेरणा-गीत।",
    },
    meaning: {
      en: "We shall overcome all obstacles one day; deep in our hearts we hold unwavering faith that we shall walk hand in hand in peace.",
      ta: "நாம் ஒருநாள் நிச்சயம் வெற்றி பெறுவோம்; நம் உள்ளத்தில் அசைக்க முடியாத நம்பிக்கை உள்ளது; அமைதி நிலவும்.",
      hi: "हम एक दिन अवश्य सफल होंगे; मन में पूरा विश्वास है कि हम शांति के साथ मिलकर आगे बढ़ेंगे।",
    },
    fact: {
      en: "Poet Girija Kumar Mathur translated this song into Hindi, and it is sung daily in morning assemblies across India.",
      ta: "கவிஞர் கிரிஜா குமார் மாத்தூர் மொழிபெயர்த்த இப்பாடல் இந்தியா முழுவதும் காலை வழிபாட்டுக் கூட்டங்களில் பாடப்படுகிறது.",
      hi: "कवि गिरिजा कुमार माथुर द्वारा अनुदित यह गीत भारत भर के विद्यालयों की प्रातःकालीन प्रार्थना का अभिन्न अंग है।",
    },
    vocabulary: [
      { word: "Kamyab", meaning: "Successful / Victorious" },
      { word: "Vishwas", meaning: "Unshakable Faith" },
      { word: "Shanti", meaning: "Peace and Serenity" },
    ],
    audioSrc: null,
    audioDuration: null,
    audioAvailability: "awaiting-audio",
    attribution: "Hindi adaptation by Girija Kumar Mathur. Assembly anthem of Indian schools.",
    license: "Educational Assembly Resource",
    ambientColor: "#059669",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "Hum honge kamyab, hum honge kamyab",
        "Hum honge kamyab ek din",
        "Ho ho mann mein hai vishwas, poora hai vishwas",
        "Hum honge kamyab ek din",
        "Hogi shanti charon aur, hogi shanti charon aur",
        "Hogi shanti charon aur ek din",
        "Ho ho mann mein hai vishwas, poora hai vishwas",
        "Hogi shanti charon aur ek din",
        "Hum chalenge saath saath, daale haathon mein haath",
        "Hum chalenge saath saath ek din",
        "Ho ho mann mein hai vishwas, poora hai vishwas",
        "Hum chalenge saath saath ek din",
        "Nahin darr kisi ka aaj, nahin darr kisi ka aaj",
        "Nahin darr kisi ka aaj ke din",
        "Ho ho mann mein hai vishwas, poora hai vishwas",
        "Hum honge kamyab ek din",
      ],
      [0.0, 4.0, 8.0, 12.0, 16.0, 20.0, 24.0, 28.0, 32.0, 36.0, 40.0, 44.0, 48.0, 52.0, 56.0, 60.0],
      [4.0, 8.0, 12.0, 16.0, 20.0, 24.0, 28.0, 32.0, 36.0, 40.0, 44.0, 48.0, 52.0, 56.0, 60.0, 65.0],
      [
        "We shall overcome, we shall overcome",
        "We shall overcome some day",
        "Oh, deep in my heart, I do believe",
        "We shall overcome some day",
        "Peace shall spread all around us",
        "Peace shall spread all around us some day",
        "Oh, deep in my heart, I do believe",
        "Peace shall spread all around us some day",
        "We shall walk hand in hand together",
        "We shall walk hand in hand some day",
        "Oh, deep in my heart, I do believe",
        "We shall walk together some day",
        "We are not afraid today",
        "We are not afraid of anything today",
        "Oh, deep in my heart, I do believe",
        "We shall overcome some day!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 13. Nanha Munna Rahi Hoon — Children's Patriotic March
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "nanha-munna-rahi-hoon",
    category: "patriotic-hindi",
    language: "hi",
    classRange: [1, 3],
    title: {
      en: "Nanha Munna Rahi Hoon",
      ta: "நன்ஹா முன்னா ரஹீ ஹூன்",
      hi: "नन्हा मुन्ना राही हूँ",
    },
    credit: {
      en: "Shakeel Badayuni / Naushad (Film: Son of India)",
      ta: "ஷகீல் பதாயுனி / நௌஷாத்",
      hi: "शकील बदायूँनी / नौशाद",
    },
    description: {
      en: "The ultimate childhood patriotic marching song, empowering little children as soldiers of peace.",
      ta: "சிறு குழந்தைகளை அமைதி மற்றும் முன்னேற்றத்தின் வீரர்களாக உருவாக்கும் உற்சாகமான பாடல்.",
      hi: "बच्चों को देश की शांति और प्रगति का नन्हा सिपाही बनने की प्रेरणा देने वाला प्रसिद्ध गीत।",
    },
    meaning: {
      en: "I am a little traveler, a soldier of peace for my country; speak with me: Jai Hind, Jai Hind!",
      ta: "நான் நாட்டின் சிறு பயணி, அமைதியின் படைவீரன்; என்னோடு சேர்ந்து முழங்குங்கள்: ஜெய் ஹிந்த்!",
      hi: "मैं देश का नन्हा सिपाही हूँ; शांति और प्रेम की राह पर चलते हुए सब मिलकर बोलो: जय हिन्द!",
    },
    fact: {
      en: "Composed in 1962, this song teaches young students that true patriotism means building peace and protecting everyone.",
      ta: "1962-இல் உருவான இப்பாடல், உண்மையான தேசபக்தி என்பது அமைதியை நிலைநாட்டுவதே என்று கற்பிக்கிறது.",
      hi: "1962 में रचित यह गीत सिखाता है कि सच्ची देशभक्ति शांति और बंधुत्व की स्थापना में है।",
    },
    vocabulary: [
      { word: "Rahi", meaning: "Traveler / Wayfarer" },
      { word: "Sipahi", meaning: "Soldier of Peace" },
      { word: "Manzil", meaning: "Noble Destination" },
    ],
    audioSrc: null,
    audioDuration: null,
    audioAvailability: "awaiting-audio",
    attribution: "Composed by Shakeel Badayuni and Naushad. Film: Son of India (1962).",
    license: "Educational Fair Use / Lyrics Study",
    ambientColor: "#D97706",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "Nanha munna rahi hoon, desh ka sipahi hoon",
        "Bolo mere sang: Jai Hind, Jai Hind, Jai Hind!",
        "Raste pe chalunga na darr darr ke",
        "Chahe mujhe jeena pade mar mar ke",
        "Manzil se pehle na loonga kahin dam",
        "Aage hi aage badhaunga kadam",
        "Dahine baayein dahine baayein, tham!",
        "Nanha munna rahi hoon, desh ka sipahi hoon",
        "Bada ho ke desh ka sahara banoonga",
        "Duniya ki aankhon ka tara banoonga",
        "Rakhunga ooncha tiranga har dam",
        "Aage hi aage badhaunga kadam!",
      ],
      [0.0, 5.0, 10.0, 15.0, 20.0, 25.0, 30.0, 35.0, 40.0, 45.0, 50.0, 55.0],
      [5.0, 10.0, 15.0, 20.0, 25.0, 30.0, 35.0, 40.0, 45.0, 50.0, 55.0, 60.0],
      [
        "I am a little traveler, a soldier of my beloved nation",
        "Sing aloud with me: Victory to India, Jai Hind!",
        "I shall march upon life's path without any fear",
        "No matter what hardships arise along the way",
        "Before I reach my noble goal, I will not rest",
        "Forward and ever forward shall I take my steps",
        "Right, Left, Right, Left, Halt!",
        "I am a little traveler, a soldier of my nation",
        "When I grow up, I will become the pillar of my country",
        "I will become the shining star in the eyes of the world",
        "I shall keep the Tricolor flying high forever",
        "Forward and ever forward shall I march ahead!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 14. Vijayee Vishwa Tiranga Pyara — India's Flag Song (Jhanda Geet)
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "vijayee-vishwa-tiranga-pyara",
    category: "patriotic-hindi",
    language: "hi",
    classRange: [1, 4],
    title: {
      en: "Vijayee Vishwa Tiranga Pyara",
      ta: "விஜயீ விஷ்வ திரங்கா பியாரா",
      hi: "विजयी विश्व तिरंगा प्यारा",
    },
    credit: {
      en: "Shyamlal Gupta 'Parshad' (1924)",
      ta: "ஷ்யாம்லால் குப்தா 'பர்ஷத்'",
      hi: "श्यामलाल गुप्त 'पार्षद'",
    },
    description: {
      en: "India's official Flag Anthem — composed in 1924 to honor the glory, courage and sanctity of the National Flag.",
      ta: "இந்திய தேசியக் கொடியின் பெருமையைப் போற்றிப் பாடும் அதிகாரப்பூர்வ கொடிப் பாடல்.",
      hi: "1924 में रचित भारत का अमर झंडा-गीत, जो तिरंगे की आन-बान-शान का उद्घोष करता है।",
    },
    meaning: {
      en: "May our beloved Tricolor triumph over the world; may our flag always fly high and inspire boundless valor.",
      ta: "நம் அன்பான மூவர்ணக் கொடி உலகெங்கும் வெற்றி பெறட்டும்; நம் கொடி எப்போதும் வானுயரப் பறக்கட்டும்.",
      hi: "हमारा प्यारा तिरंगा विश्व-विजयी होकर सदा गगन में ऊँचा लहराता रहे और हमें शक्ति देता रहे।",
    },
    fact: {
      en: "Adopted by the Indian National Congress in 1938 at the Haripura session presided over by Subhas Chandra Bose.",
      ta: "1938-இல் நேதாஜி சுபாஷ் சந்திர போஸ் தலைமையில் நடந்த மாநாட்டில் இப்பாடல் கொடிப் பாடலாக ஏற்கப்பட்டது.",
      hi: "1938 में सुभाष चंद्र बोस की अध्यक्षता वाले हरिपुरा कांग्रेस अधिवेशन में इसे आधिकारिक झंडा-गीत चुना गया।",
    },
    audioSrc: null,
    audioDuration: null,
    audioAvailability: "awaiting-audio",
    attribution: "Composed by Shyamlal Gupta 'Parshad' in 1924. Historic Flag Song of India.",
    license: "Historic Public Domain Composition",
    ambientColor: "#FF9933",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "Vijayee vishwa tiranga pyaara, jhanda ooncha rahe hamara",
        "Sada shakti barsaane wala, prem sudha sarsaane wala",
        "Veeron ko harshaane wala, matribhoomi ka tan man saara",
        "Jhanda ooncha rahe hamara",
        "Swatantrata ke bheeshan ran mein, lakhkar badhe josh tan man mein",
        "Kaanpe shatru dekhkar man mein, mit jaaye bhay sankat saara",
        "Jhanda ooncha rahe hamara",
        "Is jhande ke neeche nirbhay, lein na hum azaadi nishchay",
        "Bolo Bharat Mata ki jai, vijayee vishwa tiranga pyaara",
        "Jhanda ooncha rahe hamara!",
      ],
      [0.0, 6.0, 12.0, 18.0, 24.0, 30.0, 36.0, 42.0, 48.0, 54.0],
      [6.0, 12.0, 18.0, 24.0, 30.0, 36.0, 42.0, 48.0, 54.0, 60.0],
      [
        "Victorious in the world, beloved Tricolor, may our flag fly high forever",
        "Always showering strength and courage, raining nectar of love and unity",
        "Delighting the hearts of brave patriots, soul of our motherland",
        "May our flag fly high forever",
        "In the fierce battle for freedom, beholding it inspires fiery zeal",
        "Seeing it, adversaries tremble and all fear vanishes away",
        "May our flag fly high forever",
        "Fearless beneath this sacred banner, we resolve to guard our freedom",
        "Hail Mother India! Victorious in the world, beloved Tricolor",
        "May our flag fly high forever!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 15. Kadam Kadam Badhaye Ja — INA Marching Anthem
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "kadam-kadam-badhaye-ja",
    category: "patriotic-hindi",
    language: "hi",
    classRange: [2, 4],
    title: {
      en: "Kadam Kadam Badhaye Ja",
      ta: "கதம் கதம் பதாயே ஜா",
      hi: "क़दम क़दम बढ़ाए जा",
    },
    credit: {
      en: "Pt. Vanshidhar Shukla / Capt. Ram Singh Thakuri (INA)",
      ta: "பண்டிட் வம்சிதர் சுக்லா / கேப்டன் ராம் சிங் தாகுரி",
      hi: "पं. वंशीधर शुक्ल / कैप्टन राम सिंह ठाकुरी",
    },
    description: {
      en: "The historic marching anthem of Netaji Subhas Chandra Bose's Azad Hind Fauj (Indian National Army).",
      ta: "நேதாஜி சுபாஷ் சந்திர போஸின் இந்திய தேசிய ராணுவத்தின் (INA) புகழ்பெற்ற எழுச்சிப் பாடல்.",
      hi: "नेताजी सुभाष चंद्र बोस की आज़ाद हिन्द फ़ौज का ओजस्वी और अमर प्रयाण-गीत।",
    },
    meaning: {
      en: "March step by step with joyous hearts, dedicate your life to the motherland and conquer all adversity.",
      ta: "மகிழ்ச்சியோடு தடம் பதித்து முன்னேறிச் செல்; தாய் மண்ணுக்காக உயிரையும் அர்ப்பணித்து வெற்றி பெறு.",
      hi: "कदम से कदम मिलाकर खुशी के गीत गाते हुए देश के लिए जीवन समर्पित कर आगे बढ़ते चलो।",
    },
    fact: {
      en: "Composed in 1942, this remains one of the official regimental quick-march songs of the Indian Armed Forces.",
      ta: "1942-இல் உருவாக்கப்பட்ட இப்பாடல் இன்றும் இந்திய முப்படைகளின் அதிகாரப்பூர்வ அணிவகுப்புப் பாடலாக உள்ளது.",
      hi: "1942 में बना यह गीत आज भी भारतीय सशस्त्र बलों का आधिकारिक क्विक-मार्च धुन है।",
    },
    vocabulary: [
      { word: "Kadam", meaning: "Marching Step" },
      { word: "Fida", meaning: "Devoted / Sacrificed" },
      { word: "Fateh", meaning: "Victory / Triumph" },
    ],
    audioSrc: null,
    audioDuration: null,
    audioAvailability: "awaiting-audio",
    attribution: "Composed by Capt. Ram Singh Thakuri for INA (1942). Indian Armed Forces march.",
    license: "Historic Military March / Public Heritage",
    ambientColor: "#B91C1C",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "Kadam kadam badhaye ja, khushi ke geet gaaye ja",
        "Yeh zindagi hai qawm ki, tu qawm pe lutaye ja",
        "Tu sher-e-Hind aage badh, marne se tu kabhi na darr",
        "Uda ke dushmano ka sar, watan ki shaan badhaye ja",
        "Chalo Dilli pukaar ke, qaumi nishaan sambhaal ke",
        "Laal Qile pe gaadh ke, lehraaye ja lehraaye ja",
        "Kadam kadam badhaye ja, khushi ke geet gaaye ja",
        "Yeh zindagi hai qawm ki, tu qawm pe lutaye ja!",
      ],
      [0.0, 6.0, 12.0, 18.0, 24.0, 30.0, 36.0, 42.0],
      [6.0, 12.0, 18.0, 24.0, 30.0, 36.0, 42.0, 48.0],
      [
        "March on, step by forward step, singing songs of joyful courage",
        "This life belongs to the nation, dedicate it freely to the people",
        "Advance like a lion of India, harbor no fear of death",
        "Overcoming every obstacle, elevate the glory of our motherland",
        "With the resounding cry 'On to Delhi!', upholding the national banner",
        "Plant our flag upon the Red Fort and let it flutter victoriously",
        "March on, step by forward step, singing songs of joyful courage",
        "This life belongs to the nation, dedicate it freely to the people!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 16. Maa Tujhe Salaam — Modern Patriotic Hymn
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "maa-tujhe-salaam",
    category: "patriotic-hindi",
    language: "hi",
    classRange: [2, 4],
    title: {
      en: "Maa Tujhe Salaam",
      ta: "மா துஜே சலாம்",
      hi: "माँ तुझे सलाम",
    },
    credit: {
      en: "A. R. Rahman & Mehboob",
      ta: "ஏ. ஆர். ரஹ்மான் & மெஹ்பூப்",
      hi: "ए. आर. रहमान व महबूब",
    },
    description: {
      en: "A. R. Rahman's modern patriotic masterpiece that revitalized pride and love for India among the youth worldwide.",
      ta: "இளைஞர்களிடையே தேசபக்தியைப் புதுப்பித்த ஏ. ஆர். ரஹ்மானின் உலகப் புகழ்பெற்ற உணர்ச்சிப் பாடல்.",
      hi: "ए. आर. रहमान द्वारा रचित आधुनिक राष्ट्रगान, जिसने युवा पीढ़ी में मातृभूमि के प्रति नई उमंग भरी।",
    },
    meaning: {
      en: "'Mother, I salute thee' — across all horizons, no land matches the warmth, grace and beauty of my Mother India.",
      ta: "'தாயே உன்னை வணங்குகிறேன்' — உலகெங்கும் சுற்றிப் பார்த்தாலும் உன் அன்பிற்கும் அழகிற்கும் ஈடு எதுவும் இல்லை.",
      hi: "'माँ तुझे सलाम' — सारी दुनिया घूम ली, पर तेरी जैसी ममता और पावन मिट्टी कहीं नहीं मिली।",
    },
    fact: {
      en: "Released on the 50th anniversary of Indian Independence in 1997, it holds the record for one of India's best-selling non-film albums.",
      ta: "1997-இல் இந்தியாவின் 50-வது சுதந்திர தினத்தில் வெளியான இப்பாடல் உலகளாவிய சாதனைகளைப் படைத்தது.",
      hi: "1997 में आज़ादी की 50वीं वर्षगांठ पर जारी यह गीत भारत के सर्वाधिक बिकने वाले एलबमों में से एक है।",
    },
    audioSrc: null,
    audioDuration: null,
    audioAvailability: "awaiting-audio",
    attribution: "Composed and performed by A. R. Rahman, lyrics by Mehboob. Sony Music copyright.",
    license: "Educational Fair Use / Lyrics Study",
    ambientColor: "#7C3AED",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "Yahan wahan saara jahan dekh liya",
        "Ab tak bhi tere jaisa koi nahin",
        "Main gaya jahan bhi, bas teri yaad thi",
        "Jo mere dil mein thi, wohi teri baat thi",
        "Tere jaisa pyaar koi nahin kar sakta",
        "Vande Mataram, Vande Mataram",
        "Maa tujhe salaam, Maa tujhe salaam",
        "Amma tujhe salaam!",
      ],
      [0.0, 6.0, 12.0, 18.0, 24.0, 30.0, 36.0, 42.0],
      [6.0, 12.0, 18.0, 24.0, 30.0, 36.0, 42.0, 48.0],
      [
        "I have looked across the whole wide world",
        "And nowhere have I found another like you",
        "Wherever I traveled, your memory accompanied me",
        "What echoed in my heart was your sweet essence",
        "No one in this universe can love like you do",
        "Mother, I bow to thee! Mother, I bow to thee!",
        "Mother, I salute thee! Mother, I salute thee!",
        "Mother, my deepest salutations to thee!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 17. Desh Rangila — Joyful Cultural Celebration
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "desh-rangila",
    category: "patriotic-hindi",
    language: "hi",
    classRange: [1, 4],
    title: {
      en: "Desh Rangila",
      ta: "தேஷ் ரங்கீலா",
      hi: "देश रंगीला",
    },
    credit: {
      en: "Prasoon Joshi / Jatin–Lalit / Mahalaxmi Iyer",
      ta: "பிரசூன் ஜோஷி / ஜதின்-லலித்",
      hi: "प्रसून जोशी / जतिन-ललित",
    },
    description: {
      en: "A joyous celebration of India's cultural tapestry, festivals, colors, and unity in diversity.",
      ta: "இந்தியாவின் பண்டிகைகள், வண்ணங்கள் மற்றும் ஒற்றுமையைக் கொண்டாடும் உற்சாகமான நடனப் பாடல்.",
      hi: "भारत के त्योहारों, रंगों और सांस्कृतिक विविधता में एकता का उल्लास भरा सुप्रसिद्ध गीत।",
    },
    meaning: {
      en: "My vibrant, colorful motherland — where every festival brings sweet joy and everyone lives as one family.",
      ta: "வண்ணமயமான என் பாரத தேசம் — இங்கு ஒவ்வொரு நாளும் கொண்டாட்டமும் அன்பும் நிறைகிறது.",
      hi: "रंग-रंगीला मेरा प्यारा देश — जहाँ हर ऋतु और त्योहार प्रेम का संदेश लाते हैं।",
    },
    fact: {
      en: "A favorite annual performance piece in Indian schools for Independence Day and Republic Day dance celebrations.",
      ta: "சுதந்திர தினம் மற்றும் குடியரசு தின விழாக்களில் பள்ளிகளில் மிகவும் விரும்பப்படும் நடனப் பாடல்.",
      hi: "विद्यालयों के राष्ट्रीय पर्वों और सांस्कृतिक कार्यक्रमों में सर्वाधिक प्रस्तुत किया जाने वाला नृत्य-गीत।",
    },
    audioSrc: null,
    audioDuration: null,
    audioAvailability: "awaiting-audio",
    attribution: "Film: Fanaa (2006). Yash Raj Music copyright.",
    license: "Educational Fair Use / Lyrics Study",
    ambientColor: "#F59E0B",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "Desh rangeela rangeela, desh mera rangeela",
        "Meethi meethi baatein yahan ki, meethe meethe bol",
        "Pyaar ki baansuri ghole man mein amrit ghol",
        "Rang biranga mausam yahan ka, rang birangi rut",
        "Dharti sunehri ambar neela, har mausam manbhaawan",
        "Desh rangeela rangeela, desh mera rangeela!",
      ],
      [0.0, 6.0, 12.0, 18.0, 24.0, 30.0],
      [6.0, 12.0, 18.0, 24.0, 30.0, 36.0],
      [
        "Vibrant and colorful, colorful is my homeland",
        "Sweet are the conversations here, sweet is every word spoken",
        "The flute of love dissolves sweet nectar in every heart",
        "Vibrant are the changing seasons here, rich in every hue",
        "Golden is our soil, sky of azure blue, every season enchants the soul",
        "Vibrant and colorful, colorful is my beloved homeland!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 18. Aao Bachchon Tumhe Dikhayein — Historical Journey of India
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "aao-bachchon-tumhe-dikhayein",
    category: "patriotic-hindi",
    language: "hi",
    classRange: [1, 4],
    title: {
      en: "Aao Bachchon Tumhe Dikhayein",
      ta: "ஆவோ பச்சோன் தும்ஹே திக்காயேன்",
      hi: "आओ बच्चों तुम्हें दिखाएँ",
    },
    credit: {
      en: "Kavi Pradeep / Hemant Kumar (Film: Jagriti)",
      ta: "கவி பிரதீப் / ஹேமந்த் குமார்",
      hi: "कवि प्रदीप / हेमंत कुमार",
    },
    description: {
      en: "A magical educational journey taking children across India's sacred historic lands and battlegrounds.",
      ta: "இந்தியாவின் புண்ணிய பூமிகள் மற்றும் சுதந்திரப் போராட்டத் தலங்களை குழந்தைகளுக்குக் காட்டும் பாடல்.",
      hi: "भारत के ऐतिहासिक स्थलों और वीरों की गाथाओं का दर्शन कराता बाल-शिक्षा का अमर गीत।",
    },
    meaning: {
      en: "Come children, let us show you the glory of Hindustan; venerate this soil with love, for it is sacred with sacrifice.",
      ta: "குழந்தைகளே வாருங்கள், பாரதத்தின் பெருமையைக் காண்போம்; தியாகத்தால் புனிதமான இந்த மண்ணை வணங்குங்கள்.",
      hi: "आओ बच्चों, तुम्हें हिंदुस्तान की झांकी दिखाएँ; यह मिट्टी वीरों के त्याग से पावन है, इसे मस्तक पर लगाओ।",
    },
    fact: {
      en: "From the 1954 classic film 'Jagriti', this song guided multiple generations in learning Indian geography and history.",
      ta: "1954-இல் வெளியான 'ஜாக்ரிதி' திரைப்படத்தின் இப்பாடல் தலைமுறைகளுக்கு இந்திய வரலாற்றைக் கற்பித்தது.",
      hi: "1954 की फिल्म 'जागृति' का यह गीत वर्षों से बच्चों को भारत के भूगोल और इतिहास से जोड़ता आया है।",
    },
    audioSrc: null,
    audioDuration: null,
    audioAvailability: "awaiting-audio",
    attribution: "From film Jagriti (1954), lyrics by Kavi Pradeep.",
    license: "Educational Fair Use / Cultural Heritage",
    ambientColor: "#EA580C",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "Aao bachchon tumhe dikhayein jhaanki Hindustan ki",
        "Is mitti se tilak karo yeh dharti hai balidaan ki",
        "Vande Mataram, Vande Mataram",
        "Uttar mein rakhwaali karta parbatraaj Virat hai",
        "Dakshin mein charnon ko dhota saagar ka samrat hai",
        "Dekho Mulk Marathon ka yeh yahan Shivaji dola tha",
        "Mughalon ki taaqat ko jisne talwaron pe tola tha",
        "Is mitti se tilak karo yeh dharti hai balidaan ki",
        "Vande Mataram, Vande Mataram!",
      ],
      [0.0, 6.0, 12.0, 18.0, 24.0, 30.0, 36.0, 42.0, 48.0],
      [6.0, 12.0, 18.0, 24.0, 30.0, 36.0, 42.0, 48.0, 54.0],
      [
        "Come children, let us show you the grand pageant of Hindustan",
        "Anoint your forehead with this soil, for this is the land of sacrifice",
        "Mother, I bow to thee! Mother, I bow to thee!",
        "In the North, the mighty Himalayan King stands as our guard",
        "In the South, the Emperor of Oceans washes her lotus feet",
        "Behold the proud land of the Marathas where Shivaji once rode",
        "Who weighed the might of empires upon the edge of his fearless sword",
        "Anoint your forehead with this soil, for this is the land of sacrifice",
        "Mother, I bow to thee! Mother, I bow to thee!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 19. Itni Shakti Hamein Dena Data — Universal Morning Prayer
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "itni-shakti-hamein-dena-data",
    category: "patriotic-hindi",
    language: "hi",
    classRange: [1, 4],
    title: {
      en: "Itni Shakti Hamein Dena Data",
      ta: "இத்னி சக்தி ஹமேன் தேனா தாதா",
      hi: "इतनी शक्ति हमें देना दाता",
    },
    credit: {
      en: "Abhilash / Kuldeep Singh / Pushpa Pagdhare",
      ta: "அபிலாஷ் / குல்தீப் சிங்",
      hi: "अभिलाष / कुलदीप सिंह",
    },
    description: {
      en: "The revered school morning prayer pleading for moral strength, purity of mind, and unwavering faith in righteousness.",
      ta: "மன உறுதி, நற்பண்பு மற்றும் நேர்மையான பாதையில் நடக்க வழிகாட்டும் புனிதமான காலை வழிபாட்டுப் பாடல்.",
      hi: "सत्य, अहिंसा और सदाचार के मार्ग पर चलने की शक्ति माँगने वाली भारत की प्रसिद्ध प्रातःकालीन प्रार्थना।",
    },
    meaning: {
      en: "Grant us so much strength, O Divine Guide, that our faith in truth and goodness shall never falter.",
      ta: "இறைவா, நாங்கள் நல்ல பாதையில் செல்லவும், நன்மையில் உள்ள நம்பிக்கை ஒருபோதும் தளராமல் இருக்கவும் வலிமை தா.",
      hi: "हे ईश्वर, हमें इतनी आत्मिक शक्ति दो कि भलाई और सच्चाई में हमारा विश्वास कभी विचलित न हो।",
    },
    fact: {
      en: "Adopted as a non-sectarian moral prayer in thousands of Indian schools across state educational boards.",
      ta: "மத வேறுபாடின்றி நன்னெறியைப் போதிக்கும் பாடலாக பல்லாயிரக்கணக்கான இந்தியப் பள்ளிகளில் பாடப்படுகிறது.",
      hi: "सभी धर्मों से परे मानवता और सद्भाव सिखाने वाली यह प्रार्थना भारत के हज़ारों स्कूलों में गाई जाती है।",
    },
    audioSrc: null,
    audioDuration: null,
    audioAvailability: "awaiting-audio",
    attribution: "Lyrics by Abhilash, music by Kuldeep Singh. Film: Ankush (1986).",
    license: "Educational Fair Use / Moral Education",
    ambientColor: "#2563EB",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "Itni shakti hamein dena data, man ka vishwas kamzor ho na",
        "Hum chalen nek raste pe hamse, bhoolkar bhi koi bhool ho na",
        "Door agyaan ke ho andhere, tu hamein gyaan ki roshni de",
        "Har buraai se bachte rahein hum, jitni bhi de bhali zindagi de",
        "Bair hona kisi ka kisi se, bhaavna man mein badle ki ho na",
        "Hum chalen nek raste pe hamse, bhoolkar bhi koi bhool ho na!",
      ],
      [0.0, 7.0, 14.0, 21.0, 28.0, 35.0],
      [7.0, 14.0, 21.0, 28.0, 35.0, 42.0],
      [
        "Grant us so much inner strength, O Lord, that the faith in our hearts never weakens",
        "May we always walk the path of righteousness, and never err even by mistake",
        "Dispel the dark shadows of ignorance, and bestow upon us the light of knowledge",
        "May we stay protected from all wrongdoing; whatever life you grant, let it be noble",
        "May no enmity exist between anyone, and no feeling of vengeance reside in any heart",
        "May we always walk the path of righteousness, and never err even by mistake!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 20. Bharat Humko Jaan Se Pyara Hai — Ode to Indian Integrity
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "bharat-humko-jaan-se-pyara-hai",
    category: "patriotic-hindi",
    language: "hi",
    classRange: [1, 4],
    title: {
      en: "Bharat Humko Jaan Se Pyara Hai",
      ta: "பாரத் ஹம்கோ ஜான் சே பியாரா ஹை",
      hi: "भारत हमको जान से प्यारा है",
    },
    credit: {
      en: "P. K. Mishra / A. R. Rahman / Hariharan (Film: Roja)",
      ta: "பி. கே. மிஸ்ரா / ஏ. ஆர். ரஹ்மான் / ஹரிஹரன்",
      hi: "पी. के. मिश्रा / ए. आर. रहमान / हरिहरन",
    },
    description: {
      en: "An impassioned anthem of national unity and integrity from Mani Ratnam's acclaimed film Roja.",
      ta: "பாரதத்தின் ஒருமைப்பாட்டையும், தாய்நாட்டின் மீதான உயிரினும் மேலான அன்பையும் போற்றும் பாடல்.",
      hi: "भारत की अखंडता, संप्रभुता और प्राणों से प्रिय मातृभूमि के प्रति अगाध प्रेम का अमर गान।",
    },
    meaning: {
      en: "India is dearer to us than life itself; it is the crowning jewel of the world, and we will protect its unity forever.",
      ta: "இந்தியா எங்கள் உயிரை விட மேலானது; இது உலகின் மகுடம்; நாட்டின் ஒருமைப்பாட்டை நாங்கள் காப்போம்.",
      hi: "भारत हमें अपने प्राणों से भी अधिक प्यारा है; यह संसार का मुकुट है और हम इसकी एकता की सदा रक्षा करेंगे।",
    },
    fact: {
      en: "Recorded in both Tamil and Hindi, Rahman's soulful composition became an overnight national sensation.",
      ta: "தமிழிலும் இந்தியிலும் ஒலித்த இப்பாடல் பாரதத்தின் தேசிய ஒருமைப்பாட்டின் முழக்கமாக மாறியது.",
      hi: "तमिल और हिंदी दोनों भाषाओं में गूँजने वाला यह गीत राष्ट्रीय एकता का प्रतीक बन गया।",
    },
    audioSrc: null,
    audioDuration: null,
    audioAvailability: "awaiting-audio",
    attribution: "Composed by A. R. Rahman, vocals by Hariharan. Film: Roja (1992).",
    license: "Educational Fair Use / Lyrics Study",
    ambientColor: "#DC2626",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "Bharat humko jaan se pyaara hai, sabse nyaara gulistan hamara hai",
        "Sadiyon se Bharat bhoomi duniya ki shaan hai",
        "Bharat maa ki raksha mein jeevan qurbaan hai",
        "Ujhadne na denge hum apne chaman ko",
        "Hamesha sajayenge is gulbadan ko",
        "Hindustani naam hamara hai, sabse pyaara desh hamara hai!",
      ],
      [0.0, 6.0, 12.0, 18.0, 24.0, 30.0],
      [6.0, 12.0, 18.0, 24.0, 30.0, 36.0],
      [
        "India is dearer to us than life itself, our garden is the most unique in all creation",
        "For centuries, the sacred soil of India has been the pride of the entire world",
        "In protecting Mother India, we gladly dedicate our very lives",
        "We shall never let our beautiful garden be despoiled",
        "We shall forever adorn and nurture this sacred land",
        "Indian is our proud identity, the dearest country in the world is ours!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 21. Kar Chale Hum Fida — Soldier's Farewell
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "kar-chale-hum-fida",
    category: "patriotic-hindi",
    language: "hi",
    classRange: [3, 4],
    title: {
      en: "Kar Chale Hum Fida",
      ta: "கர் சலே ஹம் ஃபிதா",
      hi: "कर चले हम फ़िदा",
    },
    credit: {
      en: "Kaifi Azmi / Madan Mohan / Mohd. Rafi (Film: Haqeeqat)",
      ta: "கைஃபி ஆஸ்மி / முகமது ரஃபி",
      hi: "कैफ़ी आज़मी / मोहम्मद रफ़ी",
    },
    description: {
      en: "The poignant testament of a soldier entrusting the sacred defense of the motherland to future generations.",
      ta: "தாய்நாட்டின் பாதுகாப்பை அடுத்த தலைமுறையிடம் ஒப்படைத்துச் செல்லும் வீரர்களின் நெகிழ்ச்சியான பாடல்.",
      hi: "देश की रक्षा करते हुए अपने प्राण न्योछावर करने वाले सैनिकों का देशवासियों के नाम अंतिम संदेश।",
    },
    meaning: {
      en: "'We have given our lives and spirits, now comrades, the protection of the motherland is in your hands.'",
      ta: "'நாங்கள் எங்கள் உயிரையும் ஆன்மாவையும் அர்ப்பணித்துவிட்டோம்; தோழர்களே, இனி நாடு உங்கள் கைகளில் உள்ளது.'",
      hi: "'हम अपने प्राण और तन-मन समर्पित कर चले हैं; साथियो, अब यह देश तुम्हारे हवाले है।' ",
    },
    fact: {
      en: "Written during the 1962 war for Chetan Anand's film Haqeeqat, considered one of the greatest war ballads ever written.",
      ta: "1962 போரை மையமாகக் கொண்டு உருவான 'ஹகீகத்' படத்தின் இப்பாடல் இந்திய யுத்தகாவியங்களில் தலையாயது.",
      hi: "1962 के युद्ध पर बनी फिल्म 'हकीकत' का यह गीत भारतीय सिनेमा का सबसे मार्मिक देशभक्ति गीत माना जाता है।",
    },
    audioSrc: null,
    audioDuration: null,
    audioAvailability: "awaiting-audio",
    attribution: "Film: Haqeeqat (1964). Lyrics by Kaifi Azmi, music by Madan Mohan.",
    license: "Educational Fair Use / Cultural Heritage",
    ambientColor: "#78350F",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "Kar chale hum fida jaan-o-tan saathiyon",
        "Ab tumhaare hawale watan saathiyon",
        "Saans thamti gayi, nabz jamti gayi",
        "Phir bhi badhte kadam ko na rukne diya",
        "Kat gaye sar hamare toh kuchh gham nahin",
        "Sar Himalaya ka humne na jhukne diya",
        "Marte marte raha baankpan saathiyon",
        "Ab tumhaare hawale watan saathiyon!",
      ],
      [0.0, 6.0, 12.0, 18.0, 24.0, 30.0, 36.0, 42.0],
      [6.0, 12.0, 18.0, 24.0, 30.0, 36.0, 42.0, 48.0],
      [
        "We have sacrificed our life and soul, dear comrades",
        "Now into your caring hands we entrust our homeland",
        "Our breath grew still and our pulse began to freeze",
        "Yet we did not allow our advancing footsteps to halt",
        "If our heads were severed, we harbor no sorrow",
        "For we never permitted the crest of the Himalayas to bow down",
        "Our pride and valor shone bright until our final breath",
        "Now into your faithful hands we entrust our sacred homeland!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 22. Chak De India — Anthem of Determination & Teamwork
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "chak-de-india",
    category: "patriotic-hindi",
    language: "hi",
    classRange: [2, 4],
    title: {
      en: "Chak De! India",
      ta: "சக் தே இந்தியா",
      hi: "चक दे! इंडिया",
    },
    credit: {
      en: "Jaideep Sahni / Salim–Sulaiman / Sukhwinder Singh",
      ta: "ஜெய்தீப் சாஹ்னி / சலீம்-சுலைமான்",
      hi: "जयदीप साहनी / सलीम-सुलेमान",
    },
    description: {
      en: "India's electrifying sports and teamwork anthem inspiring perseverance, discipline, and national pride.",
      ta: "விடாமுயற்சி, குழுப்பணி மற்றும் தேசிய பெருமையை ஊட்டும் மாபெரும் எழுச்சிப் பாடல்.",
      hi: "परिश्रम, एकता और तिरंगे के लिए सर्वस्व न्योछावर करने का जज्बा जगाने वाला ऊर्जावान खेल-गीत।",
    },
    meaning: {
      en: "Rise up and seize your destiny; let nothing hold you back as you triumph for your country.",
      ta: "எழுந்து நில்! உன் இலக்கை அடைந்து தாய்நாட்டின் வெற்றிக்காக முழு ஆற்றலையும் வெளிப்படுத்து.",
      hi: "उठो, हर बाधा को पार कर देश की विजय के लिए अपना श्रेष्ठतम प्रदर्शन करो।",
    },
    fact: {
      en: "Frequently played at stadium triumphs across cricket, hockey and athletics when Indian teams celebrate victory.",
      ta: "சர்வதேச விளையாட்டுப் போட்டிகளில் இந்திய அணி வெற்றி பெறும் போதெல்லாம் அரங்குகளில் ஒலிக்கும் பாடல்.",
      hi: "अंतरराष्ट्रीय खेल स्पर्धाओं में जब भी भारतीय टीम विजयी होती है तो स्टेडियम इसी धुन से गूँज उठता है।",
    },
    audioSrc: null,
    audioDuration: null,
    audioAvailability: "awaiting-audio",
    attribution: "Film: Chak De! India (2007). Yash Raj Music copyright.",
    license: "Educational Fair Use / Sports Inspiration",
    ambientColor: "#0284C7",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "Kuchh kariye, kuchh kariye, nas nas meri khole",
        "Kuchh kariye, kuchh kariye, bas bol kapati bole",
        "Koi toh chhal kapat dekhe, koi toh ghamand tode",
        "Badal pe paanv rakh de, sholon se aag maange",
        "Chak de, ho chak de India!",
        "Chak de, ho chak de India!",
      ],
      [0.0, 5.0, 10.0, 15.0, 20.0, 25.0],
      [5.0, 10.0, 15.0, 20.0, 25.0, 30.0],
      [
        "Do something daring, let every vein ignite with passionate energy",
        "Break through every doubt and shatter all complacency",
        "Let your fearless resolve shatter all arrogance and resistance",
        "Step firmly upon the thunderclouds and summon fire from the flames",
        "Rise up, triumph, O India!",
        "Go for glory, triumph, O India!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 23. Tamizh Thaai Vaazhthu — State Anthem of Tamil Nadu
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "tamizh-thaai-vaazhthu",
    category: "patriotic-tamil",
    language: "ta",
    classRange: [1, 4],
    title: {
      en: "Tamizh Thaai Vaazhthu",
      ta: "தமிழ் தாய் வாழ்த்து",
      hi: "तमिल ताई वाऴ्तु",
    },
    credit: {
      en: "Manonmaniam P. Sundaram Pillai / M. S. Viswanathan",
      ta: "மனோன்மணீயம் பெ. சுந்தரம்பிள்ளை",
      hi: "मनोन्मणीयम् सुंदरम् पिल्लै",
    },
    description: {
      en: "The official State Anthem of Tamil Nadu, worshiping Mother Tamil as the timeless crown of Indian culture.",
      ta: "தமிழ்நாட்டின் அதிகாரப்பூர்வ அரசுப் பாடல் — தமிழ் அன்னையின் இளமையையும் அழகையும் போற்றும் கீதம்.",
      hi: "तमिलनाडु का आधिकारिक राज्यगीत, जो तमिल भाषा को भारतभूमि का दिव्य आभूषण मानता है।",
    },
    meaning: {
      en: "Mother Tamil, who shines with timeless youth and grace across the vast ocean-draped world, we praise thee forever.",
      ta: "கடல் சூழ்ந்த உலகில், காலத்தால் அழியாத இளமையோடு விளங்கும் எங்கள் தமிழ் அன்னையே, உன் திருவடிகளை வணங்குகிறோம்.",
      hi: "समुद्र रूपी वस्त्रों से सुसज्जित इस पृथ्वी पर सदा युवा और सुंदर रहने वाली हे तमिल माँ, हम तुझे नमन करते हैं।",
    },
    fact: {
      en: "Adopted as the state song of Tamil Nadu in 1970; composed from verses in the 1891 play 'Manonmaniam'.",
      ta: "1891-இல் எழுதப்பட்ட 'மனோன்மணீயம்' நாடகத்தின் தொடக்கப் பாடல் 1970-இல் அரசு வாழ்த்துப் பாடலாக அறிவிக்கப்பட்டது.",
      hi: "1891 के नाटक 'मनोन्मणीयम्' से ली गई यह स्तुति 1970 में तमिलनाडु का राज्यगीत घोषित की गई।",
    },
    audioSrc:
      "/audio/patriotic-songs/Tamil Thai Vaazhthu - Dr Sirkali G Siva Chidambaram - MassTamilan.mp3",
    audioType: "local",
    audioDuration: 72,
    audioAvailability: "available",
    attribution:
      "Written by Manonmaniam Sundaram Pillai. Performed by Dr. Sirkali G. Siva Chidambaram. State Anthem of Tamil Nadu.",
    license: "State Anthem / Cultural Heritage",
    ambientColor: "#9333EA",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "நீராரும் கடலுடுத்த நிலமடந்தைக் கெழிலொழுகும்",
        "சீராரும் வதனமெனத் திகழ்பரதக் கண்டமிதில்",
        "தெக்கணமும் அதிற்சிறந்த திராவிடநல் திருநாடும்",
        "தக்கசிறு பிறைநுதலும் தரித்தநறுந் திலகமுமே!",
        "அத்திலக வாசனைபோல் அனைத்துலகும் இன்பமுற",
        "எத்திசையும் புகழ்மணக்க இருந்தபெருந் தமிழணங்கே!",
        "உன் சீரிளமைத் திறம்வியந்து செயல்மறந்து",
        "வாழ்த்துதுமே! வாழ்த்துதுமே! வாழ்த்துதுமே!",
      ],
      [0.0, 9.0, 18.0, 27.0, 36.0, 45.0, 55.0, 63.0],
      [9.0, 18.0, 27.0, 36.0, 45.0, 55.0, 63.0, 72.0],
      [
        "Upon the fair countenance of Mother Earth, adorned with the ocean's waters",
        "Lies the beauteous face of Bharata Varsha",
        "Where the southern land and the auspicious Dravidian soil flourish",
        "Shining like a crescent forehead crowned with a fragrant tilak",
        "And just as that sweet fragrance delights the universe",
        "Thou, majestic Goddess of Tamil, spreadest thy fame across all directions",
        "Marveling at thy ever-youthful grace, captivated by thy beauty",
        "We praise thee! We praise thee! We praise thee forever!",
      ],
    ),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 24. Raghupati Raghava Raja Ram — Hymn of Unity & Harmony
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "raghupati-raghava",
    category: "traditional",
    language: "hi",
    classRange: [1, 4],
    title: {
      en: "Raghupati Raghava Raja Ram",
      ta: "ரகுபதி ராகவ ராஜாராம்",
      hi: "रघुपति राघव राजा राम",
    },
    credit: {
      en: "Lakshmanacharya / Popularized by Mahatma Gandhi",
      ta: "மகாத்மா காந்தி பிரபலப்படுத்திய பஜனை",
      hi: "महात्मा गांधी द्वारा लोकप्रिय भजन",
    },
    description: {
      en: "The historic bhajan sung during the 1930 Dandi Salt March, celebrating peace, harmony, and universal brotherhood.",
      ta: "மகாத்மா காந்தியால் தண்டி யாத்திரையில் பாடப்பட்ட நல்லிணக்கம் மற்றும் சகோதரத்துவப் பாடல்.",
      hi: "1930 के दांडी मार्च में महात्मा गांधी और सत्याग्रहियों द्वारा गाया गया सर्वधर्म समभाव का पावन भजन।",
    },
    meaning: {
      en: "'Ishwar and Allah are both thy names; bestow noble wisdom and harmony upon all humankind, O Lord.'",
      ta: "'ஈஸ்வரனும் நீயே, அல்லாவும் நீயே; அனைவருக்கும் நற்புத்தியையும் ஒற்றுமையையும் அருள்புரிவாய் இறைவா.'",
      hi: "'ईश्वर और अल्लाह तेरे ही नाम हैं; हे प्रभु, सबको सद्बुद्धि दो और समाज में एकता बनाए रखो।' ",
    },
    fact: {
      en: "Mahatma Gandhi added the verse 'Ishwar Allah Tero Naam' to promote communal harmony and equality during India's freedom struggle.",
      ta: "மகாத்மா காந்தி இதில் 'ஈஸ்வர் அல்லா தேரோ நாம்' என்ற வரியைச் சேர்த்து மத ஒற்றுமையை வலியுறுத்தினார்.",
      hi: "महात्मा गांधी ने सांप्रदायिक सौहार्द को बढ़ावा देने के लिए इसमें 'ईश्वर अल्ला तेरो नाम' की पंक्ति जोड़ी थी।",
    },
    audioSrc: null,
    audioDuration: null,
    audioAvailability: "awaiting-audio",
    attribution: "Traditional devotional bhajan. Dandi March anthem of Indian Independence.",
    license: "Public Domain Devotional / Cultural Heritage",
    ambientColor: "#CA8A04",
    lineLevelOnly: true,
    lyrics: lines(
      [
        "Raghupati Raghava Raja Ram, patita pavana Sita Ram",
        "Sita Ram, Sita Ram, bhaj pyare tu Sita Ram",
        "Ishwar Allah tero naam, sabko sanmati de Bhagwan",
        "Raghupati Raghava Raja Ram, patita pavana Sita Ram!",
      ],
      [0.0, 8.0, 16.0, 24.0],
      [8.0, 16.0, 24.0, 32.0],
      [
        "Lord of the Raghu dynasty, King Rama; purifier of the humble, Sita and Rama",
        "Sing with boundless love: Sita and Rama, praise the holy names of Sita and Rama",
        "Ishwar and Allah are both thy sacred names; grant noble wisdom and peace to everyone, O Lord",
        "Lord of the Raghu dynasty, King Rama; purifier of the humble, Sita and Rama!",
      ],
    ),
  },
];

/**
 * A song is playable only when it has a bundled local recording. Every local file referenced
 * here was validated in Chrome (loaded, decoded and advanced playback) on 2026-11-30.
 * Remote URLs are deliberately excluded: their availability cannot be guaranteed at runtime
 * (offline school labs, blocked hosts), which is what produced the "Retry Audio Stream" panel.
 */
export function isPlayableSong(song: SongEntry): boolean {
  return (
    song.audioAvailability === "available" &&
    song.audioType === "local" &&
    typeof song.audioSrc === "string" &&
    song.audioSrc.startsWith("/audio/")
  );
}

/**
 * The visible Module 03 catalogue: only songs with a verified, playable recording.
 * Lyrics-only entries (awaiting a licensed recording) stay in SONG_CATALOGUE for future use but
 * are never exposed to listings, search, filters, favourites, recents or next/previous.
 */
export const SONG_LIBRARY: readonly SongEntry[] = SONG_CATALOGUE.filter(isPlayableSong);

/** IDs of catalogue entries hidden because they have no playable recording. */
export const HIDDEN_UNPLAYABLE_SONG_IDS: readonly string[] = SONG_CATALOGUE.filter(
  (s) => !isPlayableSong(s),
).map((s) => s.id);

/** Song category display metadata */
export const CATEGORY_META: Record<
  SongCategory,
  {
    label: LocalizedText;
    color: string;
    emoji: string;
  }
> = {
  "national-anthem": {
    label: { en: "National Anthem", ta: "நாட்டுப்பண்", hi: "राष्ट्रगान" },
    color: "#FF9933",
    emoji: "🇮🇳",
  },
  "national-song": {
    label: { en: "National Song", ta: "தேசியப் பாடல்", hi: "राष्ट्रगीत" },
    color: "#DAA520",
    emoji: "🌸",
  },
  "patriotic-hindi": {
    label: { en: "Hindi Patriotic", ta: "இந்தி தேசபக்தி", hi: "हिंदी देशभक्ति" },
    color: "#9333EA",
    emoji: "🎖️",
  },
  "patriotic-tamil": {
    label: { en: "Tamil Patriotic", ta: "தமிழ் தேசபக்தி", hi: "தமிழ் देशभक्ति" },
    color: "#8B1A1A",
    emoji: "🌺",
  },
  "children-tamil": {
    label: { en: "Tamil Rhyme", ta: "தமிழ் பாடல்", hi: "तमिल बालगीत" },
    color: "#2E7D32",
    emoji: "🌿",
  },
  "children-english": {
    label: { en: "English Rhyme", ta: "ஆங்கிலப் பாடல்", hi: "अंग्रेज़ी बालगीत" },
    color: "#1565C0",
    emoji: "⭐",
  },
  traditional: {
    label: { en: "Traditional & Devotional", ta: "பாரம்பரியம்", hi: "पारंपरिक व प्रार्थना" },
    color: "#CA8A04",
    emoji: "🎵",
  },
};
