import type { Options } from "react-markdown";
import { BOARD_FENCE } from "@/lib/shared/boards";

export interface Enhancers {
  rehypePlugins: NonNullable<Options["rehypePlugins"]>;
}

let ready: Enhancers | null = null;
let loading: Promise<Enhancers | null> | null = null;

/** Text that has math between double dollars, or a fenced block that names a language. */
export const needsEnhancers = (text: string) => /\$\$|^[ \t]*(`{3,}|~{3,})[ \t]*[\w#+.-]/m.test(text);

/** Math and code colours, loaded when a block first needs them. They are large and most replies need neither. */
export const enhancers = {
  current: () => ready,
  load(): Promise<Enhancers | null> {
    return (loading ??= Promise.all([import("katex/dist/katex.min.css"), import("rehype-katex"), import("rehype-highlight")])
      .then(([, katex, highlight]) => {
        /* Code is highlighted only when its fence names a language; Mermaid is left for the diagram. */
        ready = { rehypePlugins: [katex.default, [highlight.default, { detect: false, plainText: ["mermaid", "Mermaid", BOARD_FENCE] }]] };
        return ready;
      })
      .catch(() => {
        /* The text stays plain. It is tried again next time. */
        loading = null;
        return null;
      }));
  },
};
