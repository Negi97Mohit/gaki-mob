import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, View } from "react-native";

import { Input } from "@/components/ui/Input";
import { categories } from "@/lib/channel";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { useThemeColors } from "@/lib/theme";

export default function ExploreScreen() {
  const colors = useThemeColors();
  const pad = useTabInsets();
  const [query, setQuery] = useState("");
  const wanted = query.trim().toLowerCase();
  const found = wanted ? categories.filter((c) => c.name.toLowerCase().includes(wanted)) : categories;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <FlatList
        data={found}
        keyExtractor={(item) => item.id}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[readable, pad]}
        ListHeaderComponent={
          <View className="gap-inset px-margin pb-item pt-inset">
            <Text accessibilityRole="header" className="text-[34px] font-bold leading-[41px] text-foreground">
              Explore
            </Text>
            <Input
              value={query}
              onChangeText={setQuery}
              placeholder="Search categories"
              accessibilityLabel="Search categories"
              autoCorrect={false}
              returnKeyType="search"
              clearButtonMode="while-editing"
            />
          </View>
        }
        ItemSeparatorComponent={Separator}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.name}
            onPress={() => router.push(`/category/${item.id}`)}
            className="min-h-[64px] flex-row items-center gap-item px-margin active:bg-card"
          >
            <View className="h-[44px] w-[44px] items-center justify-center rounded-control bg-card">
              <SymbolView {...symbolProps(item.sf, { android: item.md })} size={22} tintColor={colors.primary} />
            </View>
            <Text className="flex-1 text-[17px] text-foreground">{item.name}</Text>
            <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={colors.mutedForeground} />
          </Pressable>
        )}
        ListEmptyComponent={
          <View className="items-center gap-stack px-margin pt-pause">
            <Text className="text-center text-[17px] font-semibold text-foreground">No category matches “{query.trim()}”</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setQuery("")}
              className="min-h-[44px] min-w-[44px] items-center justify-center px-inset active:opacity-60"
            >
              <Text className="text-[17px] text-primary">Show all categories</Text>
            </Pressable>
          </View>
        }
      />
    </KeyboardAvoidingView>
  );
}

function Separator() {
  // From the text edge to the trailing edge: margin 20 + icon 44 + gap 12.
  return <View className="ml-[76px] mr-margin h-hairline bg-border" />;
}
