import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { SONG_LIBRARY, CATEGORY_META, HIDDEN_UNPLAYABLE_SONG_IDS, isPlayableSong } from "./songs-data";
import { filterSongs } from "./song-filters";
import { fmtTime } from "./use-music-player";
import { getVinylVariant } from "./vinyl-record";

const VERIFIED_PLAYABLE_IDS = [
  "jana-gana-mana",
  "vande-mataram",
  "senthamizh-naadu",
  "aaduvome-pallu-paaduvome",
  "odi-vilayaadu-paappa",
  "nila-nila-odi-vaa",
  "twinkle-twinkle",
  "wheels-on-the-bus",
  "if-youre-happy",
  "sare-jahan-se-achha",
  "tamizh-thaai-vaazhthu",
];

describe("Song Library Data Validation", () => {
  it("exposes only the 11 songs with verified playable recordings", () => {
    expect(SONG_LIBRARY.map((s) => s.id).sort()).toEqual([...VERIFIED_PLAYABLE_IDS].sort());
  });

  it("has unique IDs for every song", () => {
    const ids = SONG_LIBRARY.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("contains valid metadata for all songs", () => {
    for (const song of SONG_LIBRARY) {
      expect(song.id).toBeTruthy();
      expect(song.title.en).toBeTruthy();
      expect(song.title.ta).toBeTruthy();
      expect(song.title.hi).toBeTruthy();
      expect(song.credit.en).toBeTruthy();
      expect(song.description.en).toBeTruthy();
      expect(song.meaning.en).toBeTruthy();
      expect(song.fact.en).toBeTruthy();
      expect(song.lyrics.length).toBeGreaterThan(0);
      expect(song.classRange[0]).toBeLessThanOrEqual(song.classRange[1]);
      expect(CATEGORY_META[song.category]).toBeDefined();
    }
  });

  it("every visible song has a bundled local audio file that exists on disk", () => {
    for (const song of SONG_LIBRARY) {
      expect(isPlayableSong(song)).toBe(true);
      expect(song.audioType).toBe("local");
      expect(song.audioAvailability).toBe("available");
      expect(song.audioDuration).toBeGreaterThan(0);
      const file = join(process.cwd(), "public", song.audioSrc!);
      expect(existsSync(file), `${song.id} -> ${file}`).toBe(true);
    }
  });

  it("never exposes remote or missing audio sources", () => {
    expect(SONG_LIBRARY.some((s) => s.audioSrc === null)).toBe(false);
    expect(SONG_LIBRARY.some((s) => s.audioSrc!.startsWith("http"))).toBe(false);
    expect(HIDDEN_UNPLAYABLE_SONG_IDS).toContain("ae-mere-watan-ke-logon");
    for (const id of HIDDEN_UNPLAYABLE_SONG_IDS) {
      expect(SONG_LIBRARY.some((s) => s.id === id)).toBe(false);
    }
  });

  it("lyric timestamps never exceed the recording duration", () => {
    for (const song of SONG_LIBRARY) {
      for (const line of song.lyrics) {
        if (line.start !== null) expect(line.start).toBeLessThanOrEqual(song.audioDuration! + 1);
      }
    }
  });
});

describe("Song Filtering Logic", () => {
  it("filters songs by category", () => {
    const patrioticTamil = filterSongs(
      SONG_LIBRARY,
      { search: "", category: "patriotic-tamil", language: "all", special: "none" },
      "en",
    );
    expect(patrioticTamil.every((s) => s.category === "patriotic-tamil")).toBe(true);
    expect(patrioticTamil.length).toBeGreaterThan(0);
  });

  it("filters songs by language", () => {
    const tamil = filterSongs(
      SONG_LIBRARY,
      { search: "", category: "all", language: "ta", special: "none" },
      "en",
    );
    expect(tamil.every((s) => s.language === "ta")).toBe(true);
    expect(tamil.length).toBe(5);

    const hindi = filterSongs(
      SONG_LIBRARY,
      { search: "", category: "all", language: "hi", special: "none" },
      "en",
    );
    expect(hindi.every((s) => s.language === "hi")).toBe(true);
    expect(hindi.length).toBeGreaterThan(0);
  });

  it("search cannot surface hidden lyrics-only songs", () => {
    const res = filterSongs(
      SONG_LIBRARY,
      { search: "Watan", category: "all", language: "all", special: "none" },
      "en",
    );
    expect(res.some((s) => s.id === "ae-mere-watan-ke-logon")).toBe(false);
  });

  it("filters songs by search query matching title or lyrics", () => {
    const resultTagore = filterSongs(
      SONG_LIBRARY,
      { search: "Tagore", category: "all", language: "all", special: "none" },
      "en",
    );
    expect(resultTagore.some((s) => s.id === "jana-gana-mana")).toBe(true);

    const resultSareJahan = filterSongs(
      SONG_LIBRARY,
      { search: "Hindositān", category: "all", language: "all", special: "none" },
      "en",
    );
    expect(resultSareJahan.some((s) => s.id === "sare-jahan-se-achha")).toBe(true);
  });

  it("filters songs by special filters (playable audio and favourites)", () => {
    const playable = filterSongs(
      SONG_LIBRARY,
      { search: "", category: "all", language: "all", special: "available-audio" },
      "en",
    );
    expect(playable.length).toBe(11);

    const favSet = new Set(["jana-gana-mana", "vande-mataram", "ae-mere-watan-ke-logon"]);
    const favs = filterSongs(
      SONG_LIBRARY,
      { search: "", category: "all", language: "all", special: "favourites" },
      "en",
      favSet,
    );
    // A stale favourite pointing at a hidden song is ignored.
    expect(favs.map((s) => s.id).sort()).toEqual(["jana-gana-mana", "vande-mataram"]);
  });
});

describe("Audio Utilities & Helpers", () => {
  it("formats time seconds to MM:SS string correctly", () => {
    expect(fmtTime(0)).toBe("0:00");
    expect(fmtTime(9)).toBe("0:09");
    expect(fmtTime(52)).toBe("0:52");
    expect(fmtTime(65)).toBe("1:05");
    expect(fmtTime(185)).toBe("3:05");
    expect(fmtTime(-5)).toBe("0:00");
    expect(fmtTime(null)).toBe("0:00");
    expect(fmtTime(undefined)).toBe("0:00");
  });

  it("determines vinyl artwork variant from category", () => {
    expect(getVinylVariant("national-anthem")).toBe("patriotic");
    expect(getVinylVariant("national-song")).toBe("patriotic");
    expect(getVinylVariant("patriotic-hindi")).toBe("patriotic");
    expect(getVinylVariant("patriotic-tamil")).toBe("tamil");
    expect(getVinylVariant("children-tamil")).toBe("tamil");
    expect(getVinylVariant("children-english")).toBe("english");
    expect(getVinylVariant("traditional")).toBe("default");
  });
});
