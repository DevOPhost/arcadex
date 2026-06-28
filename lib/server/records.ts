import { getRecordConfig } from "@/lib/games-data";

export function isBetterRecord(gameId: string, currentBest: number | null, nextScore: number) {
  if (currentBest === null) return true;
  const config = getRecordConfig(gameId);
  return config.recordMode === "min" ? nextScore < currentBest : nextScore > currentBest;
}

export function expectedRecordUnit(gameId: string) {
  return getRecordConfig(gameId).recordUnit;
}
