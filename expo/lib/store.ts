import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { type AppData, emptyData, type Prefs, type Profile, type StreamSetup } from "./channel";

const KEY = "gaki.data.v1";

let data: AppData = emptyData;
const listeners = new Set<() => void>();

function set(next: AppData, persist = true) {
  data = next;
  listeners.forEach((listener) => listener());
  if (persist) AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
}

// Read once at launch; screens draw with the empty defaults until it answers.
AsyncStorage.getItem(KEY)
  .then((raw) => {
    if (!raw) return;
    const saved = JSON.parse(raw) as Partial<AppData>;
    set(
      {
        profile: { ...emptyData.profile, ...saved.profile },
        setup: { ...emptyData.setup, ...saved.setup },
        prefs: { ...emptyData.prefs, ...saved.prefs },
      },
      false,
    );
  })
  .catch(() => {});

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const snapshot = () => data;

/** Everything the person has entered on this phone: their profile, their stream setup and their settings. */
export function useAppData(): AppData {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

export function saveProfile(profile: Profile) {
  set({ ...data, profile });
}

export function saveSetup(setup: Omit<StreamSetup, "savedAt">) {
  set({ ...data, setup: { ...setup, savedAt: Date.now() } });
}

/** Keeps a category picked while browsing, so the studio opens with it chosen. */
export function chooseCategory(category: StreamSetup["category"]) {
  set({ ...data, setup: { ...data.setup, category } });
}

export function savePrefs(prefs: Partial<Prefs>) {
  set({ ...data, prefs: { ...data.prefs, ...prefs } });
}

export function eraseEverything() {
  set(emptyData);
}
