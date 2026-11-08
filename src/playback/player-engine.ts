import { effect, signal } from "@preact/signals";
import type { AppStore } from "../app/store";
import {
  getBvid,
  getPageNumber,
  readCurrentVideoMetadata,
} from "../bili/metadata";
import { MediaLocator, type MediaChangeReason } from "../bili/media-locator";
import { isPlaybackPage } from "../bili/page-route";
import { VideoCoverCache } from "../bili/video-cover";
import { clamp } from "../core/time";
import type {
  NowPlayingState,
  PlayMode,
  PlaybackContext,
  PlaybackSession,
  RuntimePlayerState,
  Track,
} from "../core/types";
import { nowPlayingEquals, resolveNowPlaying } from "./now-playing";
import { selectAdjacentTrack } from "./queue";

const INITIAL_NOW_PLAYING_STATE: NowPlayingState = {
  title: "未连接到 Bilibili 播放器",
  startTime: 0,
  storedDuration: 0,
};

const INITIAL_RUNTIME_STATE: RuntimePlayerState = {
  mediaReady: false,
  playing: false,
  currentTime: 0,
  duration: 0,
  volume: 1,
  muted: false,
  playbackContext: "page",
  nowPlaying: INITIAL_NOW_PLAYING_STATE,
  requiresInteraction: false,
};

export class PlayerEngine {
  readonly state = signal<RuntimePlayerState>(INITIAL_RUNTIME_STATE);

  private media: HTMLMediaElement | null = null;
  private mediaEvents?: AbortController;
  private positionSavedAt = 0;
  private segmentAdvancing = false;
  private previousSession?: PlaybackSession;
  private stopStoreObservation?: () => void;
  private metadataTimer?: number;
  private coverRequestedFor?: string;
  private coverAbort?: AbortController;
  private readonly covers = new VideoCoverCache();
  private readonly locator: MediaLocator;

  constructor(private readonly store: AppStore) {
    this.locator = new MediaLocator((media, reason) =>
      this.handleMediaChange(media, reason),
    );
  }

  start(): void {
    this.store.start();
    // 运行时状态里只有音量没有别的来源：没有媒体时 `syncRuntime()` 直接返回，
    // 所以必须先把已存音量播种进来，否则「等待播放器」的页面一开始就显示
    // `INITIAL_RUNTIME_STATE` 的 1，与真实音量不一致。
    this.state.value = {
      ...this.state.peek(),
      volume: this.store.data.peek().volume,
    };
    // 先定上下文并补回 URL 标记，再启动媒体定位：媒体一出现就会触发续播，
    // 而续播会消费 `resumeRequested`——标记必须在它被消费之前补上。
    this.syncPlaylistContext();
    this.previousSession = this.store.session.peek();
    this.stopStoreObservation = effect(() => {
      const data = this.store.data.value;
      const session = this.store.session.value;
      const previousSession = this.previousSession;
      this.previousSession = session;

      if (!previousSession || !this.isPlaylistContext()) {
        return;
      }

      const activePlaylistChanged =
        previousSession.activePlaylistId !== session.activePlaylistId;
      const previousTrackId = previousSession.playback.trackId;
      const currentTrackRemoved = Boolean(
        previousTrackId &&
        !data.playlists.some((playlist) =>
          playlist.tracks.some((track) => track.id === previousTrackId),
        ),
      );

      if (activePlaylistChanged || currentTrackRemoved) {
        this.exitPlaylistPlayback();
      }
    });
    this.locator.start();
    this.reconcilePage();
    // B 站同文档跳转会先改 URL、后渲染标题，单次读取必然存在竞态，
    // 因此每秒做一次幂等校正，让页面元数据自行收敛。
    this.metadataTimer = window.setInterval(() => this.reconcilePage(), 1_000);
    this.installMediaSessionHandlers();
    window.addEventListener("pagehide", this.savePosition);
    window.addEventListener("pageshow", this.handlePageShow);
  }

  stop(): void {
    this.savePosition();
    if (this.metadataTimer !== undefined) {
      window.clearInterval(this.metadataTimer);
      this.metadataTimer = undefined;
    }
    window.removeEventListener("pageshow", this.handlePageShow);
    this.coverAbort?.abort();
    this.coverAbort = undefined;
    this.coverRequestedFor = undefined;
    this.stopStoreObservation?.();
    this.stopStoreObservation = undefined;
    this.previousSession = undefined;
    this.mediaEvents?.abort();
    this.locator.stop();
    this.store.stop();
    window.removeEventListener("pagehide", this.savePosition);
  }

