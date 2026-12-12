import { describe, expect, it } from "vitest";
import type { Playlist, ShuffleBagState, Track } from "../src/core/types";
import {
  consumeShuffleTrack,
  createShuffleBag,
  reconcileShuffleBag,
  selectAdjacentTrack,
  takeNextShuffleTrack,
} from "../src/playback/queue";

function track(id: string, bvid = `BV-${id}`): Track {
  return {
    id,
    bvid,
    title: id,
    startTime: 0,
    duration: 120,
    addedAt: 0,
    source: "manual",
  };
}

const playlist: Playlist = {
  id: "playlist",
  name: "测试",
  tracks: [track("a"), track("b"), track("c")],
  createdAt: 0,
  updatedAt: 0,
};

describe("queue selection", () => {
  it("stops at the end in sequence mode", () => {
    expect(
      selectAdjacentTrack(playlist, "c", "sequence", { direction: 1 }),
    ).toBeUndefined();
  });

  it("wraps in list loop mode", () => {
    expect(
      selectAdjacentTrack(playlist, "c", "list-loop", { direction: 1 })?.id,
    ).toBe("a");
  });

  it("repeats automatically in single loop mode", () => {
    expect(
      selectAdjacentTrack(playlist, "b", "single-loop", {
        direction: 1,
        automatic: true,
      })?.id,
    ).toBe("b");
  });

  it("creates a shuffled bag containing each Track ID once", () => {
    const bag = createShuffleBag(playlist, () => 0);

    expect(bag.pendingTrackIds).toHaveLength(playlist.tracks.length);
    expect([...bag.pendingTrackIds].sort()).toEqual(["a", "b", "c"]);
    expect(bag.consumedTrackIds).toEqual([]);
  });

  it("consumes every entry once before opening another round", () => {
    let bag: ShuffleBagState = {
      playlistId: playlist.id,
      pendingTrackIds: ["a", "b", "c"],
      consumedTrackIds: [],
    };
    const played: string[] = [];

    for (let index = 0; index < playlist.tracks.length; index += 1) {
      const selection = takeNextShuffleTrack(
        playlist,
        bag,
        played.at(-1),
        () => 0,
      );
      expect(selection.track).toBeDefined();
      played.push(selection.track!.id);
      bag = selection.bag;
    }

    expect(played).toEqual(["a", "b", "c"]);
    expect(bag.pendingTrackIds).toEqual([]);
    expect(bag.consumedTrackIds).toEqual(played);
  });

  it("reshuffles after a round and avoids repeating its last entry at the boundary", () => {
    const completedBag = {
      playlistId: playlist.id,
      pendingTrackIds: [],
      consumedTrackIds: ["a", "b", "c"],
    };
    const randomValues = [0, 0.99, 0];
    let randomIndex = 0;
    const selection = takeNextShuffleTrack(
      playlist,
      completedBag,
      "c",
      () => randomValues[randomIndex++] ?? 0,
    );

    expect(selection.track?.id).not.toBe("c");
    expect(selection.bag.consumedTrackIds).toEqual([selection.track?.id]);
    expect(selection.bag.pendingTrackIds).toHaveLength(
      playlist.tracks.length - 1,
    );
    expect(
      [
        ...selection.bag.pendingTrackIds,
        ...selection.bag.consumedTrackIds,
      ].sort(),
    ).toEqual(["a", "b", "c"]);
  });

  it("treats duplicate BVIDs as distinct Track ID entries", () => {
    const duplicateBvidPlaylist = {
      ...playlist,
      tracks: [track("entry-a", "BV-same"), track("entry-b", "BV-same")],
    };
    const bag = createShuffleBag(duplicateBvidPlaylist, () => 0);

    expect([...bag.pendingTrackIds].sort()).toEqual(["entry-a", "entry-b"]);
  });

  it("consumes a manually selected or previous-track entry only while pending", () => {
    const bag = {
      playlistId: playlist.id,
      pendingTrackIds: ["b", "c"],
      consumedTrackIds: ["a"],
    };
    const previous = selectAdjacentTrack(playlist, "a", "shuffle", {
      direction: -1,
      random: () => 0,
    });
    const afterPrevious = consumeShuffleTrack(bag, previous!.id);

    expect(previous?.id).toBe("b");
    expect(afterPrevious.pendingTrackIds).toEqual(["c"]);
    expect(afterPrevious.consumedTrackIds).toEqual(["a", "b"]);
    expect(consumeShuffleTrack(afterPrevious, "b")).toBe(afterPrevious);
  });

  it("adds new entries once, removes deleted entries, and preserves order on reorder", () => {
    const bag = {
      playlistId: playlist.id,
      pendingTrackIds: ["b", "c"],
      consumedTrackIds: ["a"],
    };
    const reordered = {
      ...playlist,
      tracks: [track("c"), track("b"), track("a")],
    };

    expect(reconcileShuffleBag(bag, reordered)).toBe(bag);

    const edited = {
      ...playlist,
      tracks: [track("new"), track("b")],
    };
    const reconciled = reconcileShuffleBag(bag, edited, () => 0)!;
    expect(reconciled.pendingTrackIds).toEqual(["new", "b"]);
    expect(reconciled.consumedTrackIds).toEqual([]);
  });

  it("drops a bag when switching playlists", () => {
    expect(
      reconcileShuffleBag(
        {
          playlistId: playlist.id,
          pendingTrackIds: ["a"],
          consumedTrackIds: ["b", "c"],
        },
        { ...playlist, id: "another-playlist" },
      ),
    ).toBeUndefined();
  });

  it("does nothing for an empty playlist", () => {
    const empty = { ...playlist, tracks: [] };
    const selection = takeNextShuffleTrack(empty, undefined);

    expect(selection.track).toBeUndefined();
    expect(selection.bag).toEqual({
      playlistId: playlist.id,
      pendingTrackIds: [],
      consumedTrackIds: [],
    });
  });

  it("repeats the only entry on each forward advance", () => {
    const single = { ...playlist, tracks: [track("only")] };
    const first = takeNextShuffleTrack(single, undefined);
    const second = takeNextShuffleTrack(single, first.bag, "only");

    expect(first.track?.id).toBe("only");
    expect(second.track?.id).toBe("only");
    expect(second.bag.consumedTrackIds).toEqual(["only"]);
    expect(second.bag.pendingTrackIds).toEqual([]);
  });

  it("selects the first track when moving next without a current track", () => {
    expect(
      selectAdjacentTrack(playlist, undefined, "list-loop", { direction: 1 })
        ?.id,
    ).toBe("a");
  });

  it("selects the last track when moving previous without a current track", () => {
    expect(
      selectAdjacentTrack(playlist, undefined, "list-loop", {
        direction: -1,
      })?.id,
    ).toBe("c");
  });
});
