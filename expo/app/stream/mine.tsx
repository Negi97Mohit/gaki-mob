import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar } from "@/components/Avatar";
import { OffAirStage } from "@/components/OffAirStage";
import { Button } from "@/components/ui/Button";
import { describePicture, findCategory, hasStream } from "@/lib/channel";
import { readable } from "@/lib/layout";
import { useAppData } from "@/lib/store";

export default function YourStreamScreen() {
  const insets = useSafeAreaInsets();
  const { profile, setup } = useAppData();

  if (!hasStream(setup)) {
    return (
      <View className="flex-1 items-center justify-center gap-stack bg-background px-group">
        <Text className="text-center text-[22px] font-bold text-foreground">No stream set up yet</Text>
        <Text className="text-center text-[17px] leading-[22px] text-muted-foreground">
          Give your stream a title and a category, and its page appears here.
        </Text>
        <Button className="mt-item px-6" onPress={() => router.replace("/studio")}>
          Set up your stream
        </Button>
      </View>
    );
  }

  const named = profile.name.trim().length > 0;
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingBottom: insets.bottom + 32 }]}
    >
      <OffAirStage
        className="mx-margin mt-item"
        aspectRatio={16 / 10}
        title="You're off air"
        detail="This is the page viewers will open."
      />
      <View className="gap-inline px-margin pt-inset">
        <Text className="text-[28px] font-bold leading-[34px] text-foreground">{setup.title}</Text>
        <Text className="text-[17px] text-primary">{findCategory(setup.category)?.name}</Text>
      </View>

      <View className="flex-row items-center gap-item px-margin pt-inset">
        <Avatar name={profile.name} />
        <View className="flex-1">
          <Text className={named ? "text-[17px] font-semibold text-foreground" : "text-[17px] font-semibold text-muted-foreground"}>
            {named ? profile.name : "No name yet"}
          </Text>
          {profile.handle ? <Text className="text-[15px] text-muted-foreground">@{profile.handle}</Text> : null}
        </View>
        {named ? null : (
          <Button variant="tinted" onPress={() => router.push("/edit-profile")}>
            Add name
          </Button>
        )}
      </View>
      {profile.bio ? <Text className="px-margin pt-item text-[17px] leading-[22px] text-foreground">{profile.bio}</Text> : null}

      <View className="mx-margin mt-group rounded-card bg-card px-inset">
        <Fact label="Picture" value={describePicture(setup.sources, setup.layout)} />
        <View className="h-hairline bg-border" />
        <Fact label="Chat" value={setup.chat ? "Opens when you're live" : "Off for this stream"} />
      </View>

      <View className="px-margin pt-group">
        <Button variant="tinted" onPress={() => router.replace("/studio")}>
          Change setup
        </Button>
      </View>
    </ScrollView>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View className="gap-inline py-item">
      <Text className="text-[15px] text-muted-foreground">{label}</Text>
      <Text className="text-[17px] leading-[22px] text-foreground">{value}</Text>
    </View>
  );
}
