import { requireOptionalNativeModule } from "expo";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

// The camera is a native part: an app installed before it was added does not have it, so it is loaded only when present.
const present = Platform.OS === "web" || requireOptionalNativeModule("ExpoCamera") != null;
const camera = present ? (require("expo-camera") as typeof import("expo-camera")) : null;

type Props = {
  /** Flip the front camera's picture like a mirror. */
  mirror: boolean;
  /** Distance of the switch-camera button from the top of the stage. */
  controlTop?: number;
};

/** The person's own camera, filling its parent. It stays off until they turn it on. */
export function CameraStage(props: Props) {
  if (!camera) {
    return <Off title="The camera isn't available yet" body="Update GAKI to see yourself here." />;
  }
  return <Stage module={camera} {...props} />;
}

function Stage({ module, mirror, controlTop = 12 }: Props & { module: NonNullable<typeof camera> }) {
  const colors = useThemeColors();
  const [permission, request] = module.useCameraPermissions();
  const [on, setOn] = useState(false);
  const [failed, setFailed] = useState(false);
  const [facing, setFacing] = useState<"front" | "back">("front");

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
          onPress={() => setFacing((f) => (f === "front" ? "back" : "front"))}
          className="absolute right-3 min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-background/60 active:bg-background/80"
          style={{ top: controlTop }}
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
        title="The camera couldn't start"
        body="Another app may be using it."
        action={{ label: "Try again", onPress: () => { setFailed(false); setOn(true); } }}
      />
    );
  }

  if (permission && !permission.granted && !permission.canAskAgain) {
    return (
      <Off
        title="Camera access is off"
        body="Allow the camera for GAKI in Settings to see yourself here."
        action={Platform.OS === "web" ? undefined : { label: "Open Settings", onPress: () => void Linking.openSettings() }}
      />
    );
  }

  return (
    <Off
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

function Off({ title, body, action }: { title: string; body: string; action?: { label: string; onPress: () => void } }) {
  const colors = useThemeColors();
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
