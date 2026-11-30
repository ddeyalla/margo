/* A rating can show a moment late. A second key press on the same card must not count twice.
   A card is the same card while its set id and its count of reviews are the same. */

export interface RateGuard {
  /** True the first time for this card, false after. */
  claim(setId: string, reps: number): boolean;
  /** Let this card be rated again. Call it when its rating was not saved. */
  release(setId: string, reps: number): void;
  /** Forget all cards. Call it when the sets change. */
  reset(): void;
}

export function createRateGuard(): RateGuard {
  const seen = new Set<string>();
  return {
    claim(setId, reps) {
      const key = `${setId}:${reps}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    },
    release: (setId, reps) => void seen.delete(`${setId}:${reps}`),
    reset: () => seen.clear(),
  };
}
