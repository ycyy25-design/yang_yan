// Postinstall patch for @cloudflare/vite-plugin.
// Fixes a race condition where `new Miniflare(options)` is NOT awaited, so
// miniflare's internal runtime server (bound to 127.0.0.1:localEntryPort)
// hasn't fully listen()-ed by the time vite dev starts accepting HTTP
// requests. First request dispatches through miniflare.dispatchFetch, which
// undici-fetches the unready local runtime endpoint → "fetch failed" → 500.
//
// Reproduction context: first `npm run dev` on a fresh machine where the
// runtime init takes >30ms (slow filesystem, fresh .wrangler registry, etc.).
//
// Fix: after constructing the Miniflare instance, await its `ready` getter
// before returning — same pattern as the existing `await setOptions` branch.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const target = path.resolve(
  __dirname,
  "..",
  "node_modules/@cloudflare/vite-plugin/dist/index.mjs",
);

if (!fs.existsSync(target)) {
  console.log("[patch-vite-plugin] target not found, skipping.");
  process.exit(0);
}

const src = fs.readFileSync(target, "utf8");

// Already patched?
if (
  src.includes(
    "this.#sharedContext.miniflare = new Miniflare(options);\n\t\t\tawait this.#sharedContext.miniflare.ready;",
  )
) {
  console.log("[patch-vite-plugin] already applied, skipping.");
  process.exit(0);
}

const needle =
  "this.#sharedContext.miniflare = new Miniflare(options);\n\t\t} else {";
const replacement =
  "this.#sharedContext.miniflare = new Miniflare(options);\n\t\t\tawait this.#sharedContext.miniflare.ready;\n\t\t} else {";

if (!src.includes(needle)) {
  console.error(
    "[patch-vite-plugin] target snippet not found — the dependency may have changed. Please review manually.",
  );
  process.exit(1);
}

fs.writeFileSync(target, src.replace(needle, replacement));
console.log("[patch-vite-plugin] applied successfully.");
