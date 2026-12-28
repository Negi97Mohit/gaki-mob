import { router, Stack, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Text, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { findCategory } from "@/lib/channel";
import { chooseCategory } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export default function CategoryScreen() {
  const colors = useThemeColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const category = findCategory(id);

  if (!category) {
    return (
      <View className="flex-1 items-center justify-center gap-stack bg-background px-group">
        <Stack.Screen options={{ title: "Category" }} />
        <Text className="text-center text-[22px] font-bold text-foreground">This category doesn't exist</Text>
        <Button variant="tinted" className="mt-item px-6" onPress={() => router.replace("/explore")}>
          See all categories
        </Button>
      </View>
    );
  }

  return (
    <View className="flex-1 items-center justify-center gap-stack bg-background px-group">
      <Stack.Screen options={{ title: category.name }} />
      <SymbolView {...symbolProps(category.sf, { android: category.md })} size={44} tintColor={colors.primary} />
      <Text className="pt-stack text-center text-[22px] font-bold text-foreground">
        No one is live in {category.name} right now
      </Text>
      <Text className="text-center text-[17px] leading-[22px] text-muted-foreground">
        Streams in this category appear here while they're on air.
      </Text>
      <Button
        className="mt-item px-6"
        onPress={() => {
          chooseCategory(category.id);
          router.push("/studio");
        }}
      >
        {`Set up a ${category.name} stream`}
      </Button>
    </View>
  );
}