  get currentMedia(): HTMLMediaElement | null {
    return this.media;
  }

  async togglePlayback(): Promise<void> {
    if (!this.media) {
      this.setMessage("尚未找到 Bilibili 播放器");
      return;
    }

    if (!this.media.paused) {
      this.media.pause();
      return;
    }

    const session = this.store.session.peek();
    const track = this.store.findTrack(session.playback.trackId);
    if (
      this.isPlaylistContext() &&
      session.playback.resumeRequested &&
      track &&
      !this.isCurrentPage(track)
    ) {
      this.playTrack(track);
      return;
    }

    await this.tryPlay();
  }

  seek(time: number): void {
    if (!this.media || !Number.isFinite(this.media.duration)) {
      return;
    }

    this.media.currentTime = clamp(time, 0, this.media.duration);
    this.syncRuntime();
  }

  /**
   * 设置音量。
   *
   * 有媒体时 `media.volume` 会触发 `volumechange`，`syncRuntime()` 顺手把值抄回
   * 运行时状态；但**没有媒体时没有任何事件**，受控的音量条会继续读旧值，把用户
   * 拖出来的位置覆盖回去（表现为「拖了没反应，音量却真的改了」）。所以这里无条件
   * 写一次状态，让运行时状态自己成为权威来源，而不是等媒体事件反推。
   */
  setVolume(volume: number): void {
    const normalized = clamp(volume, 0, 1);
    this.store.setVolume(normalized);
    if (this.media) {
      this.media.volume = normalized;
      this.media.muted = false;
    }
    this.state.value = {
      ...this.state.peek(),
      volume: normalized,
      muted: false,
    };
  }

  /**
   * 切换静音。
   *
   * 有媒体时交给媒体自己的 `muted`，由 `volumechange` 回写状态；没有媒体时没有
   * 可改的对象，但静音意图要留在运行时状态里，至少让按钮有反馈，并在
   * `bindMedia()` 绑到媒体时补上（见该方法的 `muted` 处理）。
   */
  toggleMute(): void {
    if (this.media) {
      this.media.muted = !this.media.muted;
      return;
    }

    this.state.value = {
      ...this.state.peek(),
      muted: !this.state.peek().muted,
    };
  }

  setPlayMode(mode: PlayMode): void {
    this.store.setPlayMode(mode);
  }

  exitPlaylistPlayback(): void {
    if (this.store.session.peek().playback.resumeRequested) {
      this.store.consumeResumeRequest();
    }
    this.exitPlaylistContext();
  }

  playTrack(track: Track): void {
    this.store.requestTrack(track);
    this.setPlaybackContext("playlist");

    if (!this.isCurrentPage(track)) {
      location.assign(buildTrackUrl(track));
      return;
    }

    this.setPlaylistRouteMarker(true);
    this.refreshNowPlaying();
    void this.resumeRequestedTrack();
  }

  next(automatic = false): void {
    const data = this.store.data.peek();
    const session = this.store.session.peek();
    const playlist = data.playlists.find(
      (item) => item.id === session.playback.playlistId,
    );
    const track = selectAdjacentTrack(
      playlist,
      session.playback.trackId,
      session.playMode,
      { direction: 1, automatic },
    );

    if (!track) {
      if (automatic) {
        this.media?.pause();
        this.exitPlaylistContext();
      }
      return;
    }

    this.playTrack(track);
  }

  previous(): void {
    const data = this.store.data.peek();
    const session = this.store.session.peek();
    const playlist = data.playlists.find(
      (item) => item.id === session.playback.playlistId,
    );
    const track = selectAdjacentTrack(
      playlist,
      session.playback.trackId,
      session.playMode,
      { direction: -1 },
    );

    if (track) {
      this.playTrack(track);
    }
  }

  private handleMediaChange(
    media: HTMLMediaElement | null,
    reason: MediaChangeReason,
  ): void {
    // 首页等没有页面播放器的路由不绑定任何媒体：首页卡片鼠标悬停会动态插入一个
    // **正在播放的预览 <video>**，一旦绑定，进度条、播放键与「将当前视频添加到歌单」
    // 都会指到这个 248×140 的预览上（它没有 bvid，根本不该被当成"当前视频"）。
    // 路由切回视频页时 MediaLocator 会带着候选媒体再通知一次，届时常规路径会重新绑定。
    if (!isPlaybackPage()) {
      if (this.media) {
        this.bindMedia(null);
      }

      if (reason === "route") {
        this.reconcilePage();
      }

      return;
    }

    if (media !== this.media) {
      this.bindMedia(media);
    }

    if (reason === "route") {
      this.reconcilePage();
    }

    if (
      media &&
      this.isPlaylistContext() &&
      this.store.session.peek().playback.resumeRequested
    ) {
      void this.resumeRequestedTrack();
    }
  }

