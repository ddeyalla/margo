// @vitest-environment jsdom
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DraftProse } from "@/components/reader/MarkdownReader";

function render(body: string, firstBlock = 0) {
  const article = document.createElement("article");
  article.innerHTML = renderToStaticMarkup(createElement(DraftProse, { body, firstBlock }));
  return article;
}

describe("Draft lesson prose", () => {
  it("keeps the published block numbering across lists, tables and fenced code", () => {
    const article = render([
      "Compare **both** groups.",
      "- One\n- Two",
      "|Group|Count|\n|---|---|\n|A|42|",
      "```js\nconst count = 42;\n\nprint(count);\n```",
      "What changes?",
    ].join("\n\n"), 7);
    expect(Array.from(article.children, (el) => el.getAttribute("data-draft-block"))).toEqual(["7", "8", "9", "10", "11"]);
    expect(article.querySelector("strong")?.textContent).toBe("both");
    expect(article.querySelectorAll("li")).toHaveLength(2);
    expect(article.querySelector("table td:last-child")?.textContent).toBe("42");
    expect(article.querySelector("pre code")?.textContent).toContain("print(count);");
  });

  it("preserves labels while keeping draft links, images and diagrams inert", () => {
    const article = render([
      "[Support](#cite-1) from [this survey](https://example.org).",
      "![Survey data](https://example.org/tracking.png)",
      '<img src="https://example.org/tracking.png">',
      "```mermaid\ngraph LR\nA-->B\n```",
    ].join("\n\n"));
    expect(article.textContent).toContain("Support from this survey.");
    expect(article.textContent).toContain("Survey data");
    expect(article.querySelector("pre code")?.textContent).toContain("A-->B");
    expect(article.querySelector("a, button, img, svg, [data-md-block], [data-glance-term]")).toBeNull();
    expect(article.innerHTML).not.toContain("example.org");
  });
});
