/** The start of a JSON object with a complete first key. */
const CUT_OFF = /^\{\s*"(?:[^"\\\n]|\\.)*"\s*:/;

/** The end of the balanced object that starts at `start`, or -1 when it never closes. */
const objectEnd = (text: string, start: number): number => {
  let depth = 0;
  let inString = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (ch === "\\") i++;
      else if (ch === '"') inString = false;
    } else if (ch === '"') inString = true;
    else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) return i;
  }
  return -1;
};

/**
 * The first complete JSON object in the text, skipping any fence or notes around it.
 * A stray brace in the notes before the object is skipped: a candidate counts only when it parses.
 */
export const firstObject = (text: string): string | null => {
  let fallback: string | null = null;
  let start = text.indexOf("{");
  while (start >= 0) {
    const end = objectEnd(text, start);
    if (end < 0) {
      // A JSON object that never closes is cut off. Objects inside it are fragments, not the answer.
      // A brace in prose that never closes ("{oops", '{"oops') is skipped. A cut-off object has a whole key and a colon.
      if (CUT_OFF.test(text.slice(start))) break;
      start = text.indexOf("{", start + 1);
      continue;
    }
    const candidate = text.slice(start, end + 1);
    try {
      JSON.parse(candidate);
      return candidate;
    } catch {
      fallback ??= candidate;
    }
    // Skip the whole failed candidate, so an object inside a broken outer object is never returned.
    start = text.indexOf("{", end + 1);
  }
  return fallback;
};
