// What a GAKI channel is made of. No react-native imports here, so `bun test` can run it.

import type { DestinationEntries } from "./destinations";

export const categories = [
  { id: "gaming", name: "Gaming", sf: "gamecontroller.fill", md: "sports_esports" },
  { id: "music", name: "Music", sf: "music.note", md: "music_note" },
  { id: "talk", name: "Talk", sf: "bubble.fill", md: "chat_bubble" },
  { id: "art", name: "Art", sf: "paintpalette.fill", md: "palette" },
  { id: "sports", name: "Sports", sf: "soccerball", md: "sports_soccer" },
  { id: "food", name: "Food", sf: "fork.knife", md: "restaurant" },
  { id: "fitness", name: "Fitness", sf: "dumbbell.fill", md: "fitness_center" },
  { id: "travel", name: "Travel", sf: "airplane", md: "flight" },
] as const;

export type Category = (typeof categories)[number];
export type CategoryId = Category["id"];

export function findCategory(id: string | null | undefined): Category | undefined {
  return categories.find((c) => c.id === id);
}

export type Profile = { name: string; handle: string; bio: string };
/** What a stream can show: the phone's camera, the phone's own screen, or a computer's screen. */
export const sources = [
  { id: "camera", name: "Camera", sf: "video.fill", md: "videocam" },
  { id: "phone", name: "Phone screen", sf: "iphone", md: "smartphone" },
  { id: "desktop", name: "Desktop screen", sf: "desktopcomputer", md: "desktop_windows" },
] as const;

export type Source = (typeof sources)[number];
export type SourceId = Source["id"];
/** How two sources share the picture. One source always fills it. */
export type Layout = "pip" | "split";

export const MAX_SOURCES = 2;

export function findSource(id: SourceId): Source {
  return sources.find((s) => s.id === id) ?? sources[0];
}

export type StreamSetup = {
  title: string;
  category: CategoryId | null;
  chat: boolean;
  /** One or two sources; the first is the main picture. */
  sources: SourceId[];
  layout: Layout;
  savedAt: number | null;
};
export type Prefs = { mirror: boolean };
export type AppData = { profile: Profile; setup: StreamSetup; prefs: Prefs; destinations: DestinationEntries };

/** A fresh install: nothing is filled in for the person. */
export const emptyData: AppData = {
  profile: { name: "", handle: "", bio: "" },
  setup: { title: "", category: null, chat: true, sources: ["camera"], layout: "pip", savedAt: null },
  prefs: { mirror: true },
  destinations: {},
};

export const HANDLE_MAX = 24;
export const TITLE_MAX = 80;
export const BIO_MAX = 160;

/** Takes a handle the way people type it ("@Mo Negi ") and stores it clean ("monegi"). */
export function normalizeHandle(input: string): string {
  return input
    .trim()
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9_.]/g, "")
    .slice(0, HANDLE_MAX);
}

/** Up to two initials for an avatar; empty when there is no name yet. */
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => Array.from(word)[0]?.toUpperCase() ?? "")
    .join("");
}

export type SetupGap = "title" | "category";

/** What a stream setup still needs before it can be saved: a title and a category. */
export function setupGaps(setup: Pick<StreamSetup, "title" | "category">): SetupGap[] {
  const gaps: SetupGap[] = [];
  if (setup.title.trim().length === 0) gaps.push("title");
  if (!findCategory(setup.category)) gaps.push("category");
  return gaps;
}

/** True once the person has saved a complete stream setup. */
export function hasStream(setup: StreamSetup): boolean {
  return setup.savedAt != null && setupGaps(setup).length === 0;
}

/** Keeps only known sources, each once, at most two; falls back to the camera when none is left. */
export function cleanSources(list: unknown): SourceId[] {
  const known = Array.isArray(list) ? list.filter((id): id is SourceId => sources.some((s) => s.id === id)) : [];
  const unique = known.filter((id, i) => known.indexOf(id) === i).slice(0, MAX_SOURCES);
  return unique.length > 0 ? unique : ["camera"];
}

export type SourceChange = { sources: SourceId[]; refused?: "last" | "full" };

/** Turns a source on or off. A stream keeps at least one source and combines at most two. */
export function toggleSource(current: SourceId[], id: SourceId): SourceChange {
  if (current.includes(id)) {
    if (current.length === 1) return { sources: current, refused: "last" };
    return { sources: current.filter((s) => s !== id) };
  }
  if (current.length >= MAX_SOURCES) return { sources: current, refused: "full" };
  return { sources: [...current, id] };
}

/** Makes the second source the main picture. */
export function swapSources(current: SourceId[]): SourceId[] {
  return current.length === 2 ? [current[1], current[0]] : current;
}

/** The picture in words: "Camera", "Camera with phone screen, picture in picture". */
export function describePicture(list: SourceId[], layout: Layout): string {
  const [main, second] = list.map((id) => findSource(id).name);
  if (!main) return "";
  if (!second) return main;
  const other = second.toLowerCase();
  return layout === "pip" ? `${main} with ${other}, picture in picture` : `${main} and ${other}, side by side`;
}
