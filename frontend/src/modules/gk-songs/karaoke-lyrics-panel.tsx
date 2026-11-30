"use client";

/**
 * KaraokeLyricsPanel — Real-time synchronized lyrics & Sing-Along learning mode.
 *
 * Core capabilities:
 * - Line-level and word-level real-time highlighting driven directly by audio.currentTime.
 * - Active line highlighted with vibrant glow, scale, and clear contrast.
 * - Previously sung lines visually completed and subtly dimmed.
 * - Upcoming lines remain visible to encourage singing along.
 * - Automatic smooth scrolling to keep active line centered.
 * - Interactive click-to-seek: clicking any lyric line seeks playback directly to its timestamp.
 * - Quick learning controls: Repeat current line, Slow playback (0.75x), and Restart from beginning.
 * - Responsive font size adjustments (A- / A+).
 * - Full translation toggle (English, Tamil, Hindi).
 * - Proper Unicode typography for Devanagari and Tamil scripts.
 */

import { useEffect, useRef, useState } from "react";
import {
  ArrowCounterClockwise,
  Play,
  Repeat,
  Gauge,
  Translate,
} from "@phosphor-icons/react/ssr";
import type { LyricLine, SongEntry } from "./songs-data";

interface KaraokeLyricsPanelProps {
  song: SongEntry;
  currentTime: number;
  isFullScreen?: boolean;
  locale: string;
  playbackSpeed?: number;
  onSeek?: (seconds: number) => void;
  onSetSpeed?: (speed: number) => void;
  onRestart?: () => void;
}

function getActiveLine(lyrics: readonly LyricLine[], currentTime: number): number {
  let active = -1;
  for (let i = 0; i < lyrics.length; i++) {
    const line = lyrics[i];
    if (line && line.start !== null && currentTime >= line.start) {
      active = i;
    }
  }
  return active;
}

function getActiveWord(line: LyricLine, currentTime: number): number {
  if (!line.words.length) return -1;
  const hasWordTimestamps = line.words.some((w) => w.start !== null);
  if (!hasWordTimestamps) return line.words.length - 1;

  let active = 0;
  for (let i = 0; i < line.words.length; i++) {
    const word = line.words[i];
    if (word && word.start !== null && currentTime >= word.start) {
      active = i;
    }
  }
  return active;
}

