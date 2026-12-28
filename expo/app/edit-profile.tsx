import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { BIO_MAX, HANDLE_MAX, normalizeHandle, type Profile } from "@/lib/channel";
import { readable } from "@/lib/layout";
import { keyboardScrollProps } from "@/lib/motion";
import { saveProfile, useAppData, useLoaded } from "@/lib/store";

export default function EditProfileScreen() {
  const { profile } = useAppData();
  // Remounts once what was saved has been read, so the fields start from it.
  return <ProfileForm key={useLoaded() ? "saved" : "empty"} saved={profile} />;
}

function ProfileForm({ saved }: { saved: Profile }) {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const [name, setName] = useState(saved.name);
  const [handle, setHandle] = useState(saved.handle);
  const [bio, setBio] = useState(saved.bio);
  const clean = normalizeHandle(handle);

  const save = () => {
    saveProfile({ name: name.trim(), handle: clean, bio: bio.trim() });
    toast.show({ message: "Profile saved", symbol: "checkmark" });
    router.back();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        {...keyboardScrollProps}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { paddingBottom: insets.bottom + 32 }]}
      >
        <View className="gap-stack px-margin pt-inset">
          <Text className="text-[15px] text-muted-foreground">Name</Text>
          <Input
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            accessibilityLabel="Name"
            autoComplete="name"
            textContentType="name"
            autoCapitalize="words"
            maxLength={40}
          />
        </View>
        <View className="gap-stack px-margin pt-inset">
          <Text className="text-[15px] text-muted-foreground">Handle</Text>
          <Input
            value={handle}
            onChangeText={setHandle}
            placeholder="yourhandle"
            accessibilityLabel="Handle"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="username"
            maxLength={HANDLE_MAX + 8}
          />
          {clean && clean !== handle ? <Text className="text-[15px] text-muted-foreground">Saved as @{clean}</Text> : null}
        </View>
        <View className="gap-stack px-margin pt-inset">
          <Text className="text-[15px] text-muted-foreground">About you</Text>
          <Input
            value={bio}
            onChangeText={setBio}
            placeholder="A line or two about what you stream"
            accessibilityLabel="About you"
            multiline
            maxLength={BIO_MAX}
            className="min-h-[96px]"
            style={{ textAlignVertical: "top" }}
          />
        </View>
        <View className="px-margin pt-group">
          <Button className="min-h-[52px]" onPress={save}>
            Save profile
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