  private bindMedia(media: HTMLMediaElement | null): void {
    this.mediaEvents?.abort();
    this.mediaEvents = undefined;
    this.media = media;

    if (!media) {
      const playbackContext = this.state.peek().playbackContext;
      this.state.value = {
        ...INITIAL_RUNTIME_STATE,
        volume: this.store.data.peek().volume,
        // 静音是「本标签页的用户意图」，媒体消失后仍然保留，等下一个媒体绑上来再应用。
        muted: this.state.peek().muted,
        playbackContext,
      };
      return;
    }

    media.volume = this.store.data.peek().volume;
    // 只在用户确实静音过时才接管媒体的 muted；否则保留媒体自己的状态，
    // 由随后的 `syncRuntime()` 读回真实值，避免覆盖 B 站播放器的初始静音设置。
    if (this.state.peek().muted) {
      media.muted = true;
    }
    const controller = new AbortController();
    const options = { signal: controller.signal };
    this.mediaEvents = controller;

    media.addEventListener("play", this.handlePlay, options);
    media.addEventListener("pause", this.syncRuntime, options);
    media.addEventListener("timeupdate", this.handleTimeUpdate, options);
    media.addEventListener(
      "durationchange",
      this.handleDurationChange,
      options,
    );
    media.addEventListener(
      "loadedmetadata",
      this.handleLoadedMetadata,
      options,
    );
    media.addEventListener("volumechange", this.syncRuntime, options);
    media.addEventListener("ended", this.handleEnded, options);

    this.refreshNowPlaying();
    this.syncRuntime();
  }

  private readonly handlePlay = (): void => {
    this.refreshNowPlaying();
    this.state.value = {
      ...this.state.peek(),
      playing: true,
      requiresInteraction: false,
      message: undefined,
    };
    this.updateMediaSession();
  };

  private readonly handleTimeUpdate = (): void => {
    this.syncRuntime();

    const track = this.getActiveTrack();
    if (
      track?.endTime !== undefined &&
      this.media &&
      this.media.currentTime >= track.endTime - 0.15 &&
      !this.segmentAdvancing
    ) {
      this.segmentAdvancing = true;
      this.next(true);
      window.setTimeout(() => {
        this.segmentAdvancing = false;
      }, 500);
      return;
    }

    if (this.media && Date.now() - this.positionSavedAt >= 10_000 && track) {
      this.positionSavedAt = Date.now();
      this.store.savePosition(this.media.currentTime);
    }
  };

  private readonly handleLoadedMetadata = (): void => {
    this.syncRuntime();
    this.refreshNowPlaying();
    if (
      this.isPlaylistContext() &&
      this.store.session.peek().playback.resumeRequested
    ) {
      void this.resumeRequestedTrack();
    }
  };

  /** durationchange 与新视频数据到达基本同步，是页面元数据最容易变新的时刻之一。 */
  private readonly handleDurationChange = (): void => {
    this.syncRuntime();
    this.refreshNowPlaying();
  };

  /** 从 BFCache 恢复时页面不会重新初始化，补一次校正。 */
  private readonly handlePageShow = (event: PageTransitionEvent): void => {
    if (event.persisted) {
      this.reconcilePage();
    }
  };

  private readonly handleEnded = (): void => {
    if (this.getActiveTrack()) {
      this.next(true);
    }
  };

  private readonly syncRuntime = (): void => {
    if (!this.media) {
      return;
    }

    this.state.value = {
      ...this.state.peek(),
      mediaReady: this.media.readyState > 0,
      playing: !this.media.paused,
      currentTime: this.media.currentTime || 0,
      duration: Number.isFinite(this.media.duration) ? this.media.duration : 0,
      volume: this.media.volume,
      muted: this.media.muted,
    };

    this.updateMediaPosition();
  };

