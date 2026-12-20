export type Frame = { title: string; nodes: string[]; explanation: string; detail: string };
export type Turn = { question: string; answer: string; step: number; input: string };

const bounded = (v: unknown, limit: number): v is string =>
  typeof v === "string" && !!v.trim() && v.length <= limit;

export function validFrames(value: unknown): value is Frame[] {
  return Array.isArray(value) && value.length >= 2 && value.length <= 6 &&
    value.every(f => f && bounded(f.title, 80) && bounded(f.explanation, 420) && bounded(f.detail, 900)
      && Array.isArray(f.nodes) && f.nodes.length >= 2 && f.nodes.length <= 5
      && f.nodes.every((n: unknown) => bounded(n, 60)));
}

export function validTurns(value: unknown): value is Turn[] {
  return Array.isArray(value) && value.length <= 30 && value.every(t => t &&
    typeof t.input === "string" && t.input.length <= 96 && bounded(t.question, 1200) && bounded(t.answer, 3000) && Number.isInteger(t.step) && t.step >= 0 && t.step < 6);
}
