"use client";

import { useEffect, useRef } from "react";

/**
 * Moves the focus to the page's heading when `step` changes, so screen readers hear the new step and
 * the next Tab starts from its top. Put the ref on the element that holds the heading.
 */
export function useHeadingFocus<T extends HTMLElement>(step: string) {
  const ref = useRef<T>(null);
  const was = useRef(step);
  useEffect(() => {
    if (was.current === step) return;
    was.current = step;
    const h = ref.current?.querySelector("h1");
    if (!h) return;
    h.tabIndex = -1;
    h.style.outline = "none";
    h.style.boxShadow = "none";
    h.focus({ preventScroll: true });
  }, [step]);
  return ref;
}
