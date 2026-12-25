"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import type { DisciplineKey } from "@/lib/data";
import { useMotionPaused } from "@/lib/demo";
import { hash01, paletteFor, patternSlugFor, type PatternSlug } from "@/lib/pattern";
import styles from "./PatternCover.module.css";

const PatternArt = lazy(() => import("./PatternArt"));

export interface PatternCoverProps {
  discipline: DisciplineKey;
  /** Usually the resource ID, so the same resource always gets the same cover. */
  seed: string;
  /** Overrides the discipline's design. */
  kind?: PatternSlug;
  /** A fixed palette, ground first (see `NEUTRAL_PALETTE`); the discipline's colors otherwise. */
  palette?: string[];
  /** Set true to leave the ground see-through, so whatever is behind the cover shows between the shapes. */
  transparent?: boolean;
  /** Tabbied option values for the design, keyed by option id (such as Curl's `frequency`). */
  options?: Record<string, string | number | boolean>;
  /** Target cell size in px. Small thumbnails read better with smaller cells. */
  cellSize?: number;
  /** Set false to keep the cover still even when animations are on. */
  motion?: boolean;
  /** Shown over the pattern, such as photo cutouts (`CutoutRain`). */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * PatternCover: a Tabbied generative pattern sized by its box (set width and height with
 * `className` or `style`). Decorative and hidden from assistive technology. The pattern is drawn
 * in the browser, so its code loads after the page does, and the cover is plain until then.
 */
export function PatternCover({ discipline, seed, kind, palette, transparent = false, options, cellSize = 32, motion = true, children, className, style }: PatternCoverProps) {
  const { paused } = useMotionPaused();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const slug = kind || patternSlugFor(discipline);
  // Covers slowly drift to a new arrangement, like a live Tabbied pattern. Tabbied skips
  // this under prefers-reduced-motion, and the footer toggle pauses it.
  const interval = motion ? Math.round(6000 + hash01(seed) * 5000) : undefined;
  const colors = paletteFor(discipline, palette);
  return (
    <div aria-hidden="true" className={[styles.cover, transparent ? styles.clear : "", className].filter(Boolean).join(" ")} style={style}>
      {ready ? (
        <Suspense fallback={null}>
          <PatternArt slug={slug} seed={seed} palette={transparent ? ["transparent", ...colors.slice(1)] : colors} options={options} cellSize={cellSize} redrawInterval={interval} paused={paused} />
        </Suspense>
      ) : null}
      {children}
    </div>
  );
}