  private async resumeRequestedTrack(): Promise<void> {
    const media = this.media;
    const session = this.store.session.peek();
    const track = this.store.findTrack(session.playback.trackId);
    if (
      !this.isPlaylistContext() ||
      !media ||
      !track ||
      !this.isCurrentPage(track)
    ) {
      return;
    }

    if (media.readyState === 0) {
      return;
    }

    const resumeTime =
      session.playback.currentTime >= track.startTime &&
      (track.endTime === undefined ||
        session.playback.currentTime < track.endTime)
        ? session.playback.currentTime
        : track.startTime;

    media.currentTime = clamp(
      resumeTime,
      0,
      Number.isFinite(media.duration) ? media.duration : resumeTime,
    );
    this.refreshNowPlaying();
    this.store.consumeResumeRequest();
    await this.tryPlay();
  }

  private async tryPlay(): Promise<void> {
    if (!this.media) {
      return;
    }

    try {
      await this.media.play();
      this.state.value = {
        ...this.state.peek(),
        requiresInteraction: false,
        message: undefined,
      };
    } catch {
      this.state.value = {
        ...this.state.peek(),
        requiresInteraction: true,
        message: "浏览器阻止了自动播放，请点击播放按钮继续",
      };
    }
  }

  /**
   * 幂等校正：把播放上下文与页面元数据对齐到当前 URL 和 DOM。
   * 会被 route 事件、媒体事件与每秒定时器反复调用，因此不能有副作用累积。
   */
  private reconcilePage(): void {
    this.syncPlaylistContext();
    this.refreshNowPlaying();
  }

  /**
   * 同步「是否在歌单播放里」并补回 URL 标记。
   *
   * 补标记是幂等的：只加 `bili_music=1`，不动路径与 `bvid`。必须有这一步，因为
   * B 站把 `/video/BV…?bili_music=1` 客户端重定向成 `/festival/…?bvid=…` 时可能丢掉
   * 查询参数；恢复标记后，刷新页面或下一次 SPA 跳转仍能识别为歌单播放。
   */
  private syncPlaylistContext(): void {
    const inPlaylistContext = this.shouldUsePlaylistContext();
    this.setPlaybackContext(inPlaylistContext ? "playlist" : "page");

    if (inPlaylistContext) {
      this.setPlaylistRouteMarker(true);
    }
  }

  /** 读取页面信息并合成面板条目；结果没变就不写状态、不重建 MediaMetadata。 */
  private refreshNowPlaying(): void {
    const metadata = readCurrentVideoMetadata();
    this.ensurePageCover(metadata?.bvid);

    const next = resolveNowPlaying({
      track: this.getActiveTrack(),
      metadata,
      pageCover: metadata ? this.covers.peek(metadata.bvid) : undefined,
    });

    if (nowPlayingEquals(this.state.peek().nowPlaying, next)) {
      return;
    }

    this.state.value = { ...this.state.peek(), nowPlaying: next };
    this.updateMediaSession();
  }

  /**
   * 页面封面来自 view 接口而不是 `og:image`：后者是首屏 SSR 写入的，
   * B 站同文档换视频时不保证跟着更新。拿不到就继续用页面上的封面。
   */
  private ensurePageCover(bvid: string | undefined): void {
    if (
      !bvid ||
      bvid === this.coverRequestedFor ||
      this.covers.peek(bvid) !== undefined
    ) {
      return;
    }

    this.coverRequestedFor = bvid;
    this.coverAbort?.abort();
    const controller = new AbortController();
    this.coverAbort = controller;

    void this.covers
      .resolve(bvid, controller.signal)
      .then((cover) => {
        // 慢响应可能晚于下一次跳转返回，只对仍然匹配的页面生效
        if (cover && getBvid() === bvid) {
          this.refreshNowPlaying();
        }
      })
      .finally(() => {
        if (this.coverRequestedFor === bvid) {
          this.coverRequestedFor = undefined;
        }
      });
  }

  private getActiveTrack(): Track | undefined {
    if (!this.isPlaylistContext()) {
      return undefined;
    }

    const track = this.store.findTrack(
      this.store.session.peek().playback.trackId,
    );
    return track && this.isCurrentPage(track) ? track : undefined;
  }

  private isPlaylistContext(): boolean {
    return this.state.peek().playbackContext === "playlist";
  }

