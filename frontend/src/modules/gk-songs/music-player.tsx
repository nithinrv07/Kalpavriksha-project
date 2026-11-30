"use client";

/**
 * MusicPlayer — Immersive music learning player for Kalpavriksha Module 03.
 *
 * Upgraded features:
 * - Premium vinyl-record rotation and pause animations.
 * - Circular progress ring + horizontal timeline bar.
 * - Animated audio sound-wave scrubber.
 * - Interactive Sing-Along Karaoke lyrics with line-click seeking and repetition.
 * - Direct in-page web audio playback (local and remote) without redirects.
 * - Network error handling with user-facing Retry button.
 * - Buffering indicator.
 * - Full-screen Sing-Along mode with dedicated playback controls.
 * - Did You Know?, Meaning, Description, and Vocabulary tabs for young learners.
 */

import { useState, useEffect } from "react";
import {
  ArrowsOut,
  Heart,
  Info,
  SpeakerNone,
  ArrowLeft,
  ArrowClockwise,
  Broadcast,
  CheckCircle,
} from "@phosphor-icons/react/ssr";
import type { SongEntry } from "./songs-data";
import { CATEGORY_META } from "./songs-data";
import type { PlayerState } from "./use-music-player";
import { CircularProgress } from "./circular-progress";
import { PlaybackControls } from "./playback-controls";
import { TimelineBar } from "./timeline-bar";
import { AudioWaveform } from "./audio-waveform";
import { KaraokeLyricsPanel } from "./karaoke-lyrics-panel";
import type { Locale } from "@/lib/i18n";

interface MusicPlayerProps {
  song: SongEntry;
  playerState: PlayerState;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (s: number) => void;
  onRestart?: () => void;
  onRetry?: () => void;
  onSetVolume: (v: number) => void;
  onToggleMute: () => void;
  onSetSpeed: (s: number) => void;
  onToggleRepeat: () => void;
  onToggleShuffle: () => void;
  isFavourite: boolean;
  onToggleFavourite: () => void;
  locale: Locale;
}

type PlayerView = "player" | "lyrics" | "info";

