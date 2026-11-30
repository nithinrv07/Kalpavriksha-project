"use client";

/**
 * useMusicPlayer — Enhanced singleton HTML5 audio player hook for Kalpavriksha Module 03.
 *
 * Capabilities:
 * - Single HTMLAudioElement lifecycle, avoiding memory leaks and multiple overlapping audios.
 * - Source of truth: HTMLAudioElement.currentTime synced via timeupdate and seeked events.
 * - Supports both local audio (/audio/patriotic-songs/...) and verified remote HTTPS MP3/OGG streams.
 * - Handles URI-encoding for local file names with special characters and spaces.
 * - Direct in-page web audio playback — no external redirection or popups.
 * - Comprehensive state: idle, loading, buffering, playing, paused, completed, error, unavailable.
 * - Network retry and error recovery.
 * - Line-level and section seek/repeat helpers.
 * - Volume, mute, speed (0.75x, 1x, 1.25x, 1.5x), repeat, shuffle.
 * - XP award on song completion exactly once per song.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { LyricLine, SongEntry } from "./songs-data";

export type PlayerStatus =
  | "idle"
  | "loading"
  | "buffering"
  | "playing"
  | "paused"
  | "completed"
  | "error"
  | "unavailable";

export type PlayerState = {
  songId: string | null;
  status: PlayerStatus;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  speed: number;
  repeat: boolean;
  shuffle: boolean;
  error: string | null;
  isBuffering: boolean;
  isRemote: boolean;
  canPlay: boolean;
};

const INITIAL: PlayerState = {
  songId: null,
  status: "idle",
  currentTime: 0,
  duration: 0,
  volume: 0.9,
  muted: false,
  speed: 1,
  repeat: false,
  shuffle: false,
  error: null,
  isBuffering: false,
  isRemote: false,
  canPlay: false,
};

export type UseMusicPlayer = {
  state: PlayerState;
  load: (song: SongEntry) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  seek: (seconds: number) => void;
  seekToLine: (line: LyricLine) => void;
  restart: () => void;
  retry: () => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  setSpeed: (s: number) => void;
  toggleRepeat: () => void;
  toggleShuffle: () => void;
  stop: () => void;
};

export function useMusicPlayer(
  onComplete: (songId: string) => void,
  onNext?: () => void,
): UseMusicPlayer {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<PlayerState>(INITIAL);
  const completedRef = useRef<Set<string>>(new Set());
  const currentSongRef = useRef<SongEntry | null>(null);

  // Initialise the audio element once on mount
  useEffect(() => {
    const audio = new Audio();
    audio.preload = "auto";
    audioRef.current = audio;

    const handleTimeUpdate = () => {
      setState((prev) => ({
        ...prev,
        currentTime: audio.currentTime,
        isBuffering: false,
      }));
    };

    const handleDurationChange = () => {
      if (isFinite(audio.duration) && audio.duration > 0) {
        setState((prev) => ({ ...prev, duration: audio.duration }));
      }
    };

    const handleEnded = () => {
      setState((prev) => {
        if (prev.repeat) {
          audio.currentTime = 0;
          audio.play().catch(() => {});
          return { ...prev, currentTime: 0, status: "playing" };
        }
        return { ...prev, status: "completed", isBuffering: false };
      });

      // Fire completion callback once per song for XP award
      if (currentSongRef.current?.id && !completedRef.current.has(currentSongRef.current.id)) {
        completedRef.current.add(currentSongRef.current.id);
        onComplete(currentSongRef.current.id);
      }

      // Advance to next song unless repeat is on
      setState((prev) => {
        if (!prev.repeat) {
          onNext?.();
        }
        return prev;
      });
    };

    const handleCanPlay = () => {
      setState((prev) => ({
        ...prev,
        canPlay: true,
        isBuffering: false,
        status: prev.status === "loading" ? "paused" : prev.status,
      }));
    };

    const handleCanPlayThrough = () => {
      setState((prev) => ({
        ...prev,
        canPlay: true,
        isBuffering: false,
      }));
    };

    const handleError = () => {
      const err = audio.error;
      let message = "Audio recording could not be loaded. Click Retry to try again.";
      if (err) {
        if (err.code === MediaError.MEDIA_ERR_NETWORK) {
          message = "Network error loading audio stream. Please check connection and retry.";
        } else if (err.code === MediaError.MEDIA_ERR_DECODE) {
          message = "Audio decoding failed for this format.";
        } else if (err.code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED) {
          message = "Audio file format or host is not accessible directly.";
        }
      }
      setState((prev) => ({
        ...prev,
        status: "error",
        error: message,
        isBuffering: false,
      }));
    };

    const handleWaiting = () => {
      setState((prev) => ({
        ...prev,
        isBuffering: true,
        status: prev.status === "playing" ? "buffering" : prev.status,
      }));
    };

    const handleStalled = () => {
      setState((prev) => ({
        ...prev,
        isBuffering: true,
      }));
    };

    const handlePlaying = () => {
      setState((prev) => ({
        ...prev,
        status: "playing",
        isBuffering: false,
        error: null,
      }));
    };

    const handlePause = () => {
      setState((prev) => (prev.status === "playing" ? { ...prev, status: "paused" } : prev));
    };

    const handleSeeked = () => {
      setState((prev) => ({
        ...prev,
        currentTime: audio.currentTime,
        isBuffering: false,
      }));
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("durationchange", handleDurationChange);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("canplaythrough", handleCanPlayThrough);
    audio.addEventListener("error", handleError);
    audio.addEventListener("waiting", handleWaiting);
    audio.addEventListener("stalled", handleStalled);
    audio.addEventListener("playing", handlePlaying);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("seeked", handleSeeked);

    return () => {
      audio.pause();
      audio.src = "";
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("durationchange", handleDurationChange);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("canplaythrough", handleCanPlayThrough);
      audio.removeEventListener("error", handleError);
      audio.removeEventListener("waiting", handleWaiting);
      audio.removeEventListener("stalled", handleStalled);
      audio.removeEventListener("playing", handlePlaying);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("seeked", handleSeeked);
    };
  }, [onComplete, onNext]);

  const load = useCallback((song: SongEntry) => {
    const audio = audioRef.current;
    if (!audio) return;

    currentSongRef.current = song;

    if (!song.audioSrc) {
      audio.pause();
      audio.src = "";
      setState((prev) => ({
        ...prev,
        songId: song.id,
        status: "unavailable",
        currentTime: 0,
        duration: song.audioDuration ?? 0,
        error: null,
        isBuffering: false,
        isRemote: false,
        canPlay: false,
      }));
      return;
    }

    const isRemote = song.audioSrc.startsWith("http://") || song.audioSrc.startsWith("https://");
    const safeSrc = isRemote ? song.audioSrc : encodeURI(song.audioSrc);

    audio.pause();
    audio.currentTime = 0;
    audio.playbackRate = state.speed;
    audio.loop = state.repeat;
    audio.volume = state.muted ? 0 : state.volume;
    audio.src = safeSrc;
    audio.load();

    setState((prev) => ({
      ...prev,
      songId: song.id,
      status: "loading",
      currentTime: 0,
      duration: song.audioDuration ?? 0,
      error: null,
      isBuffering: true,
      isRemote,
      canPlay: false,
    }));
  }, [state.speed, state.repeat, state.muted, state.volume]);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audio.src) return;
    audio.play().catch((err) => {
      // Browsers restrict autoplay if user has not interacted
      if (err.name === "NotAllowedError") {
        setState((prev) => ({ ...prev, status: "paused" }));
      } else {
        setState((prev) => ({
          ...prev,
          status: "error",
          error: "Playback could not start. Please click play or retry.",
        }));
      }
    });
  }, []);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setState((prev) => ({ ...prev, status: "paused", isBuffering: false }));
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    setState((prev) => {
      if (prev.status === "playing") {
        audio.pause();
        return { ...prev, status: "paused" };
      } else if (prev.status === "paused" || prev.status === "loading" || prev.status === "buffering") {
        audio.play().catch(() => {});
        return { ...prev, status: "playing" };
      } else if (prev.status === "completed") {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return { ...prev, currentTime: 0, status: "playing" };
      }
      return prev;
    });
  }, []);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const target = Math.max(0, Math.min(seconds, audio.duration || state.duration || 0));
    audio.currentTime = target;
    setState((prev) => ({ ...prev, currentTime: target }));
  }, [state.duration]);

  const seekToLine = useCallback(
    (line: LyricLine) => {
      if (line.start !== null) {
        seek(line.start);
        // If paused, start playing from this line
        const audio = audioRef.current;
        if (audio && audio.paused && state.status !== "unavailable") {
          audio.play().catch(() => {});
        }
      }
    },
    [seek, state.status],
  );

  const restart = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
      setState((prev) => ({ ...prev, currentTime: 0, status: "playing" }));
    }
  }, []);

  const retry = useCallback(() => {
    if (currentSongRef.current) {
      load(currentSongRef.current);
    }
  }, [load]);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    if (audioRef.current) audioRef.current.volume = clamped;
    setState((prev) => ({ ...prev, volume: clamped, muted: clamped === 0 }));
  }, []);

  const toggleMute = useCallback(() => {
    setState((prev) => {
      const muted = !prev.muted;
      if (audioRef.current) {
        audioRef.current.volume = muted ? 0 : prev.volume;
      }
      return { ...prev, muted };
    });
  }, []);

  const setSpeed = useCallback((s: number) => {
    if (audioRef.current) audioRef.current.playbackRate = s;
    setState((prev) => ({ ...prev, speed: s }));
  }, []);

  const toggleRepeat = useCallback(() => {
    setState((prev) => {
      const repeat = !prev.repeat;
      if (audioRef.current) audioRef.current.loop = repeat;
      return { ...prev, repeat };
    });
  }, []);

  const toggleShuffle = useCallback(() => {
    setState((prev) => ({ ...prev, shuffle: !prev.shuffle }));
  }, []);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setState((prev) => ({ ...prev, status: "idle", currentTime: 0, isBuffering: false }));
  }, []);

  return {
    state,
    load,
    play,
    pause,
    togglePlay,
    seek,
    seekToLine,
    restart,
    retry,
    setVolume,
    toggleMute,
    setSpeed,
    toggleRepeat,
    toggleShuffle,
    stop,
  };
}

/** Format seconds to MM:SS */
export function fmtTime(seconds: number | null | undefined): string {
  if (typeof seconds !== "number" || !isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
