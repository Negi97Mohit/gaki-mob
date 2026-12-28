import AsyncStorage from "@react-native-async-storage/async-storage";
import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

/** What must never sit in plain storage: a destination's stream key and server sign-in. */
export type Secrets = { key: string; username: string; password: string };

export const noSecrets: Secrets = { key: "", username: "", password: "" };

type SecureStore = typeof import("expo-secure-store");

// The phone keeps these in its keychain. Loaded only when the app on the phone has the module:
// importing it without one crashes at launch.
const secure: SecureStore | null =
  Platform.OS !== "web" && requireOptionalNativeModule("ExpoSecureStore")
    ? (require("expo-secure-store") as SecureStore)
    : null;

/** False on a phone whose installed app is older than this feature; nothing can be saved there. */
export const canKeepSecrets = Platform.OS === "web" || secure != null;

const name = (id: string) => `gaki.destination.${id}`;

export async function readSecrets(id: string): Promise<Secrets> {
  try {
    const raw = secure ? await secure.getItemAsync(name(id)) : await AsyncStorage.getItem(name(id));
    return raw ? { ...noSecrets, ...(JSON.parse(raw) as Partial<Secrets>) } : noSecrets;
  } catch {
    return noSecrets;
  }
}

/** Resolves false when the secrets could not be kept. */
export async function writeSecrets(id: string, secrets: Secrets): Promise<boolean> {
  if (!canKeepSecrets) return false;
  try {
    const raw = JSON.stringify(secrets);
    if (secure) await secure.setItemAsync(name(id), raw);
    else await AsyncStorage.setItem(name(id), raw);
    return true;
  } catch {
    return false;
  }
}

export async function clearSecrets(id: string): Promise<void> {
  try {
    if (secure) await secure.deleteItemAsync(name(id));
    else await AsyncStorage.removeItem(name(id));
  } catch {
    // Nothing was kept under this name.
  }
}
