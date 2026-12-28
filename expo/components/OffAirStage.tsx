import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Platform, StyleSheet, Text, View } from "react-native";

import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

// What a machine prints: the lamp's own lettering.
const lampFace = Platform.select({ ios: "Menlo", default: "monospace" });

type Props = { title: string; detail: string; aspectRatio?: number; className?: string };

/** The empty studio with its tally lamp unlit: what a stage shows while nothing is on air. */
export function OffAirStage({ title, detail, aspectRatio = 4 / 3, className }: Props) {
  const colors = useThemeColors();
  return (
    <View
      className={cn("overflow-hidden rounded-hero border-hairline border-foreground/10 bg-card", className)}
      style={{ aspectRatio }}
    >
      <Image
        source={require("../assets/studio-off-air.jpg")}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        contentPosition="right"
        transition={200}
        accessibilityElementsHidden
      />
      <LinearGradient
        colors={[`${colors.background}00`, `${colors.background}f2`]}
        locations={[0.25, 0.92]}
        style={StyleSheet.absoluteFill}
      />
      <View className="flex-1 justify-between p-inset">
        <View className="flex-row items-center gap-stack">
          <View className="border-muted-foreground" style={{ width: 10, height: 10, borderRadius: 5, borderWidth: 1.5 }} />
          <Text style={{ fontFamily: lampFace, letterSpacing: 2 }} className="text-[13px] text-muted-foreground">
            OFF AIR
          </Text>
        </View>
        <View className="gap-inline">
          <Text className="text-[22px] font-bold leading-[28px] text-foreground">{title}</Text>
          <Text className="text-[15px] leading-[20px] text-muted-foreground">{detail}</Text>
        </View>
      </View>
    </View>
  );
}
