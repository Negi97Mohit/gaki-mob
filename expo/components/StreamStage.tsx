import { SymbolView } from "expo-symbols";
import { StyleSheet, Text, View } from "react-native";

import { describePicture, findSource, type Layout, type SourceId } from "@/lib/channel";
import { symbolProps } from "@/lib/symbols";
import { innerRadius, radius, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { CameraStage } from "./CameraStage";

// The inset's distance from the stage's edge; its corner stays concentric with the stage's.
const INSET_GAP = 12;

type Props = { sources: SourceId[]; layout: Layout; mirror: boolean };

/** The picture as the stream would show it: one source filling it, or two as picture in picture or side by side. */
export function StreamStage({ sources, layout, mirror }: Props) {
  const [main, second] = sources;
  return (
    <View
      accessibilityLabel={`Picture: ${describePicture(sources, layout)}`}
      className="overflow-hidden rounded-hero border-hairline border-foreground/10 bg-card"
      style={{ aspectRatio: 3 / 4 }}
    >
      {second && layout === "split" ? (
        <View className="flex-1 gap-[2px] bg-background">
          <View className="flex-1">
            <Tile source={main} mirror={mirror} />
          </View>
          <View className="flex-1">
            <Tile source={second} mirror={mirror} />
          </View>
        </View>
      ) : (
        <View className="flex-1">
          {/* With an inset in the corner, the main picture's own controls sit in the clear band above it. */}
          <View style={second ? { height: "52%" } : { flex: 1 }}>
            <Tile source={main} mirror={mirror} />
          </View>
          {second ? (
            <View
              className="absolute overflow-hidden border-hairline border-foreground/20"
              style={{
                right: INSET_GAP,
                bottom: INSET_GAP,
                width: "34%",
                aspectRatio: 3 / 4,
                borderRadius: innerRadius(radius.hero, INSET_GAP),
              }}
            >
              <Tile source={second} mirror={mirror} compact />
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

function Tile({ source, mirror, compact }: { source: SourceId; mirror: boolean; compact?: boolean }) {
  const colors = useThemeColors();
  if (source === "camera") return <CameraStage mirror={mirror} compact={compact} />;
  const { name, sf, md } = findSource(source);
  return (
    <View
      style={StyleSheet.absoluteFill}
      className={cn("items-center justify-center px-stack", compact ? "gap-inline bg-secondary" : "gap-stack bg-card")}
    >
      <SymbolView {...symbolProps(sf, { android: md })} size={compact ? 22 : 34} tintColor={colors.mutedForeground} />
      <Text
        className={cn("text-center", compact ? "text-[13px] text-muted-foreground" : "text-[17px] font-semibold text-foreground")}
      >
        {name}
      </Text>
      {compact ? null : <Text className="text-center text-[15px] text-muted-foreground">Not connected yet</Text>}
    </View>
  );
}
