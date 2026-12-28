import type { TabAction } from "@/components/tab-action-shared";

import { palette } from "./theme";

/** The selected tab's colour, and a deep tint of it for Android's selected pill. */
export const accent = palette.dark.primary;
export const accentTint = "#12403c";

/** The app's places, defined once: the phone layout and Quick view both map over this list. */
export const tabs = [
  { name: "index", title: "Live", sf: { default: "dot.radiowaves.left.and.right", selected: "dot.radiowaves.left.and.right" }, md: "sensors", web: "sensors" },
  { name: "explore", title: "Explore", sf: { default: "safari", selected: "safari.fill" }, md: "explore", web: "explore" },
  { name: "activity", title: "Activity", sf: { default: "bell", selected: "bell.fill" }, md: "notifications", web: "notifications" },
  { name: "profile", title: "Profile", sf: { default: "person", selected: "person.fill" }, md: "person", web: "person" },
] as const;

export const tabAction: TabAction = { title: "Studio", sf: "video.fill", md: "videocam", web: "videocam", href: "/studio" };
