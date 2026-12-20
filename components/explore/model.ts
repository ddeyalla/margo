import { encode, decode } from "gpt-tokenizer/encoding/cl100k_base";
import type { Frame } from "@/lib/shared/explore";

export const frames: Frame[] = [
  {
    title: "Break the sentence into tokens", nodes: ["Text", "Tokens"],
    explanation: "A model reads pieces of text. Try replacing “sky” with your name, or add a space at the end.",
    detail: "A tokenizer has a fixed vocabulary. It can reuse familiar pieces to spell unfamiliar words. Here · marks a space. Some characters span several tokens because the encoding works with bytes. A partial character appears when its final bytes arrive.",
  },
  {
    title: "Look up each ID", nodes: ["Tokens", "IDs"],
    explanation: "Each piece has a number in the cl100k_base vocabulary. Which IDs stay the same when you edit the sentence?",
    detail: "An ID is an address. Two nearby IDs need not mean similar things. A transformer uses each ID to look up a learned vector called an embedding. Other encodings can assign completely different IDs to the same text.",
  },
  {
    title: "Count what followed", nodes: ["Last ID", "Counts"],
    explanation: "Our miniature model only remembers the last token. It looks for that ID in six examples and counts what came next.",
    detail: "This is a bigram model. Each sentence is a separate training example. Only adjacent pairs within one sentence count. Try “The sky is” and “The sea is”. Can the model tell them apart?",
  },
  {
    title: "Predict the next token", nodes: ["Counts", "Probabilities"],
    explanation: "Divide each count by the total number of matches. Pick a continuation to feed it back into the model.",
    detail: "A transformer can use earlier context to produce scores for its vocabulary. Softmax turns those scores into probabilities. Our model uses relative frequencies instead. It has no fallback when it encounters a token with no known successor.",
  },
];

export const corpus = ["The sky is blue", "The sea is blue", "The sky is clear", "The sky looks dark", "The sea looks calm", "The sky turns red"];
const literal = (s: string) => encode(s, { disallowedSpecial: new Set() });
const training = corpus.map(literal);

export function experiment(input: string) {
  const ids = literal(input);
  // Decode in order so the UTF-8 decoder carries partial characters across token boundaries.
  const tokens = ids.map(id => ({ id, text: decode([id]) }));
  const counts = new Map<number, number>();
  for (const sentence of training) {
    sentence.slice(1).forEach((next, i) => {
      if (sentence[i] === ids.at(-1)) counts.set(next, (counts.get(next) ?? 0) + 1);
    });
  }
  const total = [...counts.values()].reduce((a,b) => a + b, 0);
  const options = Array.from(counts, ([id, count]) => ({ id, text: decode([id]), count, probability: count / total }));
  return { tokens, options, total };
}
