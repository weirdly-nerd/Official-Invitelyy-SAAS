import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { BUILTIN_TEMPLATES, DEFAULT_CATEGORIES } from "@/lib/invite/catalog";
import { templateConfigSchema } from "@/lib/invite/schema";
import { INTERACTIVE_IDS } from "@/lib/invite/types";

const PUBLIC = join(import.meta.dirname, "../public");
const FOLDER = join(PUBLIC, "interactive/templates");
const channel = (value: number): number => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
const brightness = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((at) => channel(parseInt(hex.slice(at, at + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string): number => {
  const [light, dark] = [brightness(a), brightness(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

const interactive = BUILTIN_TEMPLATES.filter((template) => template.interactive);

test("every design folder has one catalogue entry with the same id", () => {
  assert.deepEqual([...INTERACTIVE_IDS].sort(), readdirSync(FOLDER).sort());
  assert.deepEqual(interactive.map((template) => template.id).sort(), [...INTERACTIVE_IDS].sort());
  assert.ok(interactive.every((template) => template.id === template.interactive));
});

test("template ids stay unique", () => {
  assert.equal(new Set(BUILTIN_TEMPLATES.map((template) => template.id)).size, BUILTIN_TEMPLATES.length);
});

test("every entry passes the same check as an admin's template and keeps its link to the design", () => {
  for (const template of interactive) {
    const parsed = templateConfigSchema.safeParse(template);
    assert.ok(parsed.success, `${template.id}: ${JSON.stringify(parsed.error?.issues)}`);
    assert.equal(parsed.data.interactive, template.interactive);
  }
});

test("a design id that does not exist is refused", () => {
  assert.equal(templateConfigSchema.safeParse({ ...interactive[0], interactive: "../../admin" }).success, false);
});

test("every entry has a cover and categories that exist", () => {
  const slugs = DEFAULT_CATEGORIES.map((category) => category.slug);
  for (const template of interactive) {
    assert.ok(template.previewImage && existsSync(join(PUBLIC, template.previewImage)), `${template.id} has no cover`);
    assert.ok(template.categories.includes("interactive"));
    assert.ok(template.categories.every((slug) => slugs.includes(slug)), `${template.id} uses an unknown category`);
  }
});

test("every design page loads only files that exist on this site", () => {
  for (const id of INTERACTIVE_IDS) {
    const page = readFileSync(join(FOLDER, id, "index.html"), "utf8");
    const files = [...page.matchAll(/(?:src|href)="([^"#]+)"/g)].map((match) => match[1]);
    assert.ok(files.length > 0);
    for (const file of files) {
      assert.ok(!/^(https?:)?\/\//.test(file), `${id} loads ${file}`);
      assert.ok(existsSync(join(FOLDER, id, file)), `${id} needs ${file}`);
    }
    assert.match(page, /<meta name="robots" content="noindex/);
  }
});

test("every stylesheet asks only for files that exist", () => {
  const root = join(PUBLIC, "interactive");
  const sheets = readdirSync(root, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".css"));
  const wanted = sheets.flatMap((sheet) =>
    [...readFileSync(join(root, sheet), "utf8").matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)]
      .map((match) => match[1])
      // "%23" is a "#" inside a picture written into the stylesheet itself.
      .filter((url) => !/^(data:|#|%23)/.test(url))
      .map((url) => ({ sheet, url })),
  );
  assert.ok(wanted.length > INTERACTIVE_IDS.length);
  for (const { sheet, url } of wanted) assert.ok(existsSync(join(root, sheet, "..", url)), `${sheet} needs ${url}`);
});

test("text stays readable where the app itself uses a design's colours, such as link previews", () => {
  for (const { id, colors } of interactive) {
    assert.ok(contrast(colors.ink, colors.background) >= 4.5, `${id}: ink on background`);
    assert.ok(contrast(colors.muted, colors.background) >= 4.5, `${id}: muted on background`);
    assert.ok(contrast(colors.accent, colors.background) >= 3, `${id}: accent on background`);
  }
});
