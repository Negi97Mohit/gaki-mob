import Constants from "expo-constants";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Toggle } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { eraseEverything, savePrefs, useAppData } from "@/lib/store";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { prefs } = useAppData();
  const [asking, setAsking] = useState(false);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingBottom: insets.bottom + 32 }]}
    >
      <Text accessibilityRole="header" className="px-margin pb-item pt-inset text-[22px] font-bold text-foreground">
        Camera
      </Text>
      <View className="mx-margin rounded-card bg-card px-inset py-item">
        <Toggle
          label="Mirror front camera"
          detail="Show yourself as in a mirror"
          value={prefs.mirror}
          onChange={(mirror) => savePrefs({ mirror })}
        />
      </View>

      <Text accessibilityRole="header" className="px-margin pb-item pt-group text-[22px] font-bold text-foreground">
        On this phone
      </Text>
      <Text className="px-margin pb-item text-[17px] leading-[22px] text-muted-foreground">
        Your profile and stream setup are kept on this phone only.
      </Text>
      {asking ? (
        <View className="mx-margin gap-item rounded-card bg-card p-inset">
          <Text className="text-[17px] leading-[22px] text-foreground">
            Erase your profile and stream setup? This can't be undone.
          </Text>
          <View className="flex-row gap-item">
            <Button variant="tinted" className="flex-1" onPress={() => setAsking(false)}>
              Cancel
            </Button>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                eraseEverything();
                setAsking(false);
                toast.show({ message: "Everything on this phone was erased" });
              }}
              className="min-h-[44px] flex-1 items-center justify-center rounded-control bg-destructive px-4 py-3 active:bg-destructive/90"
            >
              <Text className="text-base font-semibold text-destructive-foreground">Erase</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={() => setAsking(true)}
          className="mx-margin min-h-[52px] justify-center rounded-card bg-card px-inset active:bg-secondary"
        >
          <Text className="text-[17px] text-destructive">Erase everything</Text>
        </Pressable>
      )}

      <Text className="px-margin pt-group text-[15px] text-muted-foreground">
        GAKI {Constants.expoConfig?.version ?? ""}
      </Text>
    </ScrollView>
  );
}
