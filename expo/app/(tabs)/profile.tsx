import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, Text, View } from "react-native";

import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/ui/Button";
import { findCategory, hasStream } from "@/lib/channel";
import { readable } from "@/lib/layout";
import { useAppData } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { useThemeColors } from "@/lib/theme";

export default function ProfileScreen() {
  const colors = useThemeColors();
  const pad = useTabInsets();
  const { profile, setup } = useAppData();
  const ready = hasStream(setup);
  const named = profile.name.trim().length > 0;

  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[readable, pad]}>
      <View className="flex-row items-center justify-between pl-margin pr-stack pt-inset">
        <Text accessibilityRole="header" className="text-[34px] font-bold leading-[41px] text-foreground">
          Profile
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Settings"
          onPress={() => router.push("/settings")}
          className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full active:bg-card"
        >
          <SymbolView {...symbolProps("gearshape")} size={24} tintColor={colors.foreground} />
        </Pressable>
      </View>

      <View className="flex-row items-center gap-inset px-margin pt-inset">
        <Avatar name={profile.name} size={76} />
        <View className="flex-1">
          <Text className={named ? "text-[22px] font-bold text-foreground" : "text-[22px] font-bold text-muted-foreground"}>
            {named ? profile.name : "No name yet"}
          </Text>
          {profile.handle ? <Text className="text-[15px] text-muted-foreground">@{profile.handle}</Text> : null}
        </View>
      </View>
      {profile.bio ? <Text className="px-margin pt-item text-[17px] leading-[22px] text-foreground">{profile.bio}</Text> : null}
      <View className="px-margin pt-inset">
        <Button variant="tinted" onPress={() => router.push("/edit-profile")}>
          {named ? "Edit profile" : "Add your details"}
        </Button>
      </View>

      <Text accessibilityRole="header" className="px-margin pt-group text-[22px] font-bold text-foreground">
        Your stream
      </Text>
      {ready ? (
        <View className="mx-margin mt-item gap-inset rounded-card bg-card p-inset">
          <View className="gap-inline">
            <Text className="text-[17px] font-semibold text-foreground">{setup.title}</Text>
            <Text className="text-[15px] text-muted-foreground">{findCategory(setup.category)?.name}</Text>
          </View>
          <View className="flex-row gap-item">
            <Button variant="tinted" className="flex-1" onPress={() => router.push("/stream/mine")}>
              See page
            </Button>
            <Button variant="tinted" className="flex-1" onPress={() => router.push("/studio")}>
              Change
            </Button>
          </View>
        </View>
      ) : (
        <View className="gap-item px-margin pt-stack">
          <Text className="text-[17px] leading-[22px] text-muted-foreground">
            You haven't set up a stream yet. Give it a title and a category in the studio.
          </Text>
          <Button onPress={() => router.push("/studio")}>Set up your stream</Button>
        </View>
      )}
      <View className="h-group" />
    </ScrollView>
  );
}
