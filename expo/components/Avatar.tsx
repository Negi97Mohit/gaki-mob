import { SymbolView } from "expo-symbols";
import { Text, View } from "react-native";

import { initials } from "@/lib/channel";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** The person as they entered themselves: their initials, or a plain figure until they add a name. */
export function Avatar({ name, size = 48 }: { name: string; size?: number }) {
  const colors = useThemeColors();
  const letters = initials(name);
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="items-center justify-center border-hairline border-foreground/10 bg-secondary"
      style={{ width: size, height: size, borderRadius: size / 2 }}
    >
      {letters ? (
        <Text style={{ fontSize: size * 0.38, lineHeight: size * 0.5, fontWeight: "700", color: colors.primary }}>
          {letters}
        </Text>
      ) : (
        <SymbolView {...symbolProps("person.fill")} size={size * 0.46} tintColor={colors.mutedForeground} />
      )}
    </View>
  );
}
