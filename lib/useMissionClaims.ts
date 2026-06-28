"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "arcadex:missions:claimed";

export function useMissionClaims() {
  const [claimed, setClaimed] = useState<string[] | null>(null);
  const ref = useRef<string[]>([]);

  useEffect(() => {
    let initial: string[] = [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) initial = JSON.parse(raw);
    } catch {
      initial = [];
    }
    ref.current = initial;
    setClaimed(initial);
  }, []);

  const claim = useCallback((id: string) => {
    if (ref.current.includes(id)) return;
    const next = [...ref.current, id];
    ref.current = next;
    setClaimed(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage failures
    }
  }, []);

  const isClaimed = useCallback((id: string) => ref.current.includes(id), []);

  return { claimed, claim, isClaimed };
}
