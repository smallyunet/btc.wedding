import { cp, mkdir, rm, readFile } from "node:fs/promises";
import { Script } from "node:vm";
import assert from "node:assert/strict";

const html = await readFile("index.html", "utf8");
const script = html.match(/<script>([\s\S]+?)<\/script>/)[1];
new Script(script, { filename: "gallery.js" });
assert(!html.includes("__PRICES__") && !html.includes("__ART__"));
assert.equal((await readFile("CNAME", "utf8")).trim(), "btc.wedding");

await rm("dist/client", { recursive: true, force: true });
await mkdir("dist/client", { recursive: true });
await mkdir("dist/server", { recursive: true });
for (const file of ["index.html", "CNAME", "rings.png", "solstice.png"]) {
  await cp(file, "dist/client/" + file);
}
await cp("worker/index.js", "dist/server/index.js");