export function MusicPlayer({
  song,
  playerState,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onRestart,
  onRetry,
  onSetVolume,
  onToggleMute,
  onSetSpeed,
  onToggleRepeat,
  onToggleShuffle,
  isFavourite,
  onToggleFavourite,
  locale,
}: MusicPlayerProps) {
  const [view, setView] = useState<PlayerView>("player");
  const [isKaraokeFullScreen, setIsKaraokeFullScreen] = useState(false);
  const meta = CATEGORY_META[song.category];
  const isPlaying = playerState.status === "playing";
  const isBuffering = playerState.status === "buffering" || playerState.isBuffering;
  const isUnavailable = playerState.status === "unavailable" || !song.audioSrc;
  const isError = playerState.status === "error";

  // Responsive player ring size
  const [playerSize, setPlayerSize] = useState(260);
  useEffect(() => {
    const update = () => {
      setPlayerSize(window.innerWidth < 640 ? 220 : 280);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const isTa = locale === "ta";
  const isHi = (locale as string) === "hi";

  const getLangLabel = () => {
    if (isTa) return song.language === "ta" ? "தமிழ்" : song.language === "hi" ? "இந்தி" : "ஆங்கிலம்";
    if (isHi) return song.language === "ta" ? "तमिल" : song.language === "hi" ? "हिंदी" : "अंग्रेज़ी";
    return song.language === "ta" ? "Tamil" : song.language === "hi" ? "Hindi" : "English";
  };

  // ── FULL-SCREEN SING-ALONG KARAOKE MODE ─────────────────────────────────
  if (isKaraokeFullScreen) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[#080610]">
        {/* Ambient radial glow */}
        <div
          className="pointer-events-none fixed inset-0"
          style={{
            background: `radial-gradient(ellipse 80% 60% at 50% 10%, ${song.ambientColor}20 0%, transparent 70%)`,
          }}
          aria-hidden
        />
        <div className="relative mx-auto flex max-w-2xl flex-col gap-6 px-6 pb-36 pt-8">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setIsKaraokeFullScreen(false)}
              aria-label="Exit fullscreen karaoke"
              className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-[13px] text-white/60 transition hover:border-white/25 hover:text-white"
            >
              <ArrowLeft size={14} />
              {isTa ? "திரும்பு" : isHi ? "वापस" : "Back to Player"}
            </button>

            <span
              className="rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-widest"
              style={{ background: `${meta.color}22`, color: meta.color }}
            >
              {meta.label[locale] ?? meta.label.en}
            </span>
          </div>

          <div className="text-center">
            <h2
              className="mt-1 text-2xl font-black tracking-wide sm:text-3xl text-white"
              style={{
                fontFamily:
                  song.language === "hi"
                    ? '"Noto Sans Devanagari", var(--font-sans)'
                    : song.language === "ta"
                      ? '"Noto Sans Tamil", var(--font-sans)'
                      : "var(--font-sans)",
              }}
            >
              {song.title[locale] ?? song.title.en}
            </h2>
            <p className="mt-1 text-[13px] text-white/50">
              {song.credit[locale] ?? song.credit.en}
            </p>
          </div>

          <KaraokeLyricsPanel
            song={song}
            currentTime={playerState.currentTime}
            isFullScreen
            locale={locale}
            playbackSpeed={playerState.speed}
            onSeek={onSeek}
            onSetSpeed={onSetSpeed}
            onRestart={onRestart}
          />
        </div>

        {/* Sticky playback bar at the bottom */}
        <div className="fixed bottom-0 left-0 right-0 border-t border-white/[0.06] bg-[#0d0920]/95 px-6 py-4 backdrop-blur-xl">
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-3">
            <TimelineBar
              currentTime={playerState.currentTime}
              duration={playerState.duration}
              onSeek={onSeek}
              accentColor={song.ambientColor}
            />
            <PlaybackControls
              playerState={playerState}
              onTogglePlay={onTogglePlay}
              onPrev={onPrev}
              onNext={onNext}
              onSeek={onSeek}
              onSetVolume={onSetVolume}
              onToggleMute={onToggleMute}
              onSetSpeed={onSetSpeed}
              onToggleRepeat={onToggleRepeat}
              onToggleShuffle={onToggleShuffle}
              accentColor={song.ambientColor}
            />
          </div>
        </div>
      </div>
    );
  }

  // ── EMBEDDED MAIN PLAYER ──────────────────────────────────────────────────
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] shadow-2xl">
      {/* Ambient reactive background gradient */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 100% 80% at 50% -10%, ${song.ambientColor}20 0%, transparent 60%),
            radial-gradient(ellipse 60% 40% at 10% 100%, ${song.ambientColor}10 0%, transparent 50%),
            #0d0920
          `,
          transition: "background 1s ease",
        }}
        aria-hidden
      />

      {/* Main Container */}
      <div className="relative z-10 flex flex-col">
        {/* Navigation Tabs (Player | Lyrics | About) */}
        <div className="flex border-b border-white/[0.06] px-6 pt-5">
          {(["player", "lyrics", "info"] as PlayerView[]).map((v) => {
            const labels: Record<PlayerView, Record<string, string>> = {
              player: { en: "Player", ta: "பிளேயர்", hi: "प्लेयर" },
              lyrics: { en: "Lyrics & Sing-Along", ta: "பாடல் வரிகள்", hi: "बोल व गान" },
              info: { en: "About & Meaning", ta: "பற்றி & பொருள்", hi: "अर्थ व जानकारी" },
            };
            return (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                aria-selected={view === v}
                role="tab"
                className={`relative pb-3 pr-6 font-mono text-[12px] uppercase tracking-wide transition-colors ${
                  view === v ? "text-white font-bold" : "text-white/40 hover:text-white/70"
                }`}
              >
                {labels[v][locale] ?? labels[v].en}
                {view === v && (
                  <span
                    className="absolute bottom-0 left-0 right-6 h-0.5 rounded-full"
                    style={{ background: song.ambientColor }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* 1. PLAYER VIEW */}
        {view === "player" && (
          <div className="flex flex-col items-center gap-6 px-6 pb-7 pt-7">
            {/* Badges row: Category, Audio Source, Language, Favourite */}
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-widest"
                  style={{ background: `${meta.color}22`, color: meta.color }}
                >
                  {meta.label[locale] ?? meta.label.en}
                </span>

                {/* Source badge: Local, Remote stream, or Study mode */}
                {song.audioType === "remote" && (
                  <span className="flex items-center gap-1 rounded-full border border-sky-400/20 bg-sky-400/10 px-2 py-0.5 font-mono text-[9px] text-sky-300">
                    <Broadcast size={11} />
                    Verified Stream
                  </span>
                )}
                {song.audioType === "local" && (
                  <span className="flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 font-mono text-[9px] text-emerald-300">
                    <CheckCircle size={11} />
                    Local Master
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-full border border-white/10 px-2.5 py-0.5 font-mono text-[10px] text-white/40">
                  {getLangLabel()}
                </span>
                <button
                  type="button"
                  onClick={onToggleFavourite}
                  aria-label={isFavourite ? "Remove from favourites" : "Add to favourites"}
                  aria-pressed={isFavourite}
                  className="p-1 transition-transform hover:scale-110 active:scale-95"
                >
                  <Heart
                    size={20}
                    weight={isFavourite ? "fill" : "regular"}
                    className={isFavourite ? "text-pink-500" : "text-white/40 hover:text-white/70"}
                  />
                </button>
              </div>
            </div>

            {/* Circular Progress & Vinyl Record */}
            <div className="mt-2" style={{ paddingTop: 20 }}>
              <CircularProgress
                song={song}
                currentTime={playerState.currentTime}
                duration={playerState.duration}
                spinning={isPlaying}
                onSeek={onSeek}
                size={playerSize}
              />
            </div>

            {/* Song title and credits */}
            <div className="text-center">
              <h2
                className="text-xl font-black tracking-wide sm:text-2xl text-white"
                style={{
                  fontFamily:
                    song.language === "hi"
                      ? '"Noto Sans Devanagari", var(--font-sans)'
                      : song.language === "ta"
                        ? '"Noto Sans Tamil", var(--font-sans)'
                        : "var(--font-sans)",
                }}
              >
                {song.title[locale] ?? song.title.en}
              </h2>
              {song.altTitle && (
                <p className="mt-0.5 text-[13px] text-white/40">{song.altTitle}</p>
              )}
              <p className="mt-1 text-[13px] text-white/55">
                {song.credit[locale] ?? song.credit.en}
              </p>
            </div>

            {/* Network / Format Error State with Retry Button */}
            {isError && (
              <div className="w-full rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-center">
                <p className="text-[13px] text-red-200">
                  {playerState.error ?? "Playback could not be initialized."}
                </p>
                {onRetry && (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-red-400/30 bg-red-400/20 px-4 py-1.5 text-[12px] font-medium text-white transition hover:bg-red-400/30"
                  >
                    <ArrowClockwise size={14} />
                    {isTa ? "மீண்டும் முயற்சி செய்" : isHi ? "पुनः प्रयास करें" : "Retry Audio Stream"}
                  </button>
                )}
              </div>
            )}

            {/* Unavailable / Study Mode State */}
            {isUnavailable && (
              <div className="w-full rounded-2xl border border-white/[0.06] bg-white/[0.03] px-5 py-4 text-center">
                <SpeakerNone size={22} className="mx-auto mb-2 text-white/30" />
                <p className="text-[13px] font-medium text-white/60">
                  {isTa
                    ? "பாடல் வரிகள் கற்றல் முறை — வரிகளைப் படிக்கலாம், பாடலாம்"
                    : isHi
                      ? "गीत बोल अध्ययन मोड — बोल पढ़ें और साथ गाएँ"
                      : "Sing-Along & Lyrics Study Mode (Master Audio Awaiting Release)"}
                </p>
                <p className="mt-1 text-[12px] text-white/40">
                  {isTa
                    ? "கீழே உள்ள 'பாடல் வரிகள்' தத்தலைத் திறந்து சேர்ந்து பாடலாம்."
                    : isHi
                      ? "नीचे दिए गए 'बोल' विकल्प में जाकर गीत का अर्थ व बोल सीखें।"
                      : "Explore the full trilingual lyrics, historical meaning, and vocabulary in the tabs above."}
                </p>
              </div>
            )}

            {/* Buffering Indicator */}
            {isBuffering && !isUnavailable && (
              <div className="flex items-center gap-2 font-mono text-[11px] text-amber-300">
                <span className="h-2 w-2 rounded-full animate-ping bg-amber-400" />
                Buffering audio stream...
              </div>
            )}

            {/* Audio Waveform Scrubber */}
            {!isUnavailable && (
              <div className="w-full">
                <AudioWaveform
                  currentTime={playerState.currentTime}
                  duration={playerState.duration}
                  isPlaying={isPlaying}
                  onSeek={onSeek}
                  accentColor={song.ambientColor}
                  songId={song.id}
                />
              </div>
            )}

            {/* Playback Controls Bar */}
            <PlaybackControls
              playerState={playerState}
              onTogglePlay={onTogglePlay}
              onPrev={onPrev}
              onNext={onNext}
              onSeek={onSeek}
              onSetVolume={onSetVolume}
              onToggleMute={onToggleMute}
              onSetSpeed={onSetSpeed}
              onToggleRepeat={onToggleRepeat}
              onToggleShuffle={onToggleShuffle}
              accentColor={song.ambientColor}
            />

            {/* Sing-Along Expand Button */}
            <button
              type="button"
              onClick={() => {
                setView("lyrics");
                setIsKaraokeFullScreen(true);
              }}
              className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-[12px] text-white/50 transition hover:border-white/20 hover:text-white"
            >
              <ArrowsOut size={14} />
              {isTa ? "முழுத்திரை பாடல் வரிகள்" : isHi ? "पूर्ण स्क्रीन कराओके" : "Full-Screen Sing-Along"}
            </button>
          </div>
        )}

        {/* 2. LYRICS VIEW */}
        {view === "lyrics" && (
          <div className="px-6 pb-6 pt-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-white text-base">
                  {song.title[locale] ?? song.title.en}
                </h3>
                <p className="text-[12px] text-white/40">
                  {song.credit[locale] ?? song.credit.en}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsKaraokeFullScreen(true)}
                className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-[11px] text-white/50 transition hover:text-white"
              >
                <ArrowsOut size={13} />
                {isTa ? "முழுத்திரை" : isHi ? "पूर्ण स्क्रीन" : "Full Screen"}
              </button>
            </div>

            {/* Mini scrub timeline */}
            {!isUnavailable && (
              <div className="mb-4">
                <TimelineBar
                  currentTime={playerState.currentTime}
                  duration={playerState.duration}
                  onSeek={onSeek}
                  accentColor={song.ambientColor}
                />
              </div>
            )}

            <KaraokeLyricsPanel
              song={song}
              currentTime={playerState.currentTime}
              locale={locale}
              playbackSpeed={playerState.speed}
              onSeek={onSeek}
              onSetSpeed={onSetSpeed}
              onRestart={onRestart}
            />
          </div>
        )}

        {/* 3. INFO & MEANING VIEW */}
        {view === "info" && (
          <div className="flex flex-col gap-5 px-6 pb-6 pt-5">
            {/* Description */}
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-white/40">
                {isTa ? "விளக்கம்" : isHi ? "विवरण" : "About this Song"}
              </p>
              <p className="mt-2 text-[14px] leading-relaxed text-white/80">
                {song.description[locale] ?? song.description.en}
              </p>
            </div>

            {/* Meaning */}
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-white/40">
                {isTa ? "பொருள்" : isHi ? "भावार्थ" : "Meaning & Message"}
              </p>
              <p className="mt-2 text-[14px] leading-relaxed text-white/80">
                {song.meaning[locale] ?? song.meaning.en}
              </p>
            </div>

            {/* Did you know? */}
            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] p-4">
              <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-amber-300">
                <Info size={15} weight="fill" aria-hidden />
                {isTa ? "உனக்குத் தெரியுமா?" : isHi ? "क्या आप जानते हैं?" : "Did You Know?"}
              </p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-white/75">
                {song.fact[locale] ?? song.fact.en}
              </p>
            </div>

            {/* Vocabulary for young learners */}
            {song.vocabulary && song.vocabulary.length > 0 && (
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-white/40">
                  {isTa ? "புதிய வார்த்தைகள்" : isHi ? "शब्दावली" : "Vocabulary for Learners"}
                </p>
                <div className="mt-2.5 flex flex-col gap-2">
                  {song.vocabulary.map((v) => (
                    <div
                      key={v.word}
                      className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3.5 py-2.5"
                    >
                      <span className="shrink-0 font-bold text-violet-300">{v.word}</span>
                      <span className="text-[13px] text-white/60">— {v.meaning}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Class range & Attribution */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] uppercase tracking-widest text-white/40">
                  {isTa ? "வகுப்பு" : isHi ? "कक्षा" : "Class Suitability"}
                </span>
                <span className="rounded-full border border-white/10 px-3 py-0.5 font-mono text-[11px] text-white/60">
                  Class {song.classRange[0]}–{song.classRange[1]}
                </span>
              </div>

              {song.attribution && (
                <span className="font-mono text-[10px] text-white/35 max-w-xs truncate">
                  {song.attribution}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
