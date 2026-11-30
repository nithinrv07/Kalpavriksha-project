"use client";

/**
 * Songs — Module 03 Part B: Immersive patriotic music & learning experience.
 *
 * Upgrades:
 * - Full 24-song library mapped correctly with verified local audio and remote streams.
 * - Dynamic filtering: Categories, Languages, Playable Audio, Favorites, and Recently Played.
 * - Seamless singleton audio playback engine: no duplicate audio instances, clean unmounts.
 * - Favorites and Recently Played persistent in browser localStorage.
 * - Preserves all XP awards, progress hooks, gamification, and layout integrity.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { MusicNote } from "@phosphor-icons/react/ssr";
import { Burst } from "@/components/burst";
import { useLocale } from "@/components/locale-provider";
import { updateProgress, useProgress } from "@/components/progress-store";
import { XP, completeSong, localDay } from "@/lib/progress";
import type { Band } from "@/lib/progress";
import type { Locale } from "@/lib/i18n";
import { SONG_LIBRARY } from "./songs-data";
import type { SongEntry } from "./songs-data";
import { useMusicPlayer } from "./use-music-player";
import { MusicPlayer } from "./music-player";
import { SongCard } from "./song-card";
import { SongFilters, filterSongs } from "./song-filters";
import type { FilterState } from "./song-filters";
import { MiniPlayer } from "./mini-player";
import { LyricTimingEditor } from "./lyric-timing-editor";

const INITIAL_FILTERS: FilterState = {
  search: "",
  category: "all",
  language: "all",
  special: "none",
};

const FAV_STORAGE_KEY = "kalpavriksha_favorite_songs";
const RECENT_STORAGE_KEY = "kalpavriksha_recent_songs";
const PLAYABLE_SONG_IDS = new Set(SONG_LIBRARY.map((s) => s.id));

export function Songs({ band }: { band: Band }) {
  const { locale } = useLocale();
  const { songsHeard } = useProgress();
  const isJunior = band === "junior";

  const [selectedId, setSelectedId] = useState<string>(SONG_LIBRARY[0]?.id ?? "");
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [favourites, setFavourites] = useState<Set<string>>(() => {
    if (typeof window === "undefined") return new Set();
    try {
      const favRaw = localStorage.getItem(FAV_STORAGE_KEY);
      if (favRaw) {
        const parsed = JSON.parse(favRaw);
        if (Array.isArray(parsed)) {
          return new Set(parsed.filter((id): id is string => typeof id === "string" && PLAYABLE_SONG_IDS.has(id)));
        }
      }
    } catch {
      // Ignore
    }
    return new Set();
  });
  const [recentSongIds, setRecentSongIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const recRaw = localStorage.getItem(RECENT_STORAGE_KEY);
      if (recRaw) {
        const parsed = JSON.parse(recRaw);
        if (Array.isArray(parsed)) {
          return parsed.filter((id): id is string => typeof id === "string" && PLAYABLE_SONG_IDS.has(id));
        }
      }
    } catch {
      // Ignore
    }
    return [];
  });
  const [celebrate, setCelebrate] = useState(0);
  const [playerMode, setPlayerMode] = useState<"expanded" | "minimized">("expanded");
  const [showDevEditor, setShowDevEditor] = useState(false);

  const selectedSong =
    SONG_LIBRARY.find((s) => s.id === selectedId) ?? SONG_LIBRARY[0]!;

  const filteredSongs = useMemo(
    () =>
      filterSongs(
        SONG_LIBRARY,
        filters,
        locale as Locale,
        favourites,
        recentSongIds,
      ),
    [filters, locale, favourites, recentSongIds],
  );

  // ── XP / completion callback ───────────────────────────────────────────────
  const handleComplete = useCallback((songId: string) => {
    updateProgress((p) => completeSong(p, songId, localDay()));
    setCelebrate((n) => n + 1);
  }, []);

  // ── Song selection ────────────────────────────────────────────────────────
  const selectSong = useCallback((song: SongEntry) => {
    setSelectedId(song.id);
    // Track in recently played
    setRecentSongIds((prev) => {
      const next = [song.id, ...prev.filter((id) => id !== song.id)].slice(0, 10);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  // ── Next / Previous song logic ─────────────────────────────────────────────
  const handleNext = useCallback(() => {
    const pool = filteredSongs.length > 0 ? filteredSongs : SONG_LIBRARY;
    const idx = pool.findIndex((s) => s.id === selectedId);
    const nextSong = pool[(idx + 1) % pool.length];
    if (nextSong) selectSong(nextSong);
  }, [filteredSongs, selectedId, selectSong]);

  const handlePrev = useCallback(() => {
    const pool = filteredSongs.length > 0 ? filteredSongs : SONG_LIBRARY;
    const idx = pool.findIndex((s) => s.id === selectedId);
    const prevIdx = (idx - 1 + pool.length) % pool.length;
    const prevSong = pool[prevIdx];
    if (prevSong) selectSong(prevSong);
  }, [filteredSongs, selectedId, selectSong]);

  const player = useMusicPlayer(handleComplete, handleNext);

  // When selectedId changes, load into audio player cleanly
  useEffect(() => {
    if (selectedSong) {
      player.load(selectedSong);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const handleSelectFromList = useCallback(
    (song: SongEntry) => {
      if (song.id !== selectedId) {
        player.stop();
        selectSong(song);
      }
    },
    [selectedId, player, selectSong],
  );

  const toggleFavourite = useCallback(() => {
    setFavourites((prev) => {
      const next = new Set(prev);
      if (next.has(selectedSong.id)) next.delete(selectedSong.id);
      else next.add(selectedSong.id);
      try {
        localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(Array.from(next)));
      } catch {
        // Ignore
      }
      return next;
    });
  }, [selectedSong.id]);

  const completedCount = songsHeard.filter((id) => PLAYABLE_SONG_IDS.has(id)).length;
  const totalCount = SONG_LIBRARY.length;

  return (
    <div className="flex flex-col gap-5">
      {/* Progress & XP Header Bar */}
      <div className="flex items-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-5 py-3">
        <div className="flex-1">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-widest text-white/40">
              {locale === "ta"
                ? "முடிந்த பாடல்கள்"
                : (locale as string) === "hi"
                  ? "पूर्ण किए गए गीत"
                  : "Songs Completed"}
            </span>
            <span className="font-mono text-[12px] text-white/60">
              {completedCount} / {totalCount}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 via-violet-400 to-amber-400 transition-all duration-500"
              style={{ width: `${Math.min(100, (completedCount / totalCount) * 100)}%` }}
            />
          </div>
        </div>

        {/* XP celebration badge */}
        <div className="relative">
          {celebrate > 0 && (
            <>
              <Burst key={celebrate} />
              <span
                key={`xp-${celebrate}`}
                className="float-up absolute -top-7 right-0 font-mono text-[13px] text-amber-400 font-bold"
              >
                +{XP.song} XP
              </span>
            </>
          )}
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
            <MusicNote size={18} weight="duotone" className="text-violet-400" />
          </div>
        </div>
      </div>

      {/* Header controls: Minimize / Expand toggle + dev timing editor button */}
      <div className="flex items-center justify-between px-1">
        <button
          type="button"
          onClick={() => setPlayerMode((m) => (m === "expanded" ? "minimized" : "expanded"))}
          className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1 font-mono text-[11px] text-white/60 transition hover:border-white/20 hover:text-white"
        >
          {playerMode === "expanded"
            ? locale === "ta"
              ? "சுருக்கு (Mini Player)"
              : (locale as string) === "hi"
                ? "मिनी प्लेयर मोड"
                : "Dock to Mini Player"
            : locale === "ta"
              ? "விரிவாக்கு (Expanded)"
              : (locale as string) === "hi"
                ? "विस्तारित प्लेयर"
                : "Expand Player"}
        </button>

        <span className="font-mono text-[11px] text-white/45 hidden sm:inline">
          {isJunior ? "Classes 1–3 (Primary)" : "Classes 4–5 (Intermediate)"}
        </span>

        <button
          type="button"
          onClick={() => setShowDevEditor(true)}
          className="rounded-full border border-amber-500/20 bg-amber-500/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-amber-300/60 transition hover:border-amber-500/40 hover:text-amber-200"
          title="Developer lyric timing calibration tool"
        >
          ⏱️ Calibrate Timestamps
        </button>
      </div>

      {/* Main layout */}
      {playerMode === "expanded" ? (
        <div className="grid gap-6 lg:grid-cols-[330px_1fr]">
          {/* LEFT: Song library & filters */}
          <div className="flex flex-col gap-4">
            <SongFilters
              filters={filters}
              onChange={setFilters}
              locale={locale as Locale}
              favouritesCount={favourites.size}
              recentCount={recentSongIds.length}
            />

            {filteredSongs.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl border border-white/[0.06] py-12 text-center">
                <MusicNote size={32} className="text-white/20" />
                <p className="text-[13px] text-white/40">
                  {locale === "ta"
                    ? "பாடல்கள் எதுவும் காணப்படவில்லை"
                    : (locale as string) === "hi"
                      ? "कोई गीत नहीं मिला"
                      : "No songs match your filters"}
                </p>
                <button
                  type="button"
                  onClick={() => setFilters(INITIAL_FILTERS)}
                  className="mt-2 rounded-full border border-white/10 px-3 py-1 font-mono text-[11px] text-violet-300 hover:text-white"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div
                role="radiogroup"
                aria-label={locale === "ta" ? "பாடல்கள்" : "Songs"}
                className="flex flex-col gap-1.5 overflow-y-auto pr-1 scrollbar-thin scrollbar-violet"
                style={{ maxHeight: "calc(100vh - 300px)", minHeight: 280 }}
              >
                {filteredSongs.map((song) => (
                  <SongCard
                    key={song.id}
                    song={song}
                    isSelected={song.id === selectedId}
                    isPlaying={song.id === selectedId && player.state.status === "playing"}
                    isCompleted={songsHeard.includes(song.id)}
                    locale={locale as Locale}
                    onClick={() => handleSelectFromList(song)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Music player */}
          <div className="min-w-0">
            <MusicPlayer
              song={selectedSong}
              playerState={player.state}
              onTogglePlay={player.togglePlay}
              onPrev={handlePrev}
              onNext={handleNext}
              onSeek={player.seek}
              onRestart={player.restart}
              onRetry={player.retry}
              onSetVolume={player.setVolume}
              onToggleMute={player.toggleMute}
              onSetSpeed={player.setSpeed}
              onToggleRepeat={player.toggleRepeat}
              onToggleShuffle={player.toggleShuffle}
              isFavourite={favourites.has(selectedSong.id)}
              onToggleFavourite={toggleFavourite}
              locale={locale as Locale}
            />
          </div>
        </div>
      ) : (
        /* MINIMIZED MODE: Full-width library + persistent MiniPlayer at bottom */
        <div className="flex flex-col gap-4 pb-28">
          <SongFilters
            filters={filters}
            onChange={setFilters}
            locale={locale as Locale}
            favouritesCount={favourites.size}
            recentCount={recentSongIds.length}
          />

          <div
            role="radiogroup"
            aria-label={locale === "ta" ? "பாடல்கள்" : "Songs"}
            className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredSongs.map((song) => (
              <SongCard
                key={song.id}
                song={song}
                isSelected={song.id === selectedId}
                isPlaying={song.id === selectedId && player.state.status === "playing"}
                isCompleted={songsHeard.includes(song.id)}
                locale={locale as Locale}
                onClick={() => handleSelectFromList(song)}
              />
            ))}
          </div>

          {/* Persistent MiniPlayer */}
          <MiniPlayer
            song={selectedSong}
            playerState={player.state}
            onTogglePlay={player.togglePlay}
            onNext={handleNext}
            onExpand={() => setPlayerMode("expanded")}
            locale={locale as Locale}
          />
        </div>
      )}

      {/* Developer-only Lyric Timing Editor modal */}
      {showDevEditor && (
        <LyricTimingEditor
          song={selectedSong}
          currentTime={player.state.currentTime}
          isPlaying={player.state.status === "playing"}
          onTogglePlay={player.togglePlay}
          onSeek={player.seek}
          onClose={() => setShowDevEditor(false)}
        />
      )}
    </div>
  );
}
