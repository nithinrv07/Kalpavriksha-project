"use client";

/**
 * SongCard — Individual song item in the Kalpavriksha library.
 * Features:
 * - Dynamic equalizer bars when playing.
 * - Language badge (HI / TA / EN).
 * - Category badge with color coding.
 * - Audio availability indicator (Duration badge if audio is available, or Lyrics Study badge).
 * - Completed status badge.
 */

import { CheckCircle, MusicNotes, SpeakerHigh, BookOpen } from "@phosphor-icons/react/ssr";
import type { SongEntry } from "./songs-data";
import { CATEGORY_META } from "./songs-data";
import { fmtTime } from "./use-music-player";
import type { Locale } from "@/lib/i18n";

interface SongCardProps {
  song: SongEntry;
  isSelected: boolean;
  isPlaying: boolean;
  isCompleted: boolean;
  locale: Locale;
  onClick: () => void;
}

/** Animated equalizer bars for currently playing song */
function EqualizerBars({ color }: { color: string }) {
  return (
    <span className="inline-flex items-end gap-[2px]" aria-hidden>
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className="rounded-sm"
          style={{
            width: 3,
            backgroundColor: color,
            animation: `eq-bar-${i} ${0.6 + i * 0.15}s ease-in-out infinite alternate`,
            height: i === 2 ? 14 : i === 1 ? 8 : 11,
          }}
        />
      ))}
    </span>
  );
}

export function SongCard({
  song,
  isSelected,
  isPlaying,
  isCompleted,
  locale,
  onClick,
}: SongCardProps) {
  const meta = CATEGORY_META[song.category];
  const title = song.title[locale] ?? song.title.en;
  const categoryLabel = meta.label[locale] ?? meta.label.en;
  const hasAudio = Boolean(song.audioSrc);

  const langCode = song.language.toUpperCase();

  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      onClick={onClick}
      className={`group flex w-full items-center gap-3.5 rounded-2xl border p-3 text-left transition-all duration-200 ${
        isSelected
          ? "border-white/20 bg-white/[0.08] shadow-md"
          : "border-white/[0.06] bg-white/[0.02] hover:border-white/12 hover:bg-white/[0.045]"
      }`}
      style={
        isSelected
          ? {
              boxShadow: `0 0 0 1px ${meta.color}55, inset 0 0 20px ${meta.color}0f`,
            }
          : {}
      }
    >
      {/* Artwork / Icon Box */}
      <span
        className="grid h-12 w-12 shrink-0 place-items-center rounded-xl transition-all"
        style={{
          background: `linear-gradient(135deg, ${meta.color}25, ${meta.color}0c)`,
          border: `1px solid ${meta.color}35`,
        }}
      >
        {isPlaying ? (
          <EqualizerBars color={meta.color} />
        ) : hasAudio ? (
          <MusicNotes size={20} weight="duotone" style={{ color: meta.color }} />
        ) : (
          <BookOpen size={18} weight="duotone" className="text-white/40" />
        )}
      </span>

      {/* Main Info */}
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span
            className="block truncate text-[14px] font-semibold leading-tight text-white"
            style={{
              fontFamily:
                song.language === "hi"
                  ? '"Noto Sans Devanagari", var(--font-sans)'
                  : song.language === "ta"
                    ? '"Noto Sans Tamil", var(--font-sans)'
                    : "var(--font-sans)",
            }}
          >
            {title}
          </span>
        </span>

        {/* Badges line: Category, Lang, Duration / Audio availability */}
        <span className="mt-1 flex flex-wrap items-center gap-1.5">
          <span
            className="rounded-full px-2 py-0.5 font-mono text-[9px] uppercase tracking-wide font-medium"
            style={{ background: `${meta.color}22`, color: meta.color }}
          >
            {categoryLabel}
          </span>

          <span className="rounded-full border border-white/10 px-1.5 py-0.5 font-mono text-[9px] text-white/40">
            {langCode}
          </span>

          {hasAudio ? (
            <span className="flex items-center gap-0.5 font-mono text-[9.5px] text-emerald-400/80">
              <SpeakerHigh size={11} />
              {fmtTime(song.audioDuration)}
            </span>
          ) : (
            <span className="rounded-full bg-white/5 px-1.5 py-0.5 font-mono text-[9px] text-white/30">
              {locale === "ta" ? "வரிகள் மட்டும்" : (locale as string) === "hi" ? "केवल बोल" : "Lyrics Study"}
            </span>
          )}
        </span>
      </span>

      {/* Completion checkmark */}
      {isCompleted && (
        <CheckCircle
          size={18}
          weight="fill"
          className="shrink-0 text-emerald-400"
          aria-label="Completed"
        />
      )}
    </button>
  );
}
