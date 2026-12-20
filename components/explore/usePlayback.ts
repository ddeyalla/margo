import { useEffect, useEffectEvent, useState } from "react";
import { fetchSpeech } from "@/components/reader/narrator";
import { DEFAULT_VOICE } from "@/lib/shared/voices";

/** Each step owns its timer or voice buffer. Leaving it cancels both synthesis and playback. */
export function usePlayback(step: number, last: number, text: string, advance: (step: number) => void) {
  const [playing, play] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [narrate, setNarrate] = useState(false);
  const [problem, setProblem] = useState("");
  const next = useEffectEvent(() => {
    if (!playing) return;
    if (step < last) advance(step + 1);
    if (step === last || (!narrate && step + 1 === last)) play(false);
  });
  useEffect(() => {
    if (!playing) return;
    if (!narrate) {
      const timer = window.setTimeout(() => next(), 5500 / speed);
      return () => clearTimeout(timer);
    }
    const controller = new AbortController();
    let context: AudioContext | undefined;
    const speak = async () => {
      context = new AudioContext();
      await context.resume();
      const buffer = await fetchSpeech(context, text, DEFAULT_VOICE, speed, controller.signal);
      if (controller.signal.aborted) return;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      source.onended = () => { if (!controller.signal.aborted) next(); };
      source.start();
    };
    void speak().catch(() => {
      if (controller.signal.aborted) return;
      play(false);
      setNarrate(false);
      setProblem("Voice unavailable. Set up Read aloud in a book or play silently.");
    });
    return () => {
      controller.abort();
      void context?.close();
    };
  }, [step, playing, speed, text, narrate]);
  function toggleNarration() {
    play(false);
    setProblem("");
    setNarrate(!narrate);
  }
  return { playing, play, speed, setSpeed, narrate, toggleNarration, problem };
}
