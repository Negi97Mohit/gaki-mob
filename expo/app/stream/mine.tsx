import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar } from "@/components/Avatar";
import { OffAirStage } from "@/components/OffAirStage";
import { Button } from "@/components/ui/Button";
import { describePicture, findCategory, hasStream } from "@/lib/channel";
import { goLivePlan, nameList } from "@/lib/destinations";
import { readable } from "@/lib/layout";
import { useAppData } from "@/lib/store";

export default function YourStreamScreen() {
  const insets = useSafeAreaInsets();
  const { profile, setup, destinations } = useAppData();
  const [notice, setNotice] = useState<string | null>(null);
  const plan = goLivePlan(destinations);
  const chosen = [...plan.ready, ...plan.unfinished];

  // Go live takes every chosen destination at once, or says plainly why it can't.
  const goLive = () => {
    if (chosen.length === 0) setNotice("Choose where to stream first.");
    else if (plan.unfinished.length > 0) setNotice(`${nameList(plan.unfinished)} still ${plan.unfinished.length === 1 ? "needs" : "need"} details before you can go live.`);
    else setNotice(`You're not live. GAKI can't send your stream to ${nameList(plan.ready)} yet: broadcasting isn't connected.`);
  };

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
    <View className="flex-1 bg-background">
    <ScrollView
      className="flex-1"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingBottom: 32 }]}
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
        <View className="h-hairline bg-border" />
        <Pressable accessibilityRole="button" onPress={() => router.push("/destinations")} className="active:opacity-70">
          <Fact label="Streaming to" value={chosen.length > 0 ? nameList(chosen) : "Nowhere yet. Choose destinations"} />
        </Pressable>
      </View>

      <View className="px-margin pt-group">
        <Button variant="tinted" onPress={() => router.replace("/studio")}>
          Change setup
        </Button>
      </View>
    </ScrollView>
      <View className="gap-item px-margin pt-item" style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
        <View style={readable} className="gap-item">
          {notice ? (
            <Text accessibilityRole="alert" className="text-[15px] leading-[20px] text-foreground">
              {notice}
            </Text>
          ) : null}
          <Button className="min-h-[52px]" onPress={goLive}>
            Go live
          </Button>
        </View>
      </View>
    </View>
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
