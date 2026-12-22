import { cp, mkdir, rm, readFile, readdir } from "node:fs/promises";
import { Script } from "node:vm";
import assert from "node:assert/strict";
const html = await readFile("index.html", "utf8");
const files = Array.from(
  html.matchAll(/<script src="(exhibit\/[\w-]+\.js)"/g),
  (m) => m[1],
);
assert.equal(files.length, 4);
const code = (await Promise.all(files.map((f) => readFile(f, "utf8")))).join(
  "\n",
);
new Script(code);
const ids = Array.from(html.matchAll(/ id="([^"]+)"/g), (m) => m[1]);
assert.equal(new Set(ids).size, ids.length);
for (let [, id] of code.matchAll(/\$\(["']([\w-]+)["']\)/g))
  assert.ok(ids.includes(id), id);
assert.equal((await readFile("CNAME", "utf8")).trim(), "btc.wedding");
await rm("dist/client", { recursive: true, force: true });
await mkdir("dist/client", { recursive: true });
await mkdir("dist/server", { recursive: true });
for (const f of ["index.html", "exhibit", "rings.png", "CNAME", "aureum.png"])
  await cp(f, "dist/client/" + f, { recursive: true });
await cp("worker/index.js", "dist/server/index.js");
