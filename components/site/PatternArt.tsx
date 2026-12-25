"use client";

import { TabbiedPattern } from "tabbied/react";
import bloks from "tabbied/patterns/bloks";
import comet from "tabbied/patterns/comet";
import curl from "tabbied/patterns/curl";
import maze from "tabbied/patterns/maze";
import metro from "tabbied/patterns/metro";
import mixtape from "tabbied/patterns/mixtape";
import northstar from "tabbied/patterns/northstar";
import terrain from "tabbied/patterns/terrain";
import tesserae from "tabbied/patterns/tesserae";
import trigram from "tabbied/patterns/trigram";
import weave from "tabbied/patterns/weave";
import type { PatternSlug } from "@/lib/pattern";
import styles from "./PatternCover.module.css";

const DESIGNS = { bloks, comet, curl, maze, metro, mixtape, northstar, terrain, tesserae, trigram, weave } satisfies Record<PatternSlug, unknown>;

export interface PatternArtProps {
  slug: PatternSlug;
  seed: string;
  palette: string[];
  options?: Record<string, string | number | boolean>;
  cellSize: number;
  redrawInterval?: number;
  paused: boolean;
}

/** The drawing itself. Loaded by PatternCover after the page is up: the designs and their engine are a big download. */
export default function PatternArt({ slug, ...rest }: PatternArtProps) {
  return <TabbiedPattern pattern={DESIGNS[slug]} {...rest} className={styles.pattern} />;
}
