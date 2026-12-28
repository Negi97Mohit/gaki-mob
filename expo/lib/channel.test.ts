import { describe, expect, test } from "bun:test";

import {
  cleanSources,
  describePicture,
  emptyData,
  hasStream,
  initials,
  normalizeHandle,
  setupGaps,
  swapSources,
  toggleSource,
} from "./channel";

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
    const setup = { ...emptyData.setup, title: "Late set", category: "music" as const };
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

describe("stream sources", () => {
  test("the camera, the phone screen and the desktop screen can each be the picture on their own", () => {
    expect(toggleSource(["camera"], "phone").sources).toEqual(["camera", "phone"]);
    expect(toggleSource(["camera", "phone"], "camera").sources).toEqual(["phone"]);
    expect(toggleSource(["phone"], "desktop").sources).toEqual(["phone", "desktop"]);
    expect(toggleSource(["phone", "desktop"], "phone").sources).toEqual(["desktop"]);
  });

  test("a stream keeps at least one source and combines at most two", () => {
    expect(toggleSource(["camera"], "camera")).toEqual({ sources: ["camera"], refused: "last" });
    expect(toggleSource(["camera", "phone"], "desktop")).toEqual({ sources: ["camera", "phone"], refused: "full" });
  });

  test("swapping makes the second source the main picture", () => {
    expect(swapSources(["camera", "desktop"])).toEqual(["desktop", "camera"]);
    expect(swapSources(["camera"])).toEqual(["camera"]);
  });

  test("the picture is described by its sources and format", () => {
    expect(describePicture(["phone"], "pip")).toBe("Phone screen");
    expect(describePicture(["desktop", "camera"], "pip")).toBe("Desktop screen with camera, picture in picture");
    expect(describePicture(["camera", "phone"], "split")).toBe("Camera and phone screen, side by side");
  });

  test("saved sources are cleaned to known ones", () => {
    expect(cleanSources(["phone", "phone", "nope", "desktop", "camera"])).toEqual(["phone", "desktop"]);
    expect(cleanSources(undefined)).toEqual(["camera"]);
  });
});
