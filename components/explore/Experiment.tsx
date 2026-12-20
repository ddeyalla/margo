import { corpus, type experiment } from "./model";

const colors = ["#70b3ed", "#ddab58", "#6fc5a2", "#ca95e9"];
const visible = (s: string) => s.replaceAll(" ", "·") || "…";

export function Experiment({ input, step, result, edit, inspect }: {
  input: string; step: number; result: ReturnType<typeof experiment>; edit(text: string): void; inspect?: (question: string) => void;
}) {
  const { tokens, options, total } = result;
  return (
    <>
      <label className="block text-label text-fog">
        Your sentence
        <input value={input} maxLength={96} onChange={e => edit(e.target.value)}
          className="mt-1 block w-full rounded-lg bg-tint px-4 py-3 font-reading text-xl text-paper" />
      </label>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-label text-fog">
        {["The sky is", "The sea is", "The sky looks", "नमस्ते"].map(example =>
          <button key={example} className="hover:underline" onClick={() => edit(example)}>{example}</button>)}
      </div>
      <div className="my-6 flex flex-wrap justify-center gap-1.5" key={input + step}>
        {!input && <p>Enter some text to see its tokens.</p>}
        {tokens.map(({id, text}, i) =>
          <button key={i} disabled={!inspect} title="Ask about this token" onClick={() => inspect?.("Why is token " + (i + 1) + " encoded as ID " + id + " here?")}
            className="explore-token enabled:hover:ring-1" style={{ animationDelay: Math.min(i, 12) * 55 + "ms",
            backgroundColor: colors[i % colors.length] + (step >= 2 && i !== tokens.length - 1 ? "0b" : "33") }}>
            {visible(text)}
            {step >= 1 && <small className="block border-t border-current/15 pt-1 text-xs">{id}</small>}
          </button>)}
      </div>
      {step < 2 ? <p className="text-center text-label text-fog">cl100k_base · {tokens.length} tokens · Spaces appear as dots. “…” holds partial bytes.</p> :
        <>
          <p className="text-label text-fog">Bigram model · {total} matches for the final token</p>
          {!total && <p className="py-3">No continuation in these examples. Try “The sky is”.</p>}
          {options.map(o =>
            <button key={o.id} disabled={step !== 3 || input.length + o.text.length > 96}
              className="mt-2 flex w-full items-center gap-3 rounded-md px-2 py-2 text-body enabled:hover:bg-tint"
              onClick={() => edit(input + o.text)}>
              <span className="w-16 text-left font-mono">{visible(o.text)}</span>
              <span className="flex-1 rounded bg-tint-strong"><span className="explore-bar" style={{width: o.probability * 100 + "%"}} /></span>
              {step === 2 ? o.count + " of " + total : Math.round(o.probability * 100) + "%"}
            </button>)}
          <details className="mt-3 text-body text-fog"><summary>See the six training examples</summary>
            {corpus.map(s => <div key={s}>{s}</div>)}
          </details>
        </>}
    </>
  );
}
