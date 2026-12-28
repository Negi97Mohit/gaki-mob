import { describe, expect, test } from "bun:test";

import { emptyData, hasStream, initials, normalizeHandle, setupGaps } from "./channel";

describe("no made-up content", () => {
  test("a fresh install has no name, handle, bio or stream filled in", () => {
    expect(emptyData.profile).toEqual({ name: "", handle: "", bio: "" });
    expect(emptyData.setup.title).toBe("");
    expect(emptyData.setup.category).toBeNull();
    expect(hasStream(emptyData.setup)).toBe(false);
  });
});

describe("stream setup", () => {
  test("needs a title and a category before it can be saved", () => {
    expect(setupGaps({ title: "  ", category: null })).toEqual(["title", "category"]);
    expect(setupGaps({ title: "Late set", category: null })).toEqual(["category"]);
    expect(setupGaps({ title: "", category: "music" })).toEqual(["title"]);
    expect(setupGaps({ title: "Late set", category: "music" })).toEqual([]);
  });

  test("counts as a stream only once saved", () => {
    const setup = { title: "Late set", category: "music" as const, chat: true, savedAt: null };
    expect(hasStream(setup)).toBe(false);
    expect(hasStream({ ...setup, savedAt: 1 })).toBe(true);
  });
});

describe("profile", () => {
  test("handles are stored clean however they are typed", () => {
    expect(normalizeHandle(" @Mo Negi ")).toBe("monegi");
    expect(normalizeHandle("@@gaki_live.01!")).toBe("gaki_live.01");
    expect(normalizeHandle("a".repeat(40))).toHaveLength(24);
  });

  test("initials come from the name and are empty without one", () => {
    expect(initials("mohit negi")).toBe("MN");
    expect(initials("  Mohit ")).toBe("M");
    expect(initials("")).toBe("");
  });
});
