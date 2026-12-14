import assert from "node:assert/strict";
import test from "node:test";
import * as importer from "./draft.ts";

const draft = {
  research: {
    trendName: "Decision models", trendDetails: "Routing examples",
    keywords: ["AI"], imageAlt: "A chip",
  },
  title: "AI routing",
  slug: "ai-routing",
  excerpt: "Compare two approaches.",
  body: "Read [one](https://one.example/) and [two](https://two.example/)",
  tags: ["AI", "Routing"],
  readingTime: 4,
  coverBrief: "A glass chip",
};
const json = JSON.stringify(draft, null, 2);

test("recovers escaped links and bold list items copied with HTML indentation", () => {
  const pasted = json
    .replace(draft.body, String.raw`- \*\*Read:\*\* [one]\(https\://www\.one.example/)\n\n1\. Start`)
    .replaceAll("\n", "\\\n&#x20; ");
  assert.deepEqual(importer.reviewDraft(pasted).draft, {
    ...draft, body: "- **Read:** [one](https://www.one.example/)\n\n1. Start",
  });
});

test("keeps longer cover prompts intact for manual review only", () => {
  for (const length of [1086, 2000]) {
    const expected = { ...draft, coverBrief: "x".repeat(length) };
    const pasted = JSON.stringify(expected);
    assert.deepEqual(importer.reviewDraft(pasted).draft, expected);
    assert.equal(importer.parseDraft(pasted), null);
  }
});

test("recovers rich-text indentation, duplicated links and the missing body terminator together", () => {
  const pasted = json.replace(/^ /gm, "&#x20; ")
    .replace("](https://one.example/)", "]\\([https://one.example/](https://one.example/))")
    .replace('](https://two.example/)",', "]\\([https://two.example/](https://two.example/)");
  assert.equal(importer.parseDraft(pasted), null);
  const result = importer.reviewDraft(pasted);
  assert.deepEqual(result.draft, draft);
  assert.match(result.warning, /body|incomplete/i);
});

test("leaves valid Markdown, code, escaped quotes, and literal entities untouched", () => {
  const original = { ...draft, body: '“Hello” &#x20; ,} \\(x\\) "tags": []\n' + '```json\n{"id": 1}\n```' };
  const text = JSON.stringify(original);
  assert.deepEqual(importer.parseDraft(text), original);
  assert.deepEqual(importer.reviewDraft(text).draft, original);
  assert.ok(!importer.reviewDraft(text).warning);
});

for (const [name, text] of [
  ["commentary around a fenced response", "Your article\n```json\n" + json + "\n```\nDone."],
  ["copied HTML quotes and spaces", json.replaceAll('"', "&quot;").replace(/^ /gm, "&nbsp;")],
  ["smart quotes", json.replace(/"([^"]*)"/g, "“$1”")],
  ["single-quoted keys and strings", json.replaceAll('"', "'")],
  ["trailing commas", json.replace('"Routing"\n', '"Routing",\n').replace(/\n}$/, ",\n}")],
  ["missing comma between fields", json.replace('"AI routing",', '"AI routing"')],
  ["double-encoded JSON", JSON.stringify(json)],
  ["common field formatting", JSON.stringify({ ...draft, slug: "AI Routing", tags: "AI, Routing", readingTime: "4 min" })],
]) {
  test("accepts " + name, () => {
    assert.deepEqual(importer.reviewDraft(text).draft, draft);
  });
}

test("preserves literal punctuation while fixing raw line breaks and tabs", () => {
  const body = "First &#x20; “quoted” ,]\n\n## Next\n\tUse a link.";
  const text = json.replace(draft.body, body);
  assert.deepEqual(importer.reviewDraft(text).draft, { ...draft, body });
});

test("keeps unescaped quotations and code in a multiline body", () => {
  const body = 'He said "try this" today.\n\nUse `const name = "AI";` here.';
  assert.deepEqual(importer.reviewDraft(json.replace(draft.body, body)).draft, { ...draft, body });
});

test("preserves blank lines and handles the body character limit", () => {
  const body = "A" + "\n".repeat(39998) + "B";
  assert.equal(importer.reviewDraft(json.replace(draft.body, body)).draft?.body, body);
  assert.match(importer.reviewDraft(json.replace(draft.body, body + "!")).error, /body/);
});

test("keeps escaped characters and code intact when repairing other fields", () => {
  const expected = { ...draft, body: 'JSON example\n{"tags": ["AI"]}\nPath C:\\tmp and \\(x\\).' };
  const pasted = JSON.stringify(expected).replace(/}$/, ",}");
  assert.deepEqual(importer.reviewDraft(pasted).draft, expected);
});

const steps = {
  ...draft,
  body: '## Steps\n\n1. Save "raw" input.\n2. Read `C:\\tmp` and keep the literal `\\n`.',
};
const article = JSON.stringify(steps, null, 2);
for (const [name, input] of [
  ["escaped response without its outer quotes", JSON.stringify(article).slice(1, -1)],
  ["escaped response split across real lines", JSON.stringify(article).slice(1, -1).replaceAll("\\n  ", "\n  ")],
  ["literal line breaks between fields", article.replaceAll("\n", "\\n\\t")],
  ["Markdown line continuations", article.replaceAll("\n", "\\\r\n")],
  ["invisible copy marks", article.replaceAll("{", "{\u200e\u2060").replaceAll('":', '":\u200f')],
  ["unquoted property names", article.replace(/"(\w+)":/g, "$1:")],
]) {
  test("preserves numbered Markdown when importing " + name, () => {
    const result = importer.reviewDraft(input);
    assert.deepEqual(result.draft, steps);
    assert.ok(result.warning);
    assert.equal(importer.parseDraft(input), null);
  });
}

test("rejects invalid opening text with guidance about the first key", () => {
  const result = importer.reviewDraft("{!bad opening," + json.slice(1));
  assert.ok(!result.draft);
  assert.match(result.error, /first (key|field)|property name/i);
});

test("reports all invalid fields without truncating or applying a partial draft", () => {
  const result = importer.reviewDraft(JSON.stringify({
    ...draft, excerpt: "", slug: "a/b", tags: ["AI", "AI"], readingTime: 121, coverBrief: "x".repeat(2001),
  }));
  assert.ok(!result.draft);
  for (const field of ["excerpt", "slug", "tags", "readingTime", "coverBrief"]) {
    assert.ok(result.error.includes(field), field);
  }
});

for (const [name, text, error] of [
  ["empty paste", " ", /paste/i],
  ["oversized paste", json.padEnd(60001), /60,000/],
  ["unfinished response", json.slice(0, -4), /incomplete|closing/i],
  ["two drafts", json + "\n" + json, /one|single/i],
  ["array", "[" + json + "]", /object/i],
  ["broken JSON", json.replace('"title":', '"title"::'), /line|column|position/i],
  ["missing body", JSON.stringify({ ...draft, body: undefined }), /body/],
  ["seven tags", JSON.stringify({ ...draft, tags: "A,B,C,D,E,F,G" }), /tags/],
]) {
  test("rejects " + name, () => {
    const result = importer.reviewDraft(text);
    assert.ok(!result.draft);
    assert.match(result.error, error);
  });
}
