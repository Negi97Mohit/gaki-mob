import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Toggle } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast, useToastClearance } from "@/components/ui/Toast";
import { type Destination, type DestinationEntry, findDestination, isServer, normalizeServer } from "@/lib/destinations";
import { readable } from "@/lib/layout";
import { keyboardScrollProps } from "@/lib/motion";
import { removeDestination, saveDestination, useAppData, useLoaded } from "@/lib/store";
import { canKeepSecrets, noSecrets, readSecrets, type Secrets, writeSecrets } from "@/lib/vault";

const BAR = 76;

export default function DestinationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const destination = findDestination(id);
  const { destinations: entries } = useAppData();
  const loaded = useLoaded();
  const [secrets, setSecrets] = useState<Secrets | null>(null);

  useEffect(() => {
    let current = true;
    if (destination) readSecrets(destination.id).then((kept) => current && setSecrets(kept));
    return () => {
      current = false;
    };
  }, [destination]);

  if (!destination) {
    return (
      <View className="flex-1 items-center justify-center gap-stack bg-background px-group">
        <Text className="text-center text-[22px] font-bold text-foreground">No such destination</Text>
        <Button className="mt-item px-6" onPress={() => router.replace("/destinations")}>
          See all destinations
        </Button>
      </View>
    );
  }

  // Remounts once what was saved has been read, so the form starts from it.
  const ready = loaded && secrets != null;
  return (
    <>
      <Stack.Screen options={{ title: destination.name }} />
      <DestinationForm
        key={ready ? "saved" : "empty"}
        destination={destination}
        entry={entries[destination.id]}
        secrets={secrets ?? noSecrets}
        waiting={!ready}
      />
    </>
  );
}

type FormProps = { destination: Destination; entry: DestinationEntry | undefined; secrets: Secrets; waiting: boolean };

function DestinationForm({ destination, entry, secrets, waiting }: FormProps) {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  useToastClearance(BAR);
  const [on, setOn] = useState(entry?.on ?? false);
  const [server, setServer] = useState(entry?.server || destination.server || "");
  const [key, setKey] = useState(secrets.key);
  const [username, setUsername] = useState(secrets.username);
  const [password, setPassword] = useState(secrets.password);
  const [shown, setShown] = useState(false);
  const [tried, setTried] = useState(false);
  const [asking, setAsking] = useState(false);

  const address = normalizeServer(server);
  // An address is refused only when it can't be one; a missing one matters only once this destination is on.
  const serverError =
    address.length > 0 && !isServer(address)
      ? "A server address starts with rtmp:// or rtmps://"
      : on && address.length === 0
        ? "Add the server address to go live here."
        : null;
  const keyError = on && key.trim().length === 0 ? "Add your stream key to go live here." : null;

  const save = async () => {
    if (serverError || keyError) {
      setTried(true);
      return;
    }
    const kept = await writeSecrets(destination.id, { key: key.trim(), username: username.trim(), password });
    if (!kept) {
      toast.show({ message: "Couldn't save on this phone. Try again." });
      return;
    }
    // The site's own address isn't stored, so it follows the list if it ever changes.
    saveDestination(destination.id, {
      on,
      server: address === destination.server ? "" : address,
      hasKey: key.trim().length > 0,
    });
    toast.show({ message: `${destination.name} saved`, symbol: "checkmark" });
    router.back();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        {...keyboardScrollProps}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { paddingBottom: 32 }]}
      >
        {canKeepSecrets ? null : (
          <Text className="px-margin pt-inset text-[17px] leading-[22px] text-destructive">
            Keys can't be saved until GAKI is updated on this phone. Close and reopen the app after it updates.
          </Text>
        )}
        <View className="mx-margin mt-inset rounded-card bg-card px-inset py-item">
          <Toggle label="Go live here" detail="Starts with your other destinations" value={on} onChange={setOn} />
        </View>

        <Text accessibilityRole="header" className="px-margin pb-item pt-group text-[22px] font-bold text-foreground">
          Server address
        </Text>
        <View className="gap-stack px-margin">
          <Input
            value={server}
            onChangeText={setServer}
            placeholder="rtmp://"
            accessibilityLabel="Server address"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            textContentType="URL"
            editable={!waiting}
          />
          {tried && serverError ? <Text className="text-[15px] text-destructive">{serverError}</Text> : null}
          {destination.server ? null : (
            <Text className="text-[15px] leading-[20px] text-muted-foreground">
              {destination.group === "selfhosted"
                ? "Your own server's address."
                : `Copy it from your ${destination.name} live settings.`}
            </Text>
          )}
        </View>

        <Text accessibilityRole="header" className="px-margin pb-item pt-group text-[22px] font-bold text-foreground">
          Stream key
        </Text>
        <View className="gap-stack px-margin">
          <View className="flex-row items-center gap-stack">
            <Input
              className="flex-1"
              value={key}
              onChangeText={setKey}
              placeholder="Paste your stream key"
              accessibilityLabel="Stream key"
              secureTextEntry={!shown}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="off"
              editable={!waiting}
            />
            <Button variant="ghost" className="min-w-[64px]" onPress={() => setShown(!shown)}>
              {shown ? "Hide" : "Show"}
            </Button>
          </View>
          {tried && keyError ? <Text className="text-[15px] text-destructive">{keyError}</Text> : null}
        </View>

        <Text accessibilityRole="header" className="px-margin pb-item pt-group text-[22px] font-bold text-foreground">
          Server sign-in
        </Text>
        <View className="gap-stack px-margin">
          <Input
            value={username}
            onChangeText={setUsername}
            placeholder="Username"
            accessibilityLabel="Username"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            editable={!waiting}
          />
          <Input
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            accessibilityLabel="Password"
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            editable={!waiting}
          />
          <Text className="text-[15px] leading-[20px] text-muted-foreground">Only if your server asks for one.</Text>
        </View>

        <Text className="px-margin pt-group text-[15px] leading-[20px] text-muted-foreground">
          {`Your key and password are kept on this phone. Connecting by signing in to ${destination.name} isn't available yet.`}
        </Text>

        {entry ? (
          asking ? (
            <View className="mx-margin mt-group gap-item rounded-card bg-card p-inset">
              <Text className="text-[17px] leading-[22px] text-foreground">
                {`Remove the saved key and details for ${destination.name}?`}
              </Text>
              <View className="flex-row gap-item">
                <Button variant="tinted" className="flex-1" onPress={() => setAsking(false)}>
                  Cancel
                </Button>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    removeDestination(destination.id);
                    toast.show({ message: `${destination.name} details removed` });
                    router.back();
                  }}
                  className="min-h-[44px] flex-1 items-center justify-center rounded-control bg-destructive px-4 py-3 active:bg-destructive/90"
                >
                  <Text className="text-base font-semibold text-destructive-foreground">Remove</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={() => setAsking(true)}
              className="mx-margin mt-group min-h-[52px] justify-center rounded-card bg-card px-inset active:bg-secondary"
            >
              <Text className="text-[17px] text-destructive">Remove saved details</Text>
            </Pressable>
          )
        ) : null}
      </ScrollView>
      <View className="bg-background px-margin pt-item" style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
        <View style={readable}>
          <Button className="min-h-[52px]" disabled={waiting || !canKeepSecrets} onPress={save}>
            Save
          </Button>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
