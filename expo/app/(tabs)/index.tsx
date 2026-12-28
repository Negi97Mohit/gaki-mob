import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, Text, View } from "react-native";

import { Avatar } from "@/components/Avatar";
import { OffAirStage } from "@/components/OffAirStage";
import { TabActionFab } from "@/components/tab-action";
import { Button } from "@/components/ui/Button";
import { Shelf } from "@/components/ui/Shelf";
import { categories, findCategory, hasStream } from "@/lib/channel";
import { readable } from "@/lib/layout";
import { useAppData } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { tabAction } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function LiveScreen() {
  const colors = useThemeColors();
  const pad = useTabInsets();
  const { profile, setup } = useAppData();
  const ready = hasStream(setup);
  const category = findCategory(setup.category);

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[readable, pad]}>
        <View className="flex-row items-center gap-item px-margin pt-inset">
          <Image
            source={require("../../assets/icon.png")}
            accessibilityLabel="GAKI"
            style={{ width: 34, height: 34, borderRadius: 9 }}
            contentFit="cover"
          />
        </View>
        <Text accessibilityRole="header" className="px-margin pt-item text-[34px] font-bold leading-[41px] text-foreground">
          Live now
        </Text>

        <OffAirStage
          className="mx-margin mt-inset"
          title="No one is live right now"
          detail="Streams appear here the moment someone goes on air."
        />

        <Text accessibilityRole="header" className="px-margin pt-group text-[22px] font-bold text-foreground">
          Your channel
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={ready ? `Your stream, ${setup.title}. Open studio` : "Open studio"}
          onPress={() => router.push("/studio")}
          className="mx-margin mt-item min-h-[64px] flex-row items-center gap-item rounded-card bg-card p-inset active:bg-secondary"
        >
          <Avatar name={profile.name} />
          <View className="flex-1">
            <Text numberOfLines={1} className="text-[17px] font-semibold text-foreground">
              {ready ? setup.title : "No stream set up yet"}
            </Text>
            <Text numberOfLines={1} className="text-[15px] text-muted-foreground">
              {ready ? category?.name : "Add a title and a category"}
            </Text>
          </View>
          <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={colors.mutedForeground} />
        </Pressable>
        <View className="px-margin pt-item">
          {ready ? (
            <Button variant="tinted" onPress={() => router.push("/stream/mine")}>
              See your stream page
            </Button>
          ) : (
            <Button onPress={() => router.push("/studio")}>Set up your stream</Button>
          )}
        </View>

        <Text accessibilityRole="header" className="px-margin pb-item pt-group text-[22px] font-bold text-foreground">
          Browse
        </Text>
        <Shelf
          data={categories}
          keyExtractor={(item) => item.id}
          itemWidth={132}
          accessibilityLabel="Categories"
          renderItem={(item) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.name}
              onPress={() => router.push(`/category/${item.id}`)}
              className="min-h-[104px] justify-between rounded-card bg-card p-inset active:bg-secondary"
            >
              <SymbolView {...symbolProps(item.sf, { android: item.md })} size={26} tintColor={colors.primary} />
              <Text className="text-[17px] font-semibold text-foreground">{item.name}</Text>
            </Pressable>
          )}
        />
        <View className="h-group" />
      </ScrollView>
      <TabActionFab action={tabAction} />
    </View>
  );
}
