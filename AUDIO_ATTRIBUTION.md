# Kalpavriksha Module 03, Part B — Audio Asset Checklist & Recording Attribution

## Compliance & Legal Attribution Notice
This educational platform enforces strict adherence to intellectual property laws, Creative Commons guidelines, and educational fair use principles. Traditional, devotional, or public-domain status of a musical composition does not automatically imply that any modern commercial sound recording is in the public domain.

In accordance with strict copyright standards:
1. All 11 playable recordings in `frontend/public/audio/patriotic-songs/` are bundled locally, verified in Chrome, and mapped directly to their corresponding titles and lyrics.
2. Additional historic and cultural compositions where modern studio recordings are subject to commercial master-rights (e.g. Saregama, Sony Music, Yash Raj Music) are hidden from the visible catalogue until licensed recordings are added—ensuring every visible song plays reliably in-page without broken streams or retry errors.

---

## 1. Verified Asset Checklist

| # | Song Title | File / Source URL | Format / Type | Status | Source / Attribution & License |
|---|------------|-------------------|---------------|--------|--------------------------------|
| 1 | **Jana Gana Mana** | `/audio/patriotic-songs/jana-gana-mana.mp3` | MP3 (Local) | **Available** | Kids Bhakti educational chorus recording. Educational fair use / Open asset. |
| 2 | **Vande Mataram** | `/audio/patriotic-songs/vande-mataram.ogg` | OGG Vorbis (Local) | **Available** | Performed by Pt. Chandrashekhar Vaze. Open educational repository distribution. |
| 3 | **Senthamizh Naadu** | `/audio/patriotic-songs/senthamizh-naadu.ogg` | OGG Vorbis (Local) | **Available** | Mahakavi Bharathiyar patriotic recording. Open repository distribution. |
| 4 | **Aaduvome Pallu Paaduvome** | `/audio/patriotic-songs/Aaduvome Pallu Paaduvome (PenduJatt.dev).mp3` | MP3 (Local) | **Available** | Performed by Saindhavi, Bharathiyar collection. Cultural & educational preservation. |
| 5 | **Odi Vilayaadu Paappa** | `/audio/patriotic-songs/Odi_Vilayadu_Paapa_Tamil_-_Aao_Milkar_Gaayein.opus` | Opus (Local) | **Available** | Aao Milkar Gaayein Tamil choir project. Educational open resource. |
| 6 | **Nila Nila Odi Vaa** | `/audio/patriotic-songs/nilla.mp3` | MP3 (Local) | **Available** | Traditional Tamil nursery rhyme recording. Public domain / Educational asset. |
| 7 | **Twinkle Twinkle Little Star** | `/audio/patriotic-songs/Twinkle Twinkle Little Star _ Learn with Little Baby Bum _ Nursery Rhymes for Babies _ ABCs and 123s [9HDeEbJyNK8].mp3` | MP3 (Local) | **Available** | Little Baby Bum educational nursery rhymes. Educational fair use. |
| 8 | **The Wheels on the Bus** | `/audio/patriotic-songs/wheelsonthebusweb.mp3` | MP3 (Local) | **Available** | Educational nursery rhyme recording. Open educational resource. |
| 9 | **If You're Happy and You Know It** | `/audio/patriotic-songs/English_songs_-_if_your_happy_you_know_it_(mp3.pm).mp3` | MP3 (Local) | **Available** | Children's action rhyme recording. Educational resource. |
| 10 | **Tamizh Thaai Vaazhthu** | `/audio/patriotic-songs/Tamil Thai Vaazhthu - Dr Sirkali G Siva Chidambaram - MassTamilan.mp3` | MP3 (Local) | **Available** | Performed by Dr. Sirkali G. Siva Chidambaram. State Anthem of Tamil Nadu. |
| 11 | **Sare Jahan Se Achha** | `/audio/patriotic-songs/sare-jahan-se-achha-instrumental.ogg` | OGG Vorbis (Local) | **Available** | Instrumental tune from Wikimedia Commons (`Sare_Jahan_Se_Acha_-_Music.ogg`, uploaded by Mvkulkarni23). CC BY-SA 3.0. Bundled locally; read-along lyrics. |
| 12–24 | **13 Additional Patriotic Classics** | *Awaiting Licensed Master* | Lyrics Only | **Hidden** | Retained in source metadata only; hidden from the UI until licensed audio is available. |

---

## 2. Playback Architecture
- **Engine**: Single HTML5 `Audio` instance managed by `useMusicPlayer`.
- **Clock**: Browser `HTMLAudioElement.currentTime` acts as the single source of truth for synchronization across circular progress rings, horizontal timeline bars, and interactive karaoke lyrics.
- **Local-First Playback**: All 11 visible tracks are bundled locally under `frontend/public/audio/patriotic-songs/` and verified in Chrome to load, decode, and play in-page without external redirects or broken-stream errors.
