import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, SectionList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { type Destination, destinationGaps, type DestinationEntry, destinations, groups } from "@/lib/destinations";
import { readable } from "@/lib/layout";
import { useAppData } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

const sections = groups.map((group) => ({
  title: group.name,
  data: destinations.filter((d) => d.group === group.id),
}));

/** One word on where a destination stands; nothing for one the person hasn't touched. */
function standing(destination: Destination, entry: DestinationEntry | undefined): { text: string; on: boolean } | null {
  if (!entry) return null;
  const gaps = destinationGaps(destination, entry);
  if (entry.on && gaps.length === 0) return { text: "On", on: true };
  if (gaps.includes("server")) return { text: "Needs server address", on: false };
  if (gaps.includes("key")) return { text: "Needs stream key", on: false };
  return { text: "Off", on: false };
}

export default function DestinationsScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const { destinations: entries } = useAppData();

  return (
    <SectionList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingBottom: insets.bottom + 32 }]}
      sections={sections}
      keyExtractor={(item) => item.id}
      stickySectionHeadersEnabled={false}
      renderSectionHeader={({ section }) => (
        <Text accessibilityRole="header" className="px-margin pb-item pt-group text-[22px] font-bold text-foreground">
          {section.title}
        </Text>
      )}
      renderItem={({ item, index, section }) => {
        const state = standing(item, entries[item.id]);
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={state ? `${item.name}, ${state.text}` : item.name}
            onPress={() => router.push({ pathname: "/destinations/[id]", params: { id: item.id } })}
            className={cn(
              "mx-margin bg-card px-inset active:bg-secondary",
              index === 0 && "rounded-t-card",
              index === section.data.length - 1 && "rounded-b-card",
            )}
          >
            {index > 0 ? <View className="h-hairline bg-border" /> : null}
            <View className="min-h-[52px] flex-row items-center gap-item py-item">
              <Text className="flex-1 text-[17px] text-foreground">{item.name}</Text>
              {state ? (
                <Text className={cn("text-[15px]", state.on ? "font-semibold text-primary" : "text-muted-foreground")}>
                  {state.text}
                </Text>
              ) : null}
              <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={colors.mutedForeground} />
            </View>
          </Pressable>
        );
      }}
    />
  );
}
