"use client";

/**
 * KalpavrikshaEmblem — the living centrepiece of the landing hero.
 *
 * Layers (back to front):
 *   5. Ambient field     soft radial glow (fades fully to transparent, no hard disc) + slow particles
 *   2. Orbits (back)     three thin SVG rings with travelling light points, behind the tree
 *   1. Tree              the PNG asset, gently breathing (scale 1 → 1.035) with a luminous glow copy
 *   2. Orbits (front)    the lower half of the same rings, drawn over the tree for depth
 *   3. Leaves            a few glowing leaves detaching from the canopy and drifting away
 *   4. Growth sequence   roots glow → energy rises through the trunk → canopy brightens → leaves drift
 *
 * Performance: only transform / opacity are animated. Blur is applied once to a static glow copy,
 * never animated. Animations pause when the tab is hidden or the hero scrolls out of view, and
 * everything is static under prefers-reduced-motion. All positions are fixed (no Math.random) so
 * server and client markup match.
 */

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type React from "react";

interface KalpavrikshaEmblemProps {
  isDark: boolean;
  reduceMotion?: boolean;
  /** 0..1 hero scroll progress; the emblem eases back slightly as the user scrolls. */
  scrollProgress?: number;
  className?: string;
}

const SRC = "/images/Glowing Kalpavriksha Emblem.png";
const IMG_W = 1312;
const IMG_H = 1199;
const IMG_SIZES = "(max-width: 1024px) 90vw, 940px";
const GROWTH_MS = 3400;

/** Leaves that drift continuously. x/y = start (% of box), dx/dy = travel (container units). */
const IDLE_LEAVES = [
  { x: 36, y: 34, dx: -9, dy: 30, r: -160, s: 1.6, d: 11, delay: 0.5, pink: false },
  { x: 62, y: 30, dx: 8, dy: 34, r: 190, s: 1.3, d: 13, delay: 3.5, pink: true },
  { x: 47, y: 25, dx: -5, dy: 38, r: 220, s: 1.1, d: 15, delay: 6.8, pink: false },
  { x: 66, y: 40, dx: 10, dy: 26, r: -140, s: 1.4, d: 12, delay: 9.2, pink: false },
  { x: 33, y: 42, dx: -11, dy: 24, r: 170, s: 1.2, d: 14, delay: 12, pink: true },
  { x: 55, y: 36, dx: 4, dy: 32, r: -200, s: 1, d: 16, delay: 2.2, pink: false },
] as const;

/** Leaves released once on hover / during the growth sequence. */
const BURST_LEAVES = [
  { x: 40, y: 32, dx: -14, dy: 18, r: -120, s: 1.4, delay: 0 },
  { x: 58, y: 28, dx: 13, dy: 20, r: 150, s: 1.2, delay: 0.08 },
  { x: 50, y: 24, dx: -3, dy: 24, r: 200, s: 1, delay: 0.16 },
  { x: 64, y: 38, dx: 16, dy: 14, r: -170, s: 1.3, delay: 0.1 },
  { x: 35, y: 40, dx: -16, dy: 12, r: 130, s: 1.1, delay: 0.2 },
] as const;

/** Ambient particles drifting slowly and independently around the tree. */
const PARTICLES = [
  { x: 22, y: 30, s: 0.45, d: 14, delay: 0, teal: false },
  { x: 78, y: 26, s: 0.35, d: 17, delay: 2, teal: true },
  { x: 28, y: 68, s: 0.4, d: 15, delay: 4.5, teal: false },
  { x: 74, y: 70, s: 0.5, d: 19, delay: 1.2, teal: false },
  { x: 50, y: 14, s: 0.3, d: 16, delay: 6, teal: false },
  { x: 16, y: 50, s: 0.3, d: 21, delay: 3.3, teal: true },
  { x: 84, y: 48, s: 0.4, d: 18, delay: 7.5, teal: false },
  { x: 40, y: 82, s: 0.35, d: 20, delay: 5.2, teal: false },
  { x: 62, y: 84, s: 0.3, d: 17, delay: 8.4, teal: true },
] as const;

