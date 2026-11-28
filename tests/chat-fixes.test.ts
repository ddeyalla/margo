// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { createKeyedStore, draftKey, textDrafts } from "@/components/chat/drafts";
import { needsEnhancers } from "@/components/chat/markdownEnhancers";
import { glanceAt, sentenceAround } from "@/components/reader/glance";
import { Narrator, type FoliateTTS } from "@/components/reader/narrator";

describe("drafts", () => {
  it("keeps the words of each place apart, and drops an empty draft", () => {
    const list = draftKey("book", "list");
    const thread = draftKey("book", "t1");
    textDrafts.write(list, "a long question");
    textDrafts.write(thread, "another");
    expect(textDrafts.read(list)).toBe("a long question");
    expect(textDrafts.read(thread)).toBe("another");
    textDrafts.write(list, "");
    expect(textDrafts.read(list)).toBe("");
    expect(textDrafts.read(thread)).toBe("another");
  });

  it("tells its listeners about a change", () => {
    const store = createKeyedStore<number>();
    const listener = vi.fn();
    const off = store.subscribe(listener);
    store.set("a", 1);
    store.set("a", undefined);
    off();
    store.set("a", 2);
    expect(listener).toHaveBeenCalledTimes(2);
    expect(store.get("a")).toBe(2);
  });
});

describe("needsEnhancers", () => {
  it("asks for math and code colours only when a block needs them", () => {
    expect(needsEnhancers("Plain text with $5 and $10.")).toBe(false);
    expect(needsEnhancers("Math: $$x^2$$")).toBe(true);
    expect(needsEnhancers("```python\nprint(1)\n```")).toBe(true);
    expect(needsEnhancers("```\nno language\n```")).toBe(false);
  });
});

describe("sentenceAround with an offset", () => {
  it("gives the sentence of the word that was pointed at, not the first one that holds it", () => {
    const block = "A token is a piece. Each token has an id.";
    expect(sentenceAround(block, "token")).toBe("A token is a piece.");
    expect(sentenceAround(block, "token", block.lastIndexOf("token"))).toBe("Each token has an id.");
  });
});

describe("glanceAt on a page", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    Reflect.deleteProperty(document, "caretRangeFromPoint");
  });

  it("gives the sentence of the second occurrence when the pointer is on it", () => {
    document.body.innerHTML = "<p>A token is a piece. Each token has an id.</p>";
    const text = document.querySelector("p")!.firstChild as Text;
    const second = text.nodeValue!.lastIndexOf("token");
    /* jsdom has no caret lookup, so the test stands in for the browser's answer at the second word. */
    const caret = document.createRange();
    caret.setStart(text, second + 1);
    caret.setEnd(text, second + 1);
    Object.defineProperty(document, "caretRangeFromPoint", { configurable: true, value: vi.fn(() => caret) });
    const target = glanceAt(document, 0, 0);
    expect(target?.term).toBe("token");
    expect(target?.sentence).toBe("Each token has an id.");
    expect(target?.range.startOffset).toBe(second);
  });
});

describe("Narrator", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("aborts the speech request when it is paused, and closes the audio device when disposed", async () => {
    const closed = vi.fn(async () => {});
    vi.stubGlobal(
      "AudioContext",
      class {
        currentTime = 0;
        destination = {};
        resume = async () => {};
        close = closed;
        createBufferSource() {
          return { connect() {}, stop() {}, start() {}, onended: null };
        }
      },
    );
    let signal: AbortSignal | undefined;
    const say = (_c: BaseAudioContext, _t: string, _v: string, _s: number, given?: AbortSignal) => {
      signal = given;
      return new Promise<AudioBuffer>(() => {});
    };
    const tts = {
      doc: {},
      start: () => undefined,
      resume: () => '<speak xmlns="http://www.w3.org/2001/10/synthesis"><mark name="a"/>Hello there, this is a block of text.</speak>',
      next: () => undefined,
      from: () => undefined,
      setMark() {},
    } as unknown as FoliateTTS;
    const narrator = new Narrator({ tts: async () => tts, nextSection: async () => false, stopped() {} }, say);
    await narrator.play(null);
    await vi.waitFor(() => expect(signal).toBeDefined());
    expect(signal!.aborted).toBe(false);
    narrator.pause();
    expect(signal!.aborted).toBe(true);
    narrator.dispose();
    expect(closed).toHaveBeenCalledOnce();
  });
});
