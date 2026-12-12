import type { PlayMode, Playlist, ShuffleBagState, Track } from "../core/types";

interface QueueSelectionOptions {
  direction: 1 | -1;
  automatic?: boolean;
  random?: () => number;
}

export function selectAdjacentTrack(
  playlist: Playlist | undefined,
  currentTrackId: string | undefined,
  mode: PlayMode,
  options: QueueSelectionOptions,
): Track | undefined {
  const tracks = playlist?.tracks ?? [];
  if (tracks.length === 0) {
    return undefined;
  }

  const currentIndex = tracks.findIndex((track) => track.id === currentTrackId);

  if (currentIndex === -1) {
    return options.direction === 1 ? tracks[0] : tracks[tracks.length - 1];
  }

  if (mode === "single-loop" && options.automatic) {
    return tracks[currentIndex];
  }

  if (mode === "shuffle" && tracks.length > 1) {
    const random = options.random ?? Math.random;
    const offset = 1 + Math.floor(random() * (tracks.length - 1));
    return tracks[(currentIndex + offset) % tracks.length];
  }

  const nextIndex = currentIndex + options.direction;
  if (nextIndex >= 0 && nextIndex < tracks.length) {
    return tracks[nextIndex];
  }

  if (mode === "list-loop" || mode === "single-loop") {
    return tracks[(nextIndex + tracks.length) % tracks.length];
  }

  return undefined;
}

export function createShuffleBag(
  playlist: Playlist,
  random: () => number = Math.random,
): ShuffleBagState {
  return {
    playlistId: playlist.id,
    pendingTrackIds: shuffleTrackIds(playlist, random),
    consumedTrackIds: [],
  };
}

/**
 * Align a saved bag with the current playlist. Existing pending order is stable
 * across playlist reordering; new Track IDs get one random position in the bag.
 */
export function reconcileShuffleBag(
  bag: ShuffleBagState | undefined,
  playlist: Playlist,
  random: () => number = Math.random,
): ShuffleBagState | undefined {
  if (!bag || bag.playlistId !== playlist.id) {
    return undefined;
  }

  const playlistIds = uniqueTrackIds(playlist);
  const validIds = new Set(playlistIds);
  const consumedTrackIds = uniqueIds(bag.consumedTrackIds).filter((id) =>
    validIds.has(id),
  );
  const consumedIds = new Set(consumedTrackIds);
  const pendingTrackIds = uniqueIds(bag.pendingTrackIds).filter(
    (id) => validIds.has(id) && !consumedIds.has(id),
  );
  const knownIds = new Set([...consumedTrackIds, ...pendingTrackIds]);

  for (const id of playlistIds) {
    if (knownIds.has(id)) {
      continue;
    }

    const insertionIndex = randomIndex(pendingTrackIds.length + 1, random);
    pendingTrackIds.splice(insertionIndex, 0, id);
    knownIds.add(id);
  }

  if (
    sameIds(consumedTrackIds, bag.consumedTrackIds) &&
    sameIds(pendingTrackIds, bag.pendingTrackIds)
  ) {
    return bag;
  }

  return { ...bag, consumedTrackIds, pendingTrackIds };
}

/** Consume a pending entry once. Replaying a consumed entry leaves the round intact. */
export function consumeShuffleTrack(
  bag: ShuffleBagState,
  trackId: string,
): ShuffleBagState {
  if (!bag.pendingTrackIds.includes(trackId)) {
    return bag;
  }

  return {
    ...bag,
    pendingTrackIds: bag.pendingTrackIds.filter((id) => id !== trackId),
    consumedTrackIds: [...bag.consumedTrackIds, trackId],
  };
}

export function takeNextShuffleTrack(
  playlist: Playlist,
  bag: ShuffleBagState | undefined,
  previousTrackId?: string,
  random: () => number = Math.random,
): { bag: ShuffleBagState; track?: Track } {
  const trackIds = uniqueTrackIds(playlist);
  if (trackIds.length === 0) {
    return {
      bag: {
        playlistId: playlist.id,
        pendingTrackIds: [],
        consumedTrackIds: [],
      },
    };
  }

  let nextBag = reconcileShuffleBag(bag, playlist, random);
  if (!nextBag) {
    nextBag = createShuffleBag(playlist, random);
  }

  if (nextBag.pendingTrackIds.length === 0) {
    nextBag = {
      playlistId: playlist.id,
      pendingTrackIds: shuffleTrackIds(playlist, random, previousTrackId),
      consumedTrackIds: [],
    };
  }

  const trackId = nextBag.pendingTrackIds[0];
  if (!trackId) {
    return { bag: nextBag };
  }

  const track = playlist.tracks.find((item) => item.id === trackId);
  return {
    bag: consumeShuffleTrack(nextBag, trackId),
    track,
  };
}

function shuffleTrackIds(
  playlist: Playlist,
  random: () => number,
  avoidFirstId?: string,
): string[] {
  const ids = uniqueTrackIds(playlist);

  for (let index = ids.length - 1; index > 0; index -= 1) {
    const swapIndex = randomIndex(index + 1, random);
    [ids[index], ids[swapIndex]] = [ids[swapIndex], ids[index]];
  }

  if (ids.length > 1 && ids[0] === avoidFirstId) {
    const swapIndex = 1 + randomIndex(ids.length - 1, random);
    [ids[0], ids[swapIndex]] = [ids[swapIndex], ids[0]];
  }

  return ids;
}

function uniqueTrackIds(playlist: Playlist): string[] {
  return [...new Set(playlist.tracks.map((track) => track.id))];
}

function uniqueIds(ids: readonly string[]): string[] {
  return [...new Set(ids)];
}

function randomIndex(length: number, random: () => number): number {
  return Math.min(length - 1, Math.max(0, Math.floor(random() * length)));
}

function sameIds(left: readonly string[], right: readonly string[]): boolean {
  return (
    left.length === right.length &&
    left.every((id, index) => id === right[index])
  );
}
