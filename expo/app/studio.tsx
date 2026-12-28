import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SegmentedControl, Toggle } from "@/components/native";
import { releaseCamera } from "@/components/CameraStage";
import { StreamStage } from "@/components/StreamStage";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast, useToastClearance } from "@/components/ui/Toast";
import {
  categories,
  findCategory,
  findSource,
  type Layout,
  setupGaps,
  sources as allSources,
  type SourceId,
  type StreamSetup,
  swapSources,
  TITLE_MAX,
  toggleSource,
} from "@/lib/channel";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { keyboardScrollProps } from "@/lib/motion";
import { saveSetup, useAppData, useLoaded } from "@/lib/store";
import { cn } from "@/lib/utils";

const layouts: { label: string; value: Layout }[] = [
  { label: "Picture in picture", value: "pip" },
  { label: "Side by side", value: "split" },
];

const sourceDetail: Record<SourceId, string> = {
  camera: "Your phone's camera",
  phone: "Sharing this phone's screen isn't connected yet",
  desktop: "Connecting a computer isn't available yet",
};

// Height of the pinned bar above the safe area: the button and its padding.
const BAR = 76;

export default function StudioScreen() {
  const { setup, prefs } = useAppData();
  // Remounts once what was saved has been read, so the form starts from it.
  // Arriving from a category starts the form with it chosen; nothing is saved until Save setup.
  useEffect(() => releaseCamera, []);
  const { category } = useLocalSearchParams<{ category?: string }>();
  const start = findCategory(category)?.id ?? setup.category;
  return <StudioForm key={useLoaded() ? "saved" : "empty"} saved={{ ...setup, category: start }} mirror={prefs.mirror} />;
}

function StudioForm({ saved, mirror }: { saved: StreamSetup; mirror: boolean }) {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  useToastClearance(BAR);
  const [title, setTitle] = useState(saved.title);
  const [category, setCategory] = useState(saved.category);
  const [chat, setChat] = useState(saved.chat);
  const [picked, setPicked] = useState(saved.sources);
  const [layout, setLayout] = useState(saved.layout);
  const [tried, setTried] = useState(false);
  const gaps = setupGaps({ title, category });

  const toggle = (id: SourceId) => {
    const change = toggleSource(picked, id);
    if (change.refused === "last") toast.show({ message: "A stream needs at least one source", duration: 2500 });
    else if (change.refused === "full") toast.show({ message: "Turn one off first: a stream combines two sources", duration: 2500 });
    else {
      tick();
      setPicked(change.sources);
    }
  };

  const save = () => {
    if (gaps.length > 0) {
      setTried(true);
      return;
    }
    saveSetup({ title: title.trim(), category, chat, sources: picked, layout });
    toast.show({ message: "Stream setup saved", symbol: "checkmark" });
    router.replace("/stream/mine");
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        {...keyboardScrollProps}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { paddingBottom: 32 }]}
      >
        <View className="px-margin pt-item">
          <StreamStage sources={picked} layout={layout} mirror={mirror} />
        </View>

        {picked.length === 2 ? (
          <View className="gap-item px-margin pt-inset">
            <SegmentedControl options={layouts} value={layout} onChange={setLayout} />
            <Button
              variant="tinted"
              onPress={() => {
                tick();
                setPicked(swapSources(picked));
              }}
            >
              {`Make ${findSource(picked[1]).name.toLowerCase()} the main picture`}
            </Button>
          </View>
        ) : null}

        <Text accessibilityRole="header" className="px-margin pb-item pt-group text-[22px] font-bold text-foreground">
          Sources
        </Text>
        <View className="mx-margin rounded-card bg-card px-inset">
          {allSources.map((source, i) => (
            <View key={source.id}>
              {i > 0 ? <View className="h-hairline bg-border" /> : null}
              <View className="py-item">
                <Toggle
                  label={source.name}
                  detail={sourceDetail[source.id]}
                  value={picked.includes(source.id)}
                  onChange={() => toggle(source.id)}
                />
              </View>
            </View>
          ))}
        </View>

        <Text accessibilityRole="header" className="px-margin pb-item pt-group text-[22px] font-bold text-foreground">
          Title
        </Text>
        <View className="gap-stack px-margin">
          <Input
            value={title}
            onChangeText={setTitle}
            placeholder="What are you streaming?"
            accessibilityLabel="Stream title"
            maxLength={TITLE_MAX}
            returnKeyType="done"
          />
          {tried && gaps.includes("title") ? <Text className="text-[15px] text-destructive">Add a title to save.</Text> : null}
        </View>

        <Text accessibilityRole="header" className="px-margin pb-item pt-group text-[22px] font-bold text-foreground">
          Category
        </Text>
        <View className="flex-row flex-wrap gap-stack px-margin">
          {categories.map((item) => {
            const selected = item.id === category;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="radio"
                aria-checked={selected}
                accessibilityLabel={item.name}
                onPress={() => {
                  tick();
                  setCategory(item.id);
                }}
                className={cn(
                  "min-h-[44px] items-center justify-center rounded-full px-4",
                  selected ? "bg-primary active:bg-primary/90" : "bg-card active:bg-secondary",
                )}
              >
                <Text className={cn("text-[15px]", selected ? "font-semibold text-primary-foreground" : "text-foreground")}>
                  {item.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {tried && gaps.includes("category") ? (
          <Text className="px-margin pt-stack text-[15px] text-destructive">Choose a category to save.</Text>
        ) : null}

        <View className="mx-margin mt-group rounded-card bg-card px-inset py-item">
          <Toggle label="Chat" detail="Let viewers write while you're live" value={chat} onChange={setChat} />
        </View>
        <Text className="px-margin pt-item text-[15px] leading-[20px] text-muted-foreground">
          Going live isn't connected yet. Your setup is kept on this phone, ready for when it is.
        </Text>
      </ScrollView>
      <View className="bg-background px-margin pt-item" style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
        <View style={readable}>
          <Button className="min-h-[52px]" onPress={save}>
            Save setup
          </Button>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
