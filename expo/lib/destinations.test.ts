import { describe, expect, test } from "bun:test";

import {
  destinationGaps,
  destinations,
  findDestination,
  goLivePlan,
  groups,
  isServer,
  nameList,
  normalizeServer,
  publishUrl,
  serverFor,
} from "./destinations";

const count = (group: string) => destinations.filter((d) => d.group === group).length;

describe("the destination list", () => {
  test("31 destinations: 8 popular, 6 gaming, 10 professional, 7 self-hosted", () => {
    expect(destinations).toHaveLength(31);
    expect(groups.map((g) => count(g.id))).toEqual([8, 6, 10, 7]);
    expect(new Set(destinations.map((d) => d.id)).size).toBe(31);
  });

  test("known sites carry the address the owner gave", () => {
    expect(findDestination("gaki")?.server).toBe("rtmp://live.gaki.app/stream/");
    expect(findDestination("youtube")?.server).toBe("rtmp://a.rtmp.youtube.com/live2");
    expect(findDestination("twitch")?.server).toBe("rtmp://live.twitch.tv/app/");
    expect(findDestination("facebook")?.server).toBe("rtmps://live-api-s.facebook.com:443/rtmp/");
    expect(findDestination("instagram")?.server).toBe("rtmps://live-upload.instagram.com:443/rtmp/");
    expect(findDestination("x")?.server).toBe("rtmps://va.pscp.tv:443/x/");
    expect(findDestination("mux")?.server).toBe("rtmps://global-live.mux.com:443/app");
  });

  test("manual sites and every self-hosted server have no address filled in", () => {
    for (const id of ["tiktok", "linkedin", "kick", "nimo", "brightcove", "jwplayer", "kaltura", "ibm", "wowza-cloud", "ivs"]) {
      expect(findDestination(id)?.server).toBeNull();
    }
    expect(destinations.filter((d) => d.group === "selfhosted").every((d) => d.server === null)).toBe(true);
  });
});

describe("server addresses", () => {
  test("taken as pasted, stored clean", () => {
    expect(normalizeServer("  RTMPS://Live.example.com/app \n")).toBe("rtmps://Live.example.com/app");
  });

  test("must start with rtmp:// or rtmps://", () => {
    expect(isServer("rtmp://my.server/live")).toBe(true);
    expect(isServer("rtmps://my.server:443/live")).toBe(true);
    expect(isServer("https://my.server/live")).toBe(false);
    expect(isServer("rtmp://")).toBe(false);
    expect(isServer("")).toBe(false);
  });

  test("the person's own address wins over the site's", () => {
    const twitch = findDestination("twitch")!;
    expect(serverFor(twitch, undefined)).toBe("rtmp://live.twitch.tv/app/");
    expect(serverFor(twitch, { on: true, server: "rtmp://fra.contribute.live-video.net/app/", hasKey: true })).toBe(
      "rtmp://fra.contribute.live-video.net/app/",
    );
  });

  test("server and key join with one slash", () => {
    expect(publishUrl("rtmp://live.twitch.tv/app/", " abc ")).toBe("rtmp://live.twitch.tv/app/abc");
    expect(publishUrl("rtmp://a.rtmp.youtube.com/live2", "/abc")).toBe("rtmp://a.rtmp.youtube.com/live2/abc");
  });
});

describe("going live", () => {
  test("a known site needs only its key; a manual site needs its address too", () => {
    expect(destinationGaps(findDestination("twitch")!, undefined)).toEqual(["key"]);
    expect(destinationGaps(findDestination("kick")!, undefined)).toEqual(["server", "key"]);
    expect(destinationGaps(findDestination("kick")!, { on: true, server: "rtmps://k.example/app", hasKey: true })).toEqual([]);
  });

  test("Go live takes every destination that is on and complete, all at once", () => {
    const plan = goLivePlan({
      twitch: { on: true, server: "", hasKey: true },
      youtube: { on: true, server: "", hasKey: true },
      owncast: { on: true, server: "rtmp://home.example/live", hasKey: true },
      kick: { on: true, server: "", hasKey: true },
      rumble: { on: false, server: "", hasKey: true },
    });
    expect(plan.ready.map((d) => d.id)).toEqual(["youtube", "twitch", "owncast"]);
    expect(plan.unfinished.map((d) => d.id)).toEqual(["kick"]);
  });

  test("nothing is chosen for the person", () => {
    expect(goLivePlan({})).toEqual({ ready: [], unfinished: [] });
  });

  test("names read as a sentence", () => {
    const pick = (...ids: string[]) => ids.map((id) => findDestination(id)!);
    expect(nameList(pick("twitch"))).toBe("Twitch");
    expect(nameList(pick("twitch", "kick"))).toBe("Twitch and Kick");
    expect(nameList(pick("twitch", "kick", "mux"))).toBe("Twitch, Kick and Mux Live");
  });
});
