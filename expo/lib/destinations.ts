// Where a GAKI stream can be sent. No react-native imports here, so `bun test` can run it.

export const groups = [
  { id: "major", name: "Popular" },
  { id: "gaming", name: "Gaming" },
  { id: "professional", name: "Professional" },
  { id: "selfhosted", name: "Self-hosted" },
] as const;

export type GroupId = (typeof groups)[number]["id"];

/** `server` is the site's own address; null means the person copies theirs from the site or their server. */
export type Destination = { id: string; name: string; group: GroupId; server: string | null };

const site = (group: GroupId, id: string, name: string, server: string | null = null): Destination => ({ id, name, group, server });

export const destinations: Destination[] = [
  site("major", "gaki", "GAKI", "rtmp://live.gaki.app/stream/"),
  site("major", "youtube", "YouTube Live", "rtmp://a.rtmp.youtube.com/live2"),
  site("major", "twitch", "Twitch", "rtmp://live.twitch.tv/app/"),
  site("major", "facebook", "Facebook Live", "rtmps://live-api-s.facebook.com:443/rtmp/"),
  site("major", "tiktok", "TikTok Live"),
  site("major", "instagram", "Instagram Live", "rtmps://live-upload.instagram.com:443/rtmp/"),
  site("major", "x", "X Live", "rtmps://va.pscp.tv:443/x/"),
  site("major", "linkedin", "LinkedIn Live"),

  site("gaming", "kick", "Kick"),
  site("gaming", "rumble", "Rumble Live", "rtmp://live.rumble.com/live/"),
  site("gaming", "dlive", "DLive", "rtmp://stream.dlive.tv/live/"),
  site("gaming", "trovo", "Trovo Live", "rtmp://livepush.trovo.live/live/"),
  site("gaming", "bilibili", "Bilibili Live", "rtmp://live-push.bilivideo.com/live/"),
  site("gaming", "nimo", "Nimo TV"),

  site("professional", "vimeo", "Vimeo Live", "rtmps://rtmp-global.cloud.vimeo.com/live"),
  site("professional", "vk", "VK Live", "rtmp://ovsu.mycdn.me/input/"),
  site("professional", "mixcloud", "Mixcloud Live", "rtmp://rtmp.mixcloud.com/broadcast"),
  site("professional", "brightcove", "Brightcove"),
  site("professional", "jwplayer", "JW Player"),
  site("professional", "kaltura", "Kaltura"),
  site("professional", "ibm", "IBM Video"),
  site("professional", "wowza-cloud", "Wowza Cloud"),
  site("professional", "mux", "Mux Live", "rtmps://global-live.mux.com:443/app"),
  site("professional", "ivs", "Amazon IVS"),

  site("selfhosted", "owncast", "Owncast"),
  site("selfhosted", "peertube", "PeerTube"),
  site("selfhosted", "nginx-rtmp", "NGINX-RTMP"),
  site("selfhosted", "wowza-server", "Wowza Server"),
  site("selfhosted", "antmedia", "Ant Media"),
  site("selfhosted", "red5", "Red5"),
  site("selfhosted", "mediasoup", "MediaSoup"),
];

export function findDestination(id: string | null | undefined): Destination | undefined {
  return destinations.find((d) => d.id === id);
}

/** What is kept about a destination outside the secure store: no key, no password. */
export type DestinationEntry = {
  /** Go live here when Go live is pressed. */
  on: boolean;
  /** The address the person typed; empty means the site's own address. */
  server: string;
  /** True once a stream key is saved in the secure store. */
  hasKey: boolean;
};

export type DestinationEntries = Record<string, DestinationEntry>;

/** Takes an address the way people paste it (spaces, capitals in "RTMP://") and stores it clean. */
export function normalizeServer(input: string): string {
  return input.replace(/\s+/g, "").replace(/^rtmps?:\/\//i, (scheme) => scheme.toLowerCase());
}

/** A server address starts with rtmp:// or rtmps:// and names a host. */
export function isServer(input: string): boolean {
  return /^rtmps?:\/\/[^/\s]+/.test(normalizeServer(input));
}

/** The address a stream is sent to: the one the person typed, else the site's own. */
export function serverFor(destination: Destination, entry: DestinationEntry | undefined): string {
  return entry?.server || destination.server || "";
}

export type DestinationGap = "server" | "key";

/** What a destination still needs before a stream can be sent to it. */
export function destinationGaps(destination: Destination, entry: DestinationEntry | undefined): DestinationGap[] {
  const gaps: DestinationGap[] = [];
  if (!isServer(serverFor(destination, entry))) gaps.push("server");
  if (!entry?.hasKey) gaps.push("key");
  return gaps;
}

export type GoLivePlan = { ready: Destination[]; unfinished: Destination[] };

/** Go live starts every destination that is turned on, all at once; ones missing details are named instead. */
export function goLivePlan(entries: DestinationEntries): GoLivePlan {
  const on = destinations.filter((d) => entries[d.id]?.on);
  return {
    ready: on.filter((d) => destinationGaps(d, entries[d.id]).length === 0),
    unfinished: on.filter((d) => destinationGaps(d, entries[d.id]).length > 0),
  };
}

/** The full address a stream is published to: the server, one slash, the key. */
export function publishUrl(server: string, key: string): string {
  return `${normalizeServer(server).replace(/\/+$/, "")}/${key.trim().replace(/^\/+/, "")}`;
}

/** "Twitch", "Twitch and Kick", "Twitch, Kick and Mux Live". */
export function nameList(list: Destination[]): string {
  const names = list.map((d) => d.name);
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