export function KaraokeLyricsPanel({
  song,
  currentTime,
  isFullScreen = false,
  locale,
  playbackSpeed = 1,
  onSeek,
  onSetSpeed,
  onRestart,
}: KaraokeLyricsPanelProps) {
  const [showTranslation, setShowTranslation] = useState(false);
  const [fontSize, setFontSize] = useState(isFullScreen ? 22 : 18);
  const activeLineRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const hasTimestamps = song.lyrics.some((l) => l.start !== null);
  const activeLine = hasTimestamps ? getActiveLine(song.lyrics, currentTime) : -1;

  // Auto-scroll smoothly to active line whenever it updates
  useEffect(() => {
    if (activeLineRef.current && containerRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [activeLine]);

  const getFontFamily = () => {
    if (song.language === "hi") {
      return '"Noto Sans Devanagari", "Anek Devanagari", var(--font-sans), sans-serif';
    }
    if (song.language === "ta") {
      return '"Noto Sans Tamil", "Anek Tamil", var(--font-sans), sans-serif';
    }
    return "var(--font-sans), sans-serif";
  };

  const getLyricLabel = () => {
    if (locale === "ta") return "பாடல் வரிகள் (Sing-Along)";
    if (locale === "hi") return "गीत के बोल (Sing-Along)";
    return "LYRICS & SING-ALONG";
  };

  const repeatCurrentLine = () => {
    if (activeLine >= 0 && song.lyrics[activeLine]?.start !== null) {
      onSeek?.(song.lyrics[activeLine]!.start!);
    } else {
      onRestart?.();
    }
  };

  const toggleSlowSpeed = () => {
    if (!onSetSpeed) return;
    onSetSpeed(playbackSpeed === 0.75 ? 1 : 0.75);
  };

  if (song.lyrics.length === 0) {
    return (
      <div className="flex items-center justify-center py-8 text-sm text-white/30">
        No lyrics available for this song.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Learning & sing-along controls header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/50">
            {getLyricLabel()}
          </span>
          {hasTimestamps ? (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px]"
              style={{
                backgroundColor: `${song.ambientColor}22`,
                color: song.ambientColor,
              }}
            >
              <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: song.ambientColor }} />
              Live Sync
            </span>
          ) : (
            <span className="rounded-full bg-white/5 px-2 py-0.5 font-mono text-[10px] text-white/40">
              Study Mode
            </span>
          )}
        </div>

        {/* Toolbar: Font size, Speed, Repeat line, Translation */}
        <div className="flex items-center gap-2">
          {/* Repeat current line */}
          {onSeek && hasTimestamps && (
            <button
              type="button"
              onClick={repeatCurrentLine}
              title="Repeat current line"
              aria-label="Repeat current line"
              className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] text-white/60 transition hover:border-violet-400/40 hover:text-white"
            >
              <Repeat size={13} weight="bold" />
              <span className="hidden sm:inline">Line</span>
            </button>
          )}

          {/* Restart from beginning */}
          {onRestart && (
            <button
              type="button"
              onClick={onRestart}
              title="Restart song"
              aria-label="Restart song"
              className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] text-white/60 transition hover:border-violet-400/40 hover:text-white"
            >
              <ArrowCounterClockwise size={13} weight="bold" />
            </button>
          )}

          {/* Slow mode (0.75x) toggle for Class 1-4 learners */}
          {onSetSpeed && (
            <button
              type="button"
              onClick={toggleSlowSpeed}
              title={playbackSpeed === 0.75 ? "Resume normal speed (1x)" : "Slow down for learning (0.75x)"}
              aria-label="Toggle learning speed"
              aria-pressed={playbackSpeed === 0.75}
              className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] transition ${
                playbackSpeed === 0.75
                  ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
                  : "border-white/10 bg-white/[0.03] text-white/60 hover:text-white"
              }`}
            >
              <Gauge size={13} weight="bold" />
              <span>{playbackSpeed === 0.75 ? "0.75× Slow" : "Slow"}</span>
            </button>
          )}

          {/* Font size adjustment */}
          <div className="flex items-center rounded-lg border border-white/10 bg-white/[0.03] p-0.5">
            <button
              type="button"
              onClick={() => setFontSize((f) => Math.max(13, f - 2))}
              aria-label="Decrease lyric font size"
              className="flex h-6 w-6 items-center justify-center rounded text-white/50 transition hover:text-white"
            >
              <span className="text-[11px] font-bold">A−</span>
            </button>
            <button
              type="button"
              onClick={() => setFontSize((f) => Math.min(36, f + 2))}
              aria-label="Increase lyric font size"
              className="flex h-6 w-6 items-center justify-center rounded text-white/50 transition hover:text-white"
            >
              <span className="text-[13px] font-bold">A+</span>
            </button>
          </div>

          {/* Translation toggle */}
          <button
            type="button"
            onClick={() => setShowTranslation((v) => !v)}
            aria-pressed={showTranslation}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
              showTranslation
                ? "border-violet-500/50 bg-violet-500/20 text-violet-200"
                : "border-white/10 bg-white/[0.03] text-white/50 hover:text-white"
            }`}
          >
            <Translate size={13} />
            <span className="hidden sm:inline">
              {locale === "ta" ? "மொழிபெயர்ப்பு" : locale === "hi" ? "अनुवाद" : "Meaning"}
            </span>
          </button>
        </div>
      </div>

      {/* Lyric scroll area */}
      <div
        ref={containerRef}
        className={`overflow-y-auto ${
          isFullScreen ? "max-h-[55vh]" : "max-h-[300px]"
        } scrollbar-thin scrollbar-violet pr-2`}
        lang={song.language}
      >
        <div className="flex flex-col gap-3 py-3">
          {song.lyrics.map((line, li) => {
            const isActive = li === activeLine;
            const isPast = activeLine >= 0 && li < activeLine;
            const isClickable = Boolean(onSeek && line.start !== null);
            const activeWord = isActive ? getActiveWord(line, currentTime) : -1;

            return (
              <div
                key={line.id}
                ref={isActive ? activeLineRef : undefined}
                onClick={() => {
                  if (isClickable && onSeek && line.start !== null) {
                    onSeek(line.start);
                  }
                }}
                role={isClickable ? "button" : undefined}
                tabIndex={isClickable ? 0 : undefined}
                onKeyDown={(e) => {
                  if (isClickable && (e.key === "Enter" || e.key === " ") && onSeek && line.start !== null) {
                    e.preventDefault();
                    onSeek(line.start);
                  }
                }}
                className={`group relative rounded-xl px-3 py-2 transition-all duration-300 ${
                  isClickable ? "cursor-pointer hover:bg-white/[0.04]" : ""
                } ${isActive ? "bg-white/[0.06] shadow-sm" : ""}`}
                style={{
                  opacity: !hasTimestamps ? 1 : isActive ? 1 : isPast ? 0.42 : 0.65,
                  transform: isActive ? "scale(1.02)" : "scale(1)",
                  transformOrigin: "left center",
                  borderLeft: isActive
                    ? `3px solid ${song.ambientColor}`
                    : "3px solid transparent",
                }}
              >
                {/* Active or hover play indicator */}
                {isClickable && (
                  <span
                    className={`absolute -left-1 top-3 flex h-4 w-4 items-center justify-center rounded-full text-[9px] transition-opacity ${
                      isActive
                        ? "opacity-100 text-white"
                        : "opacity-0 group-hover:opacity-60 text-white/60"
                    }`}
                  >
                    <Play size={10} weight="fill" />
                  </span>
                )}

                <p
                  className="text-balance leading-relaxed tracking-wide"
                  style={{
                    fontSize,
                    fontFamily: getFontFamily(),
                    color: isActive ? "#ffffff" : isPast ? "rgba(196,181,253,0.6)" : "rgba(255,255,255,0.7)",
                    textShadow: isActive
                      ? `0 0 20px ${song.ambientColor}99, 0 0 40px ${song.ambientColor}44`
                      : "none",
                    fontWeight: isActive ? 600 : 400,
                    transition: "color 0.3s, text-shadow 0.3s, font-weight 0.2s",
                  }}
                >
                  {hasTimestamps && !song.lineLevelOnly
                    ? // Word-level highlighting
                      line.words.map((word, wi) => {
                        const wordState =
                          !isActive
                            ? "neutral"
                            : wi < activeWord
                              ? "past"
                              : wi === activeWord
                                ? "active"
                                : "upcoming";
                        return (
                          <span
                            key={wi}
                            className="transition-all duration-150"
                            style={{
                              color:
                                wordState === "active"
                                  ? "#ffffff"
                                  : wordState === "past"
                                    ? "rgba(196,181,253,0.7)"
                                    : wordState === "upcoming"
                                      ? "rgba(255,255,255,0.55)"
                                      : undefined,
                              textShadow:
                                wordState === "active"
                                  ? `0 0 16px ${song.ambientColor}`
                                  : "none",
                              fontWeight: wordState === "active" ? 700 : undefined,
                            }}
                          >
                            {word.text}{" "}
                          </span>
                        );
                      })
                    : // Line-level: render text
                      line.text}
                </p>

                {showTranslation && line.translation && (
                  <p
                    className="mt-1 text-[13px] italic text-white/40"
                    style={{ fontFamily: "var(--font-sans), sans-serif" }}
                  >
                    {line.translation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
