/** Uses the parts as npm would give them (see packed.mjs). */
import path from "node:path";
import { fileURLToPath } from "node:url";

import { smokePacked } from "./packed.mjs";

smokePacked({
  packageDir: path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."),
  documents: ["README.md"],
  check: `
const ui = await import("@splatlabsgames/ui");
assert.deepEqual(ui.SPLAT_LOOKS, ["standard", "calm", "contrast"]);
assert.equal(ui.motionIsReduced(), false);
`,
});
