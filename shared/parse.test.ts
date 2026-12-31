import { describe, expect, it } from "vitest";
import { DEFAULT_TITLE, parseToggle } from "./parse";

describe("parseToggle", () => {
  it("splits the title from the body", () => {
    expect(parseToggle("Build log\nline 1\nline 2", "toggle")).toEqual({
      title: "Build log",
      body: "line 1\nline 2",
      defaultOpen: false,
    });
  });

  it("returns an empty body for a title-only block", () => {
    expect(parseToggle("Only a title", "toggle").body).toBe("");
  });

  it("falls back to the default title for an empty block", () => {
    expect(parseToggle("", "toggle")).toEqual({ title: DEFAULT_TITLE, body: "", defaultOpen: false });
    expect(parseToggle("  \n\t\n", "toggle").title).toBe(DEFAULT_TITLE);
  });

  it("strips Markdown heading marks from the title", () => {
    expect(parseToggle("## Heading title\nbody", "toggle").title).toBe("Heading title");
    expect(parseToggle("###", "toggle").title).toBe(DEFAULT_TITLE);
  });

  it("skips blank lines before the title and around the body", () => {
    expect(parseToggle("\n\n  Title  \n\n\nbody\n\n", "toggle")).toMatchObject({
      title: "Title",
      body: "body",
    });
  });

  it("keeps a nested code fence and indentation in the body untouched", () => {
    const body = "Run:\n\n```bash\n  npm run build\n```";
    expect(parseToggle(`Steps\n${body}`, "toggle").body).toBe(body);
  });

  it("opens toggle-open blocks by default", () => {
    expect(parseToggle("T", "toggle").defaultOpen).toBe(false);
    expect(parseToggle("T", "toggle-open").defaultOpen).toBe(true);
    expect(parseToggle("T", "TOGGLE-OPEN").defaultOpen).toBe(true);
  });

  it("normalizes Windows line endings", () => {
    expect(parseToggle("Title\r\nline 1\r\nline 2", "toggle")).toMatchObject({
      title: "Title",
      body: "line 1\nline 2",
    });
  });

  it("uses a partial first line as the title while streaming", () => {
    expect(parseToggle("Partial ti", "toggle")).toMatchObject({ title: "Partial ti", body: "" });
  });
});
