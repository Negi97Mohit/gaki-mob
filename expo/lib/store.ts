import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { type DestinationEntry, destinations as allDestinations } from "./destinations";
import { clearSecrets } from "./vault";
import { type AppData, cleanSources, emptyData, type Prefs, type Profile, type StreamSetup } from "./channel";

const KEY = "gaki.data.v1";

let data: AppData = emptyData;
const listeners = new Set<() => void>();

function set(next: AppData, persist = true) {
  data = next;
  listeners.forEach((listener) => listener());
  if (persist) AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
}

// Read once at launch; screens draw with the empty defaults until it answers.
let loaded = false;

AsyncStorage.getItem(KEY)
  .then((raw) => {
    if (!raw) return;
    const saved = JSON.parse(raw) as Partial<AppData>;
    const setup = { ...emptyData.setup, ...saved.setup };
    data = {
      profile: { ...emptyData.profile, ...saved.profile },
      setup: { ...setup, sources: cleanSources(setup.sources), layout: setup.layout === "split" ? "split" : "pip" },
      prefs: { ...emptyData.prefs, ...saved.prefs },
      destinations: { ...saved.destinations },
    };
  })
  .catch(() => {})
  .finally(() => {
    loaded = true;
    listeners.forEach((listener) => listener());
  });

const isLoaded = () => loaded;

/** False for the first moment after launch, until what was saved on this phone has been read. */
export function useLoaded(): boolean {
  return useSyncExternalStore(subscribe, isLoaded, isLoaded);
}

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

export function savePrefs(prefs: Partial<Prefs>) {
  set({ ...data, prefs: { ...data.prefs, ...prefs } });
}

export function saveDestination(id: string, entry: DestinationEntry) {
  set({ ...data, destinations: { ...data.destinations, [id]: entry } });
}

export function removeDestination(id: string) {
  const { [id]: _removed, ...rest } = data.destinations;
  set({ ...data, destinations: rest });
  void clearSecrets(id);
}

export function eraseEverything() {
  set(emptyData);
  allDestinations.forEach((d) => void clearSecrets(d.id));
}
