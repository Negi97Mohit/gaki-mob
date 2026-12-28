import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

/** Padding for a tab screen's scroll content: iOS insets it natively, Android and Quick view do not. */
export function useTabInsets() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return {
    paddingTop: Platform.OS === "ios" ? 0 : insets.top,
    // Android's floating Studio button sits over the end of the Live screen.
    paddingBottom: Platform.OS === "web" ? clearance : Platform.OS === "android" ? 88 : 0,
  };
}
