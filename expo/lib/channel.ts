// What a GAKI channel is made of. No react-native imports here, so `bun test` can run it.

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
export type StreamSetup = { title: string; category: CategoryId | null; chat: boolean; savedAt: number | null };
export type Prefs = { mirror: boolean };
export type AppData = { profile: Profile; setup: StreamSetup; prefs: Prefs };

/** A fresh install: nothing is filled in for the person. */
export const emptyData: AppData = {
  profile: { name: "", handle: "", bio: "" },
  setup: { title: "", category: null, chat: true, savedAt: null },
  prefs: { mirror: true },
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