/** Orbital rings in a 0..100 viewBox. `f` flattens the circle into an ellipse. */
const RINGS = [
  { r: 33, f: 0.3, tilt: -10, dur: 22, dir: 1, dash: "0.6 1.6", pulse: false, dots: [0, 180] },
  { r: 41, f: 0.26, tilt: 7, dur: 34, dir: -1, dash: "", pulse: true, dots: [60] },
  { r: 47, f: 0.22, tilt: -3, dur: 46, dir: 1, dash: "", pulse: false, dots: [250] },
] as const;

function LeafShape({ pink }: { pink: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className="size-full overflow-visible">
      <path
        d="M10 1 C15 5 16 12 10 19 C4 12 5 5 10 1 Z"
        fill={pink ? "#F4C9F5" : "#E9D8FF"}
        fillOpacity="0.92"
      />
      <path d="M10 3 L10 17" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="0.8" />
    </svg>
  );
}

export function KalpavrikshaEmblem({
  isDark,
  reduceMotion = false,
  scrollProgress = 0,
  className = "",
}: KalpavrikshaEmblemProps) {
  const uid = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const orbitRefs = useRef<(SVGSVGElement | null)[]>([]);
  const [hovered, setHovered] = useState(false);
  const [paused, setPaused] = useState(false);
  const [growthKey, setGrowthKey] = useState(0);
  const [growing, setGrowing] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [rippleKey, setRippleKey] = useState(0);
  const lastBurst = useRef(0);

  const animate = !reduceMotion;

  // Pause every CSS animation while the tab is hidden or the hero is off-screen.
  useEffect(() => {
    if (!animate) return;
    const el = rootRef.current;
    let visible = true;
    let inView = true;
    const sync = () => setPaused(!(visible && inView));
    const onVis = () => {
      visible = document.visibilityState === "visible";
      sync();
    };
    document.addEventListener("visibilitychange", onVis);
    const io = el
      ? new IntersectionObserver(([entry]) => {
          inView = Boolean(entry?.isIntersecting);
          sync();
        })
      : null;
    if (el && io) io.observe(el);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, [animate]);

  const runGrowth = useCallback(() => {
    if (!animate) return;
    setGrowthKey((k) => k + 1);
    setGrowing(true);
  }, [animate]);

  // Clear the growth layers once the sequence has finished.
  useEffect(() => {
    if (!growing) return;
    const id = window.setTimeout(() => setGrowing(false), GROWTH_MS);
    return () => window.clearTimeout(id);
  }, [growing, growthKey]);

  // Play the growth sequence once, right after the tree has faded in.
  useEffect(() => {
    if (!animate) return;
    const id = window.setTimeout(runGrowth, 1100);
    return () => window.clearTimeout(id);
  }, [animate, runGrowth]);

  // Smoothly speed the orbits up on hover (playbackRate avoids the jump a duration change causes).
  useEffect(() => {
    const rate = hovered ? 1.9 : 1;
    for (const svg of orbitRefs.current) {
      svg?.getAnimations?.({ subtree: true }).forEach((a) => {
        a.playbackRate = rate;
      });
    }
  }, [hovered, paused]);

  const onEnter = () => {
    setHovered(true);
    const now = performance.now();
    if (animate && now - lastBurst.current > 2200) {
      lastBurst.current = now;
      setBurstKey((k) => k + 1);
    }
  };

  const onClick = () => {
    if (!animate) return;
    setRippleKey((k) => k + 1);
    setBurstKey((k) => k + 1);
    runGrowth();
  };

  const renderOrbits = (layer: "back" | "front") => (
    <svg
      ref={(n) => {
        orbitRefs.current[layer === "back" ? 0 : 1] = n;
      }}
      aria-hidden
      viewBox="0 0 100 100"
      className="orbit-svg pointer-events-none absolute inset-0 size-full overflow-visible"
      style={layer === "front" ? { clipPath: `url(#front-${uid})` } : undefined}
    >
      {layer === "front" && (
        <defs>
          <clipPath id={`front-${uid}`} clipPathUnits="userSpaceOnUse">
            <rect x="-20" y="52" width="140" height="80" />
          </clipPath>
        </defs>
      )}
      {RINGS.map((ring, i) => (
        <g key={i} transform={`translate(50 52) rotate(${ring.tilt}) scale(1 ${ring.f})`}>
          <circle
            r={ring.r}
            fill="none"
            stroke={i === 1 ? "#F4C9F5" : "#CDA4FF"}
            strokeOpacity={isDark ? (layer === "back" ? 0.28 : 0.22) : 0.38}
            strokeWidth={1}
            strokeDasharray={ring.dash ? ring.dash.split(" ").map((n) => Number(n) * 4).join(" ") : undefined}
            vectorEffect="non-scaling-stroke"
            className={ring.pulse && animate ? "ring-pulse" : undefined}
          />
          <g
            className={animate ? "spin" : undefined}
            style={{ "--dur": `${ring.dur}s`, "--dir": ring.dir === 1 ? "normal" : "reverse" } as React.CSSProperties}
          >
            {ring.dots.map((deg, j) => {
              const rad = (deg * Math.PI) / 180;
              const cx = +(ring.r * Math.cos(rad)).toFixed(3);
              const cy = +(ring.r * Math.sin(rad)).toFixed(3);
              const teal = i === 1;
              return (
                <g key={j} transform={`translate(${cx} ${cy})`}>
                  <g
                    className={animate ? "spin" : undefined}
                    style={
                      {
                        "--dur": `${ring.dur}s`,
                        "--dir": ring.dir === 1 ? "reverse" : "normal",
                      } as React.CSSProperties
                    }
                  >
                    <ellipse rx={1.9} ry={1.9 / ring.f} fill={teal ? "#55D6C5" : "#F4C9F5"} opacity={0.22} />
                    <ellipse rx={0.75} ry={0.75 / ring.f} fill="#FFFFFF" />
                  </g>
                </g>
              );
            })}
          </g>
        </g>
      ))}
    </svg>
  );

  const scrollEase = Math.min(Math.max(scrollProgress, 0), 1);

  return (
    <div
      ref={rootRef}
      className={`emblem-root relative size-full select-none ${paused ? "is-paused" : ""} ${
        hovered ? "is-hovered" : ""
      } ${className}`}
      style={{
        opacity: 1 - scrollEase * 0.35,
        transform: `scale(${1 - scrollEase * 0.06})`,
      }}
    >
      {/* ── Layer 5: ambient glow (closest-side gradient that fades to fully transparent) ── */}
      <div
        aria-hidden
        className="ambient pointer-events-none absolute inset-[-8%]"
        style={{
          background: isDark
            ? "radial-gradient(closest-side, rgba(244,201,245,0.24) 0%, rgba(205,164,255,0.34) 26%, rgba(108,46,178,0.26) 52%, rgba(84,34,141,0.10) 74%, rgba(16,9,31,0) 100%)"
            : "radial-gradient(closest-side, rgba(255,255,255,0.88) 0%, rgba(244,201,245,0.48) 40%, rgba(205,164,255,0.20) 66%, rgba(255,255,255,0) 100%)",
        }}
      />
      <div
        aria-hidden
        className={`ambient-hover pointer-events-none absolute inset-[6%] transition-opacity duration-700 ${
          hovered ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background:
            "radial-gradient(closest-side, rgba(255,245,255,0.24) 0%, rgba(244,201,245,0.22) 38%, rgba(205,164,255,0.12) 64%, rgba(205,164,255,0) 100%)",
        }}
      />

      {animate && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {PARTICLES.map((p, i) => (
            <span
              key={i}
              className="particle absolute rounded-full"
              style={
                {
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  width: `${p.s * 2}cqw`,
                  height: `${p.s * 2}cqw`,
                  background: p.teal ? "#55D6C5" : "#F4C9F5",
                  boxShadow: `0 0 ${p.s * 3}cqw ${p.teal ? "rgba(85,214,197,0.7)" : "rgba(244,201,245,0.7)"}`,
                  animationDuration: `${p.d}s`,
                  animationDelay: `-${p.delay}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* ── Layer 2 (back half) ── */}
      <div className={`absolute inset-0 ${animate ? "fade-in-late" : ""}`}>{renderOrbits("back")}</div>

      {/* ── Layer 1: the tree ── */}
      <div className={`absolute inset-0 ${animate ? "awaken" : ""}`}>
        <div className={`tree absolute inset-0 ${animate ? "breathe" : ""}`}>
          {/* Soft inner trunk & root illumination so the core and roots glow clearly against dark space. */}
          {isDark && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 14% 26% at 50% 52%, rgba(255,244,255,0.34) 0%, rgba(244,201,245,0.18) 52%, rgba(205,164,255,0) 100%), radial-gradient(ellipse 26% 12% at 50% 70%, rgba(244,201,245,0.28) 0%, rgba(205,164,255,0.14) 55%, rgba(205,164,255,0) 100%)",
              }}
            />
          )}
          {/* Static blurred glow copy; screen-blended in dark mode so dark PNG fringes never darken the aura. */}
          <Image
            src={SRC}
            alt=""
            aria-hidden
            width={IMG_W}
            height={IMG_H}
            sizes={IMG_SIZES}
            loading="eager"
            className={`glow-copy pointer-events-none absolute inset-0 size-full object-contain ${
              isDark ? "mix-blend-screen" : ""
            } ${animate ? "glow-breathe" : ""}`}
          />
          <Image
            src={SRC}
            alt="The Kalpavriksha — a glowing tree of knowledge with roots, branches and an orbit of light"
            width={IMG_W}
            height={IMG_H}
            sizes={IMG_SIZES}
            priority
            className={`relative size-full object-contain ${isDark ? "mix-blend-screen" : ""}`}
            style={{
              filter: isDark
                ? "brightness(1.2) contrast(1.06) saturate(1.16) drop-shadow(0 0 1.4cqw rgba(244,201,245,0.58)) drop-shadow(0 0 3.6cqw rgba(196,132,252,0.48))"
                : "brightness(1.06) contrast(1.04) saturate(1.12) drop-shadow(0 0.8cqw 2cqw rgba(84,34,141,0.28)) drop-shadow(0 0 2.6cqw rgba(216,180,254,0.55))",
            }}
          />
          {/* Luminous lavender-pink & pearl highlight pass (screen-blended, intensifies on hover). */}
          <Image
            src={SRC}
            alt=""
            aria-hidden
            width={IMG_W}
            height={IMG_H}
            sizes={IMG_SIZES}
            loading="eager"
            className={`pointer-events-none absolute inset-0 size-full object-contain mix-blend-screen transition-opacity duration-500 ${
              hovered ? "opacity-65" : isDark ? "opacity-30" : "opacity-15"
            }`}
            style={{
              filter: "brightness(1.15) saturate(1.18)",
            }}
          />

          {/* ── Layer 4: growth sequence (mounted only while it runs) ── */}
          {growing && animate && (
            <div key={growthKey} aria-hidden className="pointer-events-none absolute inset-0">
              <span className="root-glow absolute" />
              <span className="trunk-pulse absolute" />
              <Image
                src={SRC}
                alt=""
                width={IMG_W}
                height={IMG_H}
                sizes={IMG_SIZES}
                className="canopy-flash absolute inset-0 size-full object-contain mix-blend-screen"
              />
            </div>
          )}
        </div>
      </div>

      {/* ── Layer 2 (front half) ── */}
      <div className={`pointer-events-none absolute inset-0 ${animate ? "fade-in-late" : ""}`}>
        {renderOrbits("front")}
      </div>

      {/* ── Layer 3: falling leaves ── */}
      {animate && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {IDLE_LEAVES.map((l, i) => (
            <span
              key={i}
              className="leaf absolute"
              style={
                {
                  left: `${l.x}%`,
                  top: `${l.y}%`,
                  width: `${l.s}cqw`,
                  height: `${l.s}cqw`,
                  "--dx": l.dx,
                  "--dy": l.dy,
                  "--rot": `${l.r}deg`,
                  animationDuration: `${l.d}s`,
                  animationDelay: `${l.delay}s`,
                } as React.CSSProperties
              }
            >
              <LeafShape pink={l.pink} />
            </span>
          ))}
          {burstKey > 0 && (
            <span key={burstKey} className="absolute inset-0">
              {BURST_LEAVES.map((l, i) => (
                <span
                  key={i}
                  className="leaf-burst absolute"
                  style={
                    {
                      left: `${l.x}%`,
                      top: `${l.y}%`,
                      width: `${l.s}cqw`,
                      height: `${l.s}cqw`,
                      "--dx": l.dx,
                      "--dy": l.dy,
                      "--rot": `${l.r}deg`,
                      animationDelay: `${l.delay + (growing ? 1.7 : 0)}s`,
                    } as React.CSSProperties
                  }
                >
                  <LeafShape pink={i % 2 === 1} />
                </span>
              ))}
            </span>
          )}
        </div>
      )}

      {/* Click energy ripple */}
      {rippleKey > 0 && animate && (
        <span key={rippleKey} aria-hidden className="pointer-events-none absolute inset-0">
          <span className="ripple absolute" />
          <span className="ripple ripple-2 absolute" />
        </span>
      )}

      {/* Interaction target: only the tree itself, never the surrounding page. */}
      <button
        type="button"
        onClick={onClick}
        onPointerEnter={onEnter}
        onPointerLeave={() => setHovered(false)}
        onFocus={onEnter}
        onBlur={() => setHovered(false)}
        aria-label="Kalpavriksha tree. Activate to watch it grow."
        title="Tap the Kalpavriksha"
        data-no-flip
        className="pointer-events-auto absolute left-1/2 top-[48%] h-[54%] w-[40%] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-[45%] outline-none focus-visible:ring-2 focus-visible:ring-[#CDA4FF]/70"
      />

      <style jsx>{`
        .emblem-root {
          container-type: size;
          transition: opacity 400ms ease-out, transform 400ms ease-out;
        }
        .emblem-root.is-paused :global(*),
        .emblem-root.is-paused :global(*::before),
        .emblem-root.is-paused :global(*::after) {
          animation-play-state: paused !important;
        }

        /* Stage 0: awakening */
        .awaken {
          animation: awaken 1400ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @keyframes awaken {
          from {
            opacity: 0;
            transform: scale(0.94);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .fade-in-late {
          animation: fadeIn 1600ms ease-out 700ms both;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        /* Layer 1: breathing */
        .tree {
          will-change: transform;
        }
        .breathe {
          animation: breathe 7.5s ease-in-out 1.4s infinite;
        }
        @keyframes breathe {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.035);
          }
        }
        .tree :global(.glow-copy) {
          filter: blur(1.8cqw) brightness(1.35) saturate(1.45);
          opacity: 0.56;
          will-change: opacity;
          transition: opacity 600ms ease-out;
        }
        .tree :global(.glow-breathe) {
          animation: glowBreathe 7.5s ease-in-out 1.4s infinite;
        }
        .is-hovered :global(.glow-copy) {
          opacity: 0.9;
        }
        @keyframes glowBreathe {
          0%,
          100% {
            opacity: 0.52;
          }
          50% {
            opacity: 0.78;
          }
        }

        /* Layer 2: orbits */
        .spin {
          transform-origin: 0 0;
          animation: spin var(--dur) linear infinite;
          animation-direction: var(--dir);
        }
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
        .ring-pulse {
          animation: ringPulse 9s ease-in-out infinite;
        }
        @keyframes ringPulse {
          0%,
          70%,
          100% {
            stroke-opacity: 0.22;
          }
          82% {
            stroke-opacity: 0.6;
          }
        }

        /* Layer 3: leaves */
        .leaf,
        .leaf-burst {
          opacity: 0;
          will-change: transform, opacity;
          filter: drop-shadow(0 0 0.5cqw rgba(244, 201, 245, 0.9));
        }
        .leaf {
          animation-name: leafFall;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
          animation-fill-mode: both;
        }
        @keyframes leafFall {
          0% {
            opacity: 0;
            transform: translate(0, 0) rotate(0deg) scale(0.6);
          }
          8% {
            opacity: 0.9;
            transform: translate(calc(var(--dx) * 0.1cqw), calc(var(--dy) * 0.06cqh)) rotate(calc(var(--rot) * 0.1)) scale(1);
          }
          40% {
            transform: translate(calc(var(--dx) * 0.7cqw), calc(var(--dy) * 0.45cqh)) rotate(calc(var(--rot) * 0.5)) scale(1);
          }
          62% {
            opacity: 0;
            transform: translate(calc(var(--dx) * 1cqw), calc(var(--dy) * 0.75cqh)) rotate(var(--rot)) scale(0.85);
          }
          100% {
            opacity: 0;
            transform: translate(calc(var(--dx) * 1cqw), calc(var(--dy) * 0.75cqh)) rotate(var(--rot)) scale(0.85);
          }
        }
        .leaf-burst {
          animation: leafBurst 2.6s cubic-bezier(0.25, 0.8, 0.35, 1) both;
        }
        @keyframes leafBurst {
          0% {
            opacity: 0;
            transform: translate(0, 0) rotate(0deg) scale(0.5);
          }
          15% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translate(calc(var(--dx) * 1cqw), calc(var(--dy) * 1cqh)) rotate(var(--rot)) scale(0.9);
          }
        }

        /* Layer 4: growth sequence */
        .root-glow {
          left: 50%;
          top: 70%;
          width: 36%;
          height: 12%;
          margin: -6% 0 0 -18%;
          border-radius: 50%;
          background: radial-gradient(closest-side, rgba(244, 201, 245, 0.75), rgba(205, 164, 255, 0.35) 55%, rgba(205, 164, 255, 0));
          opacity: 0;
          animation: rootGlow 1700ms ease-out both;
        }
        @keyframes rootGlow {
          0% {
            opacity: 0;
            transform: scale(0.5);
          }
          35% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: scale(1.15);
          }
        }
        .trunk-pulse {
          left: 50%;
          top: 62%;
          width: 7%;
          height: 14%;
          margin: -7% 0 0 -3.5%;
          border-radius: 50%;
          background: radial-gradient(closest-side, rgba(255, 255, 255, 0.95), rgba(244, 201, 245, 0.55) 45%, rgba(85, 214, 197, 0.15) 75%, rgba(85, 214, 197, 0));
          opacity: 0;
          animation: trunkPulse 1300ms cubic-bezier(0.45, 0, 0.3, 1) 600ms both;
        }
        @keyframes trunkPulse {
          0% {
            opacity: 0;
            transform: translateY(0) scale(0.7);
          }
          20% {
            opacity: 1;
          }
          85% {
            opacity: 0.85;
            transform: translateY(-24cqh) scale(1.4, 1.1);
          }
          100% {
            opacity: 0;
            transform: translateY(-27cqh) scale(2.2);
          }
        }
        .tree :global(.canopy-flash) {
          opacity: 0;
          -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 48%, transparent 62%);
          mask-image: linear-gradient(to bottom, #000 0%, #000 48%, transparent 62%);
          animation: canopyFlash 1500ms ease-out 1500ms both;
        }
        @keyframes canopyFlash {
          0% {
            opacity: 0;
          }
          30% {
            opacity: 0.75;
          }
          100% {
            opacity: 0;
          }
        }

        /* Layer 5: particles */
        .particle {
          opacity: 0;
          animation-name: drift;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
          will-change: transform, opacity;
        }
        @keyframes drift {
          0% {
            opacity: 0;
            transform: translate(0, 0);
          }
          25% {
            opacity: 0.75;
          }
          50% {
            transform: translate(1.5cqw, -4cqh);
          }
          75% {
            opacity: 0.6;
          }
          100% {
            opacity: 0;
            transform: translate(-1cqw, -8cqh);
          }
        }

        /* Click ripple (scales a fixed ring; no layout animation) */
        .ripple {
          left: 50%;
          top: 50%;
          width: 30%;
          height: 30%;
          margin: -15% 0 0 -15%;
          border-radius: 9999px;
          border: 1.5px solid rgba(244, 201, 245, 0.75);
          box-shadow: 0 0 2cqw rgba(205, 164, 255, 0.45);
          opacity: 0;
          animation: ripple 1200ms cubic-bezier(0.15, 0.7, 0.3, 1) both;
        }
        .ripple-2 {
          border-color: rgba(85, 214, 197, 0.5);
          animation-delay: 180ms;
        }
        @keyframes ripple {
          0% {
            opacity: 0.9;
            transform: scale(0.3);
          }
          100% {
            opacity: 0;
            transform: scale(2.6);
          }
        }
      `}</style>
    </div>
  );
}
