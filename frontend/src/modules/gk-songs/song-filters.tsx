"use client";

/**
 * SongFilters — Category, language, audio status, favorites, and keyword search.
 */

import {
  MagnifyingGlass,
  X,
  Heart,
  ClockCounterClockwise,
} from "@phosphor-icons/react/ssr";
import type { Locale } from "@/lib/i18n";
import type { SongCategory, SongLanguage, SongEntry } from "./songs-data";
import { CATEGORY_META, SONG_LIBRARY } from "./songs-data";

export type SpecialFilter = "none" | "favourites" | "recent" | "available-audio";

export type FilterState = {
  search: string;
  category: SongCategory | "all";
  language: SongLanguage | "all";
  special?: SpecialFilter;
};

interface SongFiltersProps {
  filters: FilterState;
  onChange: (f: FilterState) => void;
  locale: Locale;
  favouritesCount?: number;
  recentCount?: number;
}

const LANGUAGE_LABELS: Record<SongLanguage | "all", Record<string, string>> = {
  all: { en: "All", ta: "அனைத்தும்", hi: "सभी" },
  hi: { en: "Hindi", ta: "இந்தி", hi: "हिंदी" },
  ta: { en: "Tamil", ta: "தமிழ்", hi: "तमिल" },
  en: { en: "English", ta: "ஆங்கிலம்", hi: "अंग्रेज़ी" },
};

const ALL_CATEGORIES: SongCategory[] = [
  "national-anthem",
  "national-song",
  "patriotic-hindi",
  "patriotic-tamil",
  "children-tamil",
  "children-english",
  "traditional",
];

/** Only offer categories that contain at least one playable song, so no pill leads to an empty list. */
const CATEGORIES: Array<SongCategory | "all"> = [
  "all",
  ...ALL_CATEGORIES.filter((c) => SONG_LIBRARY.some((s) => s.category === c)),
];

/** Only offer languages that contain at least one playable song. */
const LANGUAGES = (["all", "hi", "ta", "en"] as const).filter(
  (l) => l === "all" || SONG_LIBRARY.some((s) => s.language === l),
);

