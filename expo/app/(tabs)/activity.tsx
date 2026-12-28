import { SymbolView } from "expo-symbols";
import { ScrollView, Text, View } from "react-native";

import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { useThemeColors } from "@/lib/theme";

export default function ActivityScreen() {
  const colors = useThemeColors();
  const pad = useTabInsets();
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, pad, { flexGrow: 1 }]}
    >
      <Text accessibilityRole="header" className="px-margin pt-inset text-[34px] font-bold leading-[41px] text-foreground">
        Activity
      </Text>
      <View className="flex-1 items-center justify-center gap-stack px-group py-pause">
        <SymbolView {...symbolProps("bell.fill")} size={40} tintColor={colors.mutedForeground} />
        <Text className="pt-stack text-center text-[22px] font-bold text-foreground">Nothing yet</Text>
        <Text className="text-center text-[17px] leading-[22px] text-muted-foreground">
          New followers and streams from people you follow will show up here.
        </Text>
      </View>
    </ScrollView>
  );
}
