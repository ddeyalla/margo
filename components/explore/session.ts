import { validFrames, validTurns, type Frame, type Turn } from "@/lib/shared/explore";

export type Session = {
  input: string;
  topic: string;
  frames: Frame[] | null;
  draft: string;
  turns: Turn[];
  step: number;
  reading: boolean;
};

export const fresh = (): Session => ({
  input: "The sky is", topic: "", frames: null, draft: "", turns: [], step: 0, reading: false,
});

export function restore(raw: string | null): Session {
  if (!raw) return fresh();
  try {
    const s = JSON.parse(raw);
    if (typeof s.input === "string" && s.input.length <= 96 && typeof s.topic === "string" && s.topic.length <= 2000 &&
      typeof s.draft === "string" && s.draft.length <= 1200 && typeof s.reading === "boolean" &&
      (s.frames === null || validFrames(s.frames)) && validTurns(s.turns) &&
      Number.isInteger(s.step) && s.step >= 0 && s.step < (s.frames?.length ?? 4)) return s;
  } catch { /* Ignore unreadable local storage. */ }
  return fresh();
}
