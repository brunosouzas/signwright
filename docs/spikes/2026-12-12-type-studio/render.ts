// Exploration (DIV-2): writes every image spec of the content repository as a bare SVG (no embedded font), as JSON.
// Usage: npx tsx render.ts <content/writing folder> <out.json>
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { coverTree, validateCoverSpec, type CoverSpec } from "../../../src/pieces/cover.ts";
import { toSvg } from "../../../src/pieces/render.ts";
const [, , root, out] = process.argv;
const files = readdirSync(root).flatMap((a) => {
  const d = join(root, a, "design");
  return existsSync(d) ? readdirSync(d).filter((f) => f.endsWith(".json") && !f.endsWith(".video.json")).map((f) => join(d, f)) : [];
});
const images: { name: string; format: string; svg: string }[] = [];
const refused: string[] = [];
for (const f of [...files, ...["dead-letter-path", "invalid-message-channel", "orders-api-delivery", "publish-subscribe", "og-headline"].map((n) => `test/fixtures/covers/${n}.json`)]) {
  if (!existsSync(f)) { refused.push(`${f}: missing`); continue; }
  const spec = JSON.parse(readFileSync(f, "utf8")) as CoverSpec & { text?: Record<string, unknown> };
  const langs = spec.text && typeof spec.text === "object" ? Object.keys(spec.text) : [undefined];
  for (const lang of langs) {
    for (const layout of spec.format === "flow" ? (["wide", "standing"] as const) : [undefined]) {
      try {
        const problems = validateCoverSpec(spec as never, (lang ? { lang } : {}) as never);
        if (problems.length) { refused.push(`${f}: ${JSON.stringify(problems[0])}`); continue; }
        images.push({ name: f.split("/").at(-1)!.replace(".json", "") + (lang ? `-${lang}` : "") + (layout ? `-${layout}` : ""), format: spec.format ?? "cover", svg: toSvg(coverTree(spec, { ...(lang ? { lang } : {}), ...(layout ? { layout } : {}) } as never)) });
      } catch (e) { refused.push(`${f}: ${(e as Error).message}`); }
    }
  }
}
writeFileSync(out, JSON.stringify(images));
console.log(images.length, "images;", refused.length, "refused"); for (const r of refused.slice(0, 8)) console.log(r.slice(0, 260));