export function SongFilters({
  filters,
  onChange,
  locale,
  favouritesCount = 0,
  recentCount = 0,
}: SongFiltersProps) {
  const isTa = locale === "ta";
  const isHi = (locale as string) === "hi";
  const placeholder = isTa
    ? "பாடல், கவிஞர் தேடு…"
    : isHi
      ? "गीत या कवि खोजें…"
      : "Search by title, composer, lyrics…";
  const allLabel = isTa ? "அனைத்தும்" : isHi ? "सभी" : "All Categories";

  const activeSpecial = filters.special ?? "none";

  const toggleSpecial = (type: SpecialFilter) => {
    onChange({
      ...filters,
      special: activeSpecial === type ? "none" : type,
    });
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Search Bar */}
      <div className="relative">
        <MagnifyingGlass
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35"
        />
        <input
          type="search"
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          placeholder={placeholder}
          aria-label={placeholder}
          className="w-full rounded-2xl border border-white/10 bg-white/[0.04] py-2.5 pl-10 pr-10 text-[13px] text-white placeholder:text-white/30 focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/30"
        />
        {filters.search && (
          <button
            type="button"
            onClick={() => onChange({ ...filters, search: "" })}
            aria-label="Clear search"
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* Quick Pills: Favourites, Recent. (Every listed song has playable audio, so the
          former "Playable Audio" pill is no longer needed.) */}
      <div className="flex flex-wrap items-center gap-1.5">

        <button
          type="button"
          onClick={() => toggleSpecial("favourites")}
          aria-pressed={activeSpecial === "favourites"}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10.5px] transition-all ${
            activeSpecial === "favourites"
              ? "border-pink-500/50 bg-pink-500/20 text-pink-200"
              : "border-white/10 bg-white/[0.03] text-white/50 hover:border-white/20 hover:text-white"
          }`}
        >
          <Heart size={13} weight={activeSpecial === "favourites" ? "fill" : "regular"} />
          <span>
            {isTa ? "விருப்பமானவை" : isHi ? "पसंदीदा" : "Favorites"}
            {favouritesCount > 0 && ` (${favouritesCount})`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => toggleSpecial("recent")}
          aria-pressed={activeSpecial === "recent"}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10.5px] transition-all ${
            activeSpecial === "recent"
              ? "border-amber-500/50 bg-amber-500/20 text-amber-200"
              : "border-white/10 bg-white/[0.03] text-white/50 hover:border-white/20 hover:text-white"
          }`}
        >
          <ClockCounterClockwise size={13} />
          <span>
            {isTa ? "அண்மையில்" : isHi ? "हाल ही में" : "Recent"}
            {recentCount > 0 && ` (${recentCount})`}
          </span>
        </button>
      </div>

      {/* Language filter pills */}
      <div className="flex items-center gap-1.5">
        <span className="font-mono text-[10px] uppercase tracking-wider text-white/35 mr-1">
          {isTa ? "மொழி:" : isHi ? "भाषा:" : "Lang:"}
        </span>
        {LANGUAGES.map((lang) => {
          const isActive = filters.language === lang;
          return (
            <button
              key={lang}
              type="button"
              onClick={() => onChange({ ...filters, language: lang })}
              aria-pressed={isActive}
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] transition-all ${
                isActive
                  ? "border-violet-500 bg-violet-600 text-white"
                  : "border-white/10 bg-transparent text-white/45 hover:border-white/20 hover:text-white"
              }`}
            >
              {LANGUAGE_LABELS[lang][locale] ?? LANGUAGE_LABELS[lang].en}
            </button>
          );
        })}
      </div>

      {/* Category filter pills */}
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {CATEGORIES.map((cat) => {
          const isActive = filters.category === cat;
          const meta = cat !== "all" ? CATEGORY_META[cat] : null;
          const label =
            cat === "all" ? allLabel : (meta?.label[locale] ?? meta?.label.en ?? cat);

          return (
            <button
              key={cat}
              type="button"
              onClick={() => onChange({ ...filters, category: cat })}
              aria-pressed={isActive}
              className="rounded-full border px-3 py-1 font-mono text-[11px] transition-all"
              style={
                isActive
                  ? {
                      background: meta?.color ?? "#c084fc",
                      color: "#fff",
                      borderColor: "transparent",
                      boxShadow: `0 2px 10px ${meta?.color ?? "#c084fc"}44`,
                    }
                  : {
                      background: "transparent",
                      color: "rgba(255,255,255,0.45)",
                      borderColor: "rgba(255,255,255,0.1)",
                    }
              }
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function normalizeForSearch(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[ṉṅñ]/g, "n")
    .replace(/[ṭ]/g, "t")
    .replace(/[ḍ]/g, "d")
    .replace(/[ṣś]/g, "s")
    .replace(/[ṟ]/g, "r")
    .replace(/[ḻ]/g, "l");
}

/** Filter the song library with all criteria */
export function filterSongs(
  songs: readonly SongEntry[],
  filters: FilterState,
  locale: Locale,
  favourites: Set<string> = new Set(),
  recentSongIds: readonly string[] = [],
): SongEntry[] {
  const q = normalizeForSearch(filters.search.trim());
  const special = filters.special ?? "none";

  return songs.filter((s) => {
    // Special filters
    if (special === "favourites" && !favourites.has(s.id)) return false;
    if (special === "recent" && !recentSongIds.includes(s.id)) return false;
    if (special === "available-audio" && !s.audioSrc) return false;

    // Category and Language
    if (filters.category !== "all" && s.category !== filters.category) return false;
    if (filters.language !== "all" && s.language !== filters.language) return false;

    // Search query
    if (q) {
      const titleEn = normalizeForSearch(s.title.en ?? "");
      const titleTa = s.title.ta ?? "";
      const titleHi = s.title.hi ?? "";
      const altTitle = normalizeForSearch(s.altTitle ?? "");
      const credit = normalizeForSearch(s.credit[locale] ?? s.credit.en ?? "");
      const matchLyrics = s.lyrics.some((l) => normalizeForSearch(l.text).includes(q) || l.text.includes(q));

      const matches =
        titleEn.includes(q) ||
        titleTa.includes(q) ||
        titleHi.includes(q) ||
        altTitle.includes(q) ||
        credit.includes(q) ||
        matchLyrics;

      if (!matches) return false;
    }
    return true;
  });
}
