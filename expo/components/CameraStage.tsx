import { requireOptionalNativeModule } from "expo";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

// The camera is a native part: an app installed before it was added does not have it, so it is loaded only when present.
const present = Platform.OS === "web" || requireOptionalNativeModule("ExpoCamera") != null;
const camera = present ? (require("expo-camera") as typeof import("expo-camera")) : null;

// The camera moves between the main picture and the inset as the layout changes: it stays on, facing the same way.
const kept: { on: boolean; facing: "front" | "back" } = { on: false, facing: "front" };

/** Turns the camera off again, for when the person leaves the studio. */
export function releaseCamera() {
  kept.on = false;
}

type Props = {
  /** Flip the front camera's picture like a mirror. */
  mirror: boolean;
  /** A small tile: the icon and one line, the whole tile the button. */
  compact?: boolean;
};

/** The person's own camera, filling its parent. It stays off until they turn it on. */
export function CameraStage(props: Props) {
  if (!camera) {
    return <Off compact={props.compact} title="Camera unavailable" body="Update GAKI to see yourself here." />;
  }
  return <Stage module={camera} {...props} />;
}

function Stage({ module, mirror, compact }: Props & { module: NonNullable<typeof camera> }) {
  const colors = useThemeColors();
  const [permission, request] = module.useCameraPermissions();
  const [on, setOnState] = useState(kept.on);
  const [failed, setFailed] = useState(false);
  const [facing, setFacingState] = useState(kept.facing);
  const setOn = (value: boolean) => {
    kept.on = value;
    setOnState(value);
  };
  const setFacing = (value: "front" | "back") => {
    kept.facing = value;
    setFacingState(value);
  };

  if (on && permission?.granted) {
    return (
      <View style={StyleSheet.absoluteFill}>
        <module.CameraView
          style={StyleSheet.absoluteFill}
          facing={facing}
          mirror={mirror && facing === "front"}
          onMountError={() => {
            setOn(false);
            setFailed(true);
          }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Switch camera"
          onPress={() => setFacing(facing === "front" ? "back" : "front")}
          className="absolute right-2 top-2 min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-background/60 active:bg-background/80"
        >
          <SymbolView
            {...symbolProps("arrow.triangle.2.circlepath.camera", { android: "cameraswitch" })}
            size={22}
            tintColor={colors.foreground}
          />
        </Pressable>
      </View>
    );
  }

  if (failed) {
    return (
      <Off
        compact={compact}
        title="Camera couldn't start"
        body="Another app may be using it."
        action={{
          label: "Try again",
          onPress: () => {
            setFailed(false);
            setOn(true);
          },
        }}
      />
    );
  }

  if (permission && !permission.granted && !permission.canAskAgain) {
    return (
      <Off
        compact={compact}
        title="Camera access is off"
        body="Allow the camera for GAKI in Settings to see yourself here."
        action={Platform.OS === "web" ? undefined : { label: "Open Settings", onPress: () => void Linking.openSettings() }}
      />
    );
  }

  return (
    <Off
      compact={compact}
      title="Camera is off"
      body="Turn it on to frame your shot. Nothing is sent anywhere."
      action={{
        label: "Turn on camera",
        onPress: async () => {
          const granted = permission?.granted || (await request()).granted;
          if (granted) setOn(true);
        },
      }}
    />
  );
}

type OffProps = { compact?: boolean; title: string; body: string; action?: { label: string; onPress: () => void } };

function Off({ compact, title, body, action }: OffProps) {
  const colors = useThemeColors();
  if (compact) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={action ? action.label : title}
        disabled={!action}
        onPress={action?.onPress}
        style={StyleSheet.absoluteFill}
        className={cn("items-center justify-center gap-inline bg-secondary px-stack", action && "active:bg-muted/70")}
      >
        <SymbolView {...symbolProps("video.slash.fill", { android: "videocam_off" })} size={22} tintColor={colors.mutedForeground} />
        <Text className="text-center text-[13px] text-muted-foreground">{title}</Text>
      </Pressable>
    );
  }
  return (
    <View style={StyleSheet.absoluteFill} className="items-center justify-center gap-stack bg-card px-group">
      <SymbolView {...symbolProps("video.slash.fill", { android: "videocam_off" })} size={34} tintColor={colors.mutedForeground} />
      <Text className="text-center text-[17px] font-semibold text-foreground">{title}</Text>
      <Text className="text-center text-[15px] leading-[20px] text-muted-foreground">{body}</Text>
      {action ? (
        <Button variant="tinted" className="mt-item px-6" onPress={action.onPress}>
          {action.label}
        </Button>
      ) : null}
    </View>
  );
}
