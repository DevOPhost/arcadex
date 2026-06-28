"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "arcadex:reduce-motion";

function applyClass(enabled: boolean) {
  document.documentElement.classList.toggle("reduce-motion", enabled);
}

export function useMotionPreference() {
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    let initial = false;
    try {
      initial = window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      initial = false;
    }
    setEnabled(initial);
    applyClass(initial);
  }, []);

  const toggle = useCallback((next: boolean) => {
    setEnabled(next);
    applyClass(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    } catch {
      // ignore storage failures
    }
  }, []);

  return { enabled, toggle };
}
