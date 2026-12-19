// Explicit live benchmark. Uses the signed-in Codex CLI and an isolated library.
// Run one case with node scripts/evaluate-lessons.mjs --live percentages
import { mkdtemp, readFile, realpath, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { loadApp } from "./load-app.mjs";

const cases = {
  product: "ai product management",
  percentages: "I'm a beginner. Why does a 20% loss need a 25% gain to recover? Teach me how to calculate it for any loss.",
  agents: "I know Python and have used an LLM API. Teach me to build, evaluate and operate reliable AI agents in production. I want to build a customer support agent by the end.",
  sampling: "Using the attached field notes, teach me how to decide whether a survey estimate represents the entire campus. Show me how to correct it.",
};
const [, , flag, name] = process.argv;
if (flag !== "--live" || !Object.hasOwn(cases, name)) {
  throw new Error("Choose --live followed by " + Object.keys(cases).join(", ") + ". This uses the Codex CLI.");
}

// A failed benchmark can resume the private draft just as a second Home submission would.
const prefix = "margo-eval-" + name + "-";
const resume = process.argv[4];
if (resume && (!resume.startsWith(prefix) || !/^[a-zA-Z0-9]{6}$/.test(resume.slice(prefix.length)))) {
  throw new Error("Expected the temporary directory name printed by the previous run.");
}
const root = await realpath(tmpdir());
const dataDir = resume ? path.join(root, resume) : await mkdtemp(path.join(root, prefix));
if (resume && (await realpath(dataDir) !== dataDir || await readFile(path.join(dataDir, "goal.txt"), "utf8") !== cases[name])) {
  throw new Error("Cannot resume a different benchmark.");
}
if (!resume) await writeFile(path.join(dataDir, "goal.txt"), cases[name]);
process.env.DATA_DIR = dataDir;
delete process.env.BOOKS_DIR;
delete process.env.NOTES_DIR;
const { draftCourseOutline, createAndCompileCourse } = await loadApp("lib/server/course-compiler.ts");
const { PROVIDERS, modelFor } = await loadApp("lib/server/tutor/providers.ts");
const { readBookState } = await loadApp("lib/server/store.ts");
const { readResourcePayload } = await loadApp("lib/server/resources.ts");
const { importResource } = await loadApp("lib/server/scrape.ts");
const { evaluateCompiledCourse } = await loadApp("lib/shared/course-eval.ts");
const input = { goal: cases[name], depth: "intermediate", horizon: "focused", sittingMinutes: 30 };
if (name === "sampling") {
  const source = await importResource({
    title: "Campus survey field notes", publishedAt: "2026-01-15",
    markdown: `# Campus survey field notes

There are 800 commuters and 200 residents enrolled. An interviewer at the dorm entrance found 60 residents and 40 commuters willing to answer. Of these respondents, 48 residents and 12 commuters supported later dining hours. Nobody was selected randomly. Students who did not pass the entrance that evening had no opportunity to take part. The registrar knows the enrollment counts but has no separate measurements of student preferences.`,
  }, { dataDir, indexForSearch: false });
  input.bookIds = [source.id];
}

const start = Date.now();
const elapsed = () => Math.round((Date.now() - start) / 1000);
const model = modelFor({}, "codex");
const calls = [];
let firstReadableSeconds;
const arrivals = [];
const provider = {
  ...PROVIDERS.codex,
  async *run(turn, signal) {
    const task = turn.messages[0].content.split("\n", 1)[0];
    const begin = Date.now();
    try {
      yield* PROVIDERS.codex.run(turn, signal);
    } finally {
      const call = { task, ms: Date.now() - begin, retry: turn.messages.length > 1, aborted: signal.aborted };
      calls.push(call);
      console.log(elapsed() + "s", call);
    }
  },
};
const options = {
  dataDir, booksDir: null, notesDir: null, synthesizeProvider: provider, synthesizeModel: model,
  onPreview(event) {
    if (event.opening || event.section) {
      const { index = 0, body } = event.opening || event.section;
      const words = body.trim().split(/\s+/).length;
      if (!arrivals.some((entry) => entry.index === index && entry.words === words)) {
        arrivals.push({ index, words, seconds: elapsed() });
        console.log(elapsed() + "s", "Section", index + 1, words, "words");
      }
    }
    if (firstReadableSeconds === undefined && (event.opening || event.section?.index === 0)) {
      firstReadableSeconds = elapsed();
      console.log(firstReadableSeconds + "s", "First readable section");
    }
  },
  onProgress: (message) => console.log(elapsed() + "s", message),
};
console.log(name, model, dataDir);
const draft = await draftCourseOutline(input, options);
const outlineSeconds = elapsed();
console.log(outlineSeconds + "s", "Lessons", draft.units.length);
const { course, unit1ResourceId: id } = await createAndCompileCourse(draft, options);
const file = path.join(dataDir, (await readBookState(id, dataDir)).meta.relPath);
const bodyMarkdown = await readFile(file, "utf8");
const { citations, glances } = await readResourcePayload(id, file, dataDir);
const report = evaluateCompiledCourse(course, [{
  unitIndex: 0, title: course.units[0].title, resourceId: id, bodyMarkdown, citations, glances, quiz: null,
}]);
const result = { model, calls, arrivals, firstReadableSeconds, outlineSeconds, seconds: elapsed(), file, course, report };
await writeFile(path.join(dataDir, "report.json"), JSON.stringify(result, null, 2));
console.log({ file, score: report.score, failures: report.failedGates });
if (!report.passedAllGates) process.exitCode = 1;
