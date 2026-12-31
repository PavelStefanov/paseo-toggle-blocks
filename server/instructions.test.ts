import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TOGGLE_INSTRUCTIONS } from "./instructions";

describe("docs/agent-instructions.md", () => {
  it("matches the instructions the plugin sends to agents", () => {
    const doc = readFileSync(new URL("../docs/agent-instructions.md", import.meta.url), "utf8");
    expect(doc.trimEnd()).toBe(TOGGLE_INSTRUCTIONS);
  });
});