  private shouldUsePlaylistContext(): boolean {
    const track = this.store.findTrack(
      this.store.session.peek().playback.trackId,
    );
    if (!track || !this.isCurrentPage(track)) {
      return false;
    }

    // 已经在歌单播放里就保持住：续播完成会清掉 `resumeRequested`，而 B 站改 URL 时
    // 也可能把标记弄丢，两者都不能让上下文在恢复成功的下一秒退回普通播放。
    // 只有「当前曲目不再匹配本页」或用户主动退出歌单播放才会回到 page。
    if (this.isPlaylistContext()) {
      return true;
    }

    if (hasPlaylistRouteMarker()) {
      return true;
    }

    // 没有标记，但会话里还留着「待恢复」请求：说明这次页面加载就是为了播放这首歌
    // 而跳转过来的。只认「请求还没被消费」的这一瞬间，普通访问（`resumeRequested: false`）
    // 不会被误劫持成歌单播放。
    return this.store.session.peek().playback.resumeRequested;
  }

  private setPlaybackContext(playbackContext: PlaybackContext): void {
    if (this.state.peek().playbackContext === playbackContext) {
      return;
    }

    this.state.value = {
      ...this.state.peek(),
      playbackContext,
    };
  }

  private exitPlaylistContext(): void {
    this.setPlaybackContext("page");
    this.setPlaylistRouteMarker(false);
    this.refreshNowPlaying();
  }

  private setPlaylistRouteMarker(enabled: boolean): void {
    const url = new URL(location.href);
    if (enabled) {
      url.searchParams.set("bili_music", "1");
    } else {
      url.searchParams.delete("bili_music");
    }

    if (url.href !== location.href) {
      history.replaceState(history.state, "", url);
    }
  }

  private isCurrentPage(track: Track): boolean {
    return (
      getBvid()?.toLowerCase() === track.bvid.toLowerCase() &&
      (track.page ?? 1) === (getPageNumber() ?? 1)
    );
  }

  private setMessage(message: string): void {
    this.state.value = { ...this.state.peek(), message };
  }

  private readonly savePosition = (): void => {
    if (this.media && this.getActiveTrack()) {
      this.store.savePosition(this.media.currentTime);
    }
  };

  private installMediaSessionHandlers(): void {
    if (!("mediaSession" in navigator)) {
      return;
    }

    const handlers: Partial<
      Record<MediaSessionAction, MediaSessionActionHandler>
    > = {
      play: () => void this.togglePlayback(),
      pause: () => this.media?.pause(),
      previoustrack: () => this.previous(),
      nexttrack: () => this.next(),
      seekto: (details) => {
        if (details.seekTime !== undefined) {
          this.seek(details.seekTime);
        }
      },
      seekbackward: (details) =>
        this.seek((this.media?.currentTime ?? 0) - (details.seekOffset ?? 10)),
      seekforward: (details) =>
        this.seek((this.media?.currentTime ?? 0) + (details.seekOffset ?? 10)),
    };

    for (const [action, handler] of Object.entries(handlers)) {
      try {
        navigator.mediaSession.setActionHandler(
          action as MediaSessionAction,
          handler ?? null,
        );
      } catch {
        // Older browsers expose Media Session with a smaller action set.
      }
    }
  }

  private updateMediaSession(): void {
    if (!("mediaSession" in navigator)) {
      return;
    }

    const { nowPlaying } = this.state.peek();

    navigator.mediaSession.metadata = new MediaMetadata({
      title: nowPlaying.title,
      artist: nowPlaying.uploader ?? "Bilibili",
      album: "Bilibili Music Player",
      artwork: nowPlaying.cover
        ? [{ src: nowPlaying.cover, sizes: "512x512", type: "image/jpeg" }]
        : [],
    });
  }

  private updateMediaPosition(): void {
    if (
      !("mediaSession" in navigator) ||
      !this.media ||
      !Number.isFinite(this.media.duration) ||
      this.media.duration <= 0
    ) {
      return;
    }

    try {
      navigator.mediaSession.setPositionState({
        duration: this.media.duration,
        playbackRate: this.media.playbackRate,
        position: clamp(this.media.currentTime, 0, this.media.duration),
      });
    } catch {
      // Position reporting is optional and may reject transient media state.
    }
  }
}

function buildTrackUrl(track: Track): string {
  const url = new URL(`/video/${track.bvid}/`, location.origin);
  if (track.page && track.page > 1) {
    url.searchParams.set("p", String(track.page));
  }
  url.searchParams.set("bili_music", "1");
  return url.href;
}

function hasPlaylistRouteMarker(url = location.href): boolean {
  return new URL(url).searchParams.get("bili_music") === "1";
}
