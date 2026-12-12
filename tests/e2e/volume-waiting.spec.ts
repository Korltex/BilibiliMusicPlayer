import { expect, test, type Page } from "@playwright/test";
import type { AppData } from "../../src/core/types";
import { injectBuiltUserscript } from "../helpers/userscript";

/*
 * 音量交互只控制当前媒体，媒体/标签页间的音量继承由 Bilibili 网页决定。
 * 无媒体时允许控件有临时反馈，但不能写入共享存储或应用到之后出现的媒体。
 */

const HOME_URL = "https://www.bilibili.com/";
const WAITING_VIDEO_URL = "https://www.bilibili.com/video/BV1VolumeWaiting/";
const DATA_KEY = "bilibili-music-player:data";
const INITIAL_VOLUME = 0.4;

const HOME_BODY = `<!doctype html>
  <html>
    <head><title>哔哩哔哩 (゜-゜)つロ 干杯~-bilibili</title></head>
    <body><div id="app"></div></body>
  </html>`;

// 视频页但**没有任何 `<video>`**：模拟 B 站播放器尚未插入播放器的「等待」窗口。
const WAITING_VIDEO_BODY = `<!doctype html>
  <html>
    <head><title>音量等待测试_哔哩哔哩_bilibili</title></head>
    <body>
      <h1 class="video-title" title="音量等待测试">音量等待测试</h1>
      <a class="up-name">音量作者</a>
    </body>
  </html>`;

function createData(): AppData {
  return {
    version: 1,
    playlists: [
      {
        id: "playlist-volume",
        name: "音量歌单",
        tracks: [],
        createdAt: 1,
        updatedAt: 1,
      },
    ],
    activePlaylistId: "playlist-volume",
    playMode: "list-loop",
    volume: INITIAL_VOLUME,
    playback: {
      playlistId: "playlist-volume",
      currentTime: 0,
      resumeRequested: false,
      updatedAt: 1,
    },
  };
}

/** GM 替身：只在键不存在时播种，避免导航后覆盖插件自己的写入。 */
async function installGm(page: Page): Promise<void> {
  await page.addInitScript(
    ({ data, key }) => {
      const prefix = "__bili_music__:";
      if (localStorage.getItem(`${prefix}${key}`) === null) {
        localStorage.setItem(`${prefix}${key}`, JSON.stringify(data));
      }

      Object.assign(window, {
        __bmpGmWrites: [] as string[],
        GM_getValue(name: string, fallback?: unknown) {
          const raw = localStorage.getItem(`${prefix}${name}`);
          return raw === null ? fallback : JSON.parse(raw);
        },
        GM_setValue(name: string, value: unknown) {
          const testWindow = window as Window & {
            __bmpGmWrites?: string[];
          };
          testWindow.__bmpGmWrites?.push(name);
          localStorage.setItem(`${prefix}${name}`, JSON.stringify(value));
        },
        GM_addValueChangeListener() {
          return 1;
        },
        GM_removeValueChangeListener() {},
      });
    },
    { data: createData(), key: DATA_KEY },
  );
}

const panel = (page: Page) =>
  page.getByRole("region", { name: "Bilibili 音乐播放器", exact: true });
const volumeSlider = (page: Page) =>
  panel(page).getByRole("slider", { name: "音量" });
const muteButton = (page: Page) =>
  panel(page).getByRole("button", { name: "静音", exact: true });

async function openPage(page: Page, url: string, body: string): Promise<void> {
  await page.route(url, (route) =>
    route.fulfill({ contentType: "text/html; charset=utf-8", body }),
  );
  await installGm(page);
  await page.goto(url);
  await injectBuiltUserscript(page);
  await page.getByRole("button", { name: "打开 Bilibili 音乐播放器" }).click();
  await expect(panel(page)).toBeVisible();
}

async function readStoredVolume(page: Page): Promise<number> {
  return page.evaluate((key) => {
    const raw = localStorage.getItem(`__bili_music__:${key}`);
    return (JSON.parse(raw!) as { volume: number }).volume;
  }, DATA_KEY);
}

async function readGmWrites(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const testWindow = window as Window & { __bmpGmWrites?: string[] };
    return testWindow.__bmpGmWrites ?? [];
  });
}

async function readLocalStorageKeys(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    Array.from({ length: localStorage.length }, (_, index) =>
      localStorage.key(index),
    )
      .filter((key): key is string => key !== null)
      .sort(),
  );
}

test("does not use the persisted volume before any media is bound", async ({
  page,
}) => {
  await openPage(page, HOME_URL, HOME_BODY);

  // 没有媒体时，旧的共享值不是网页当前媒体的音量来源。
  await expect(panel(page)).toContainText("等待播放器");
  await expect(volumeSlider(page)).toHaveValue("1");
  expect(await readStoredVolume(page)).toBe(INITIAL_VOLUME);
});

test("keeps temporary waiting-state feedback without persisting it", async ({
  page,
}) => {
  await openPage(page, HOME_URL, HOME_BODY);
  const writesBefore = await readGmWrites(page);
  const keysBefore = await readLocalStorageKeys(page);

  await volumeSlider(page).focus();

  // Home → 最小值 0，这是确定值，不受滑块几何宽影响。
  await page.keyboard.press("Home");
  await expect(volumeSlider(page)).toHaveValue("0");
  expect(await readStoredVolume(page)).toBe(INITIAL_VOLUME);

  // End → 最大值 1。
  await page.keyboard.press("End");
  await expect(volumeSlider(page)).toHaveValue("1");
  expect(await readStoredVolume(page)).toBe(INITIAL_VOLUME);

  // 再按一次左方向键 → 0.99；受控输入若还用旧值就会弹回 1。
  await page.keyboard.press("ArrowLeft");
  await expect(volumeSlider(page)).toHaveValue("0.99");
  expect(await readStoredVolume(page)).toBe(INITIAL_VOLUME);
  expect(await readGmWrites(page)).toEqual(writesBefore);
  expect(await readLocalStorageKeys(page)).toEqual(keysBefore);
});

test("does not persist a real mouse drag while waiting", async ({ page }) => {
  await openPage(page, HOME_URL, HOME_BODY);

  const box = (await volumeSlider(page).boundingBox())!;
  // 从滑块右端拖到左端：仅有临时 UI 反馈，不产生跨媒体音量偏好。
  await page.mouse.move(box.x + box.width * 0.9, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.15, box.y + box.height / 2);
  await page.mouse.up();

  await expect(volumeSlider(page)).not.toHaveValue("1");
  expect(await readStoredVolume(page)).toBe(INITIAL_VOLUME);
});

test("uses the webpage volume when media appears after a waiting-state edit", async ({
  page,
}) => {
  await openPage(page, WAITING_VIDEO_URL, WAITING_VIDEO_BODY);

  // 等待状态下把音量拉到 0。
  await volumeSlider(page).focus();
  await page.keyboard.press("Home");
  await expect(volumeSlider(page)).toHaveValue("0");
  expect(await readStoredVolume(page)).toBe(INITIAL_VOLUME);

  // 媒体出现前页面上的音量调整不应被排队并覆盖 B 站给新媒体的值。
  await page.evaluate(() => {
    const media = document.createElement("video");
    media.id = "late-media";
    media.volume = 0.63;
    Object.defineProperty(media, "readyState", {
      configurable: true,
      value: 1,
    });
    document.body.append(media);
  });

  await expect(
    panel(page).getByRole("button", { name: "播放", exact: true }),
  ).toBeEnabled();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (document.querySelector("#late-media") as HTMLVideoElement).volume,
      ),
    )
    .toBe(0.63);
  await expect(volumeSlider(page)).toHaveValue("0.63");
});

test("toggles mute before any media is bound", async ({ page }) => {
  await openPage(page, HOME_URL, HOME_BODY);

  await expect(muteButton(page)).toBeVisible();
  await muteButton(page).click();
  await expect(
    panel(page).getByRole("button", { name: "取消静音", exact: true }),
  ).toBeVisible();
  // 静音时滑块按 0 显示（沿用既有语义），但保存的音量不变。
  await expect(volumeSlider(page)).toHaveValue("0");
  expect(await readStoredVolume(page)).toBe(INITIAL_VOLUME);

  await panel(page)
    .getByRole("button", { name: "取消静音", exact: true })
    .click();
  await expect(muteButton(page)).toBeVisible();
  await expect(volumeSlider(page)).toHaveValue("1");
});

test("does not apply a waiting-state mute to media that Bilibili creates later", async ({
  page,
}) => {
  // 必须在播放页：首页故意不绑定任何媒体（悬停预览 <video> 会被误当成当前视频）。
  await openPage(page, WAITING_VIDEO_URL, WAITING_VIDEO_BODY);

  await muteButton(page).click();
  await expect(
    panel(page).getByRole("button", { name: "取消静音", exact: true }),
  ).toBeVisible();

  await page.evaluate(() => {
    const media = document.createElement("video");
    media.id = "muted-media";
    media.volume = 0.68;
    Object.defineProperty(media, "readyState", {
      configurable: true,
      value: 1,
    });
    document.body.append(media);
  });

  await expect(
    panel(page).getByRole("button", { name: "播放", exact: true }),
  ).toBeEnabled();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (document.querySelector("#muted-media") as HTMLVideoElement).muted,
      ),
    )
    .toBe(false);
  await expect(volumeSlider(page)).toHaveValue("0.68");
});

test("uses the webpage media state when a new media element is bound", async ({
  page,
}) => {
  await openPage(page, WAITING_VIDEO_URL, WAITING_VIDEO_BODY);

  await page.evaluate(() => {
    const media = document.createElement("video");
    media.id = "page-controlled-media";
    media.volume = 0.73;
    media.muted = true;
    Object.defineProperty(media, "readyState", {
      configurable: true,
      value: 1,
    });
    document.body.append(media);
  });

  await expect(
    panel(page).getByRole("button", { name: "播放", exact: true }),
  ).toBeEnabled();

  await expect
    .poll(() =>
      page.evaluate(() => {
        const media = document.querySelector(
          "#page-controlled-media",
        ) as HTMLVideoElement;
        return { volume: media.volume, muted: media.muted };
      }),
    )
    .toEqual({ volume: 0.73, muted: true });
  await expect(
    panel(page).getByRole("button", { name: "取消静音", exact: true }),
  ).toBeVisible();
});

test("does not carry the previous media mute state into its replacement", async ({
  page,
}) => {
  await openPage(page, WAITING_VIDEO_URL, WAITING_VIDEO_BODY);

  await page.evaluate(() => {
    const media = document.createElement("video");
    media.id = "previous-media";
    media.volume = 0.73;
    Object.defineProperty(media, "readyState", {
      configurable: true,
      value: 1,
    });
    document.body.append(media);
  });
  await expect(
    panel(page).getByRole("button", { name: "播放", exact: true }),
  ).toBeEnabled();

  await volumeSlider(page).focus();
  await page.keyboard.press("Home");
  await expect(volumeSlider(page)).toHaveValue("0");
  await panel(page).getByRole("button", { name: "静音", exact: true }).click();
  await expect(
    panel(page).getByRole("button", { name: "取消静音", exact: true }),
  ).toBeVisible();

  await page.evaluate(() => {
    document.querySelector("#previous-media")?.remove();
    const media = document.createElement("video");
    media.id = "replacement-media";
    media.volume = 0.62;
    Object.defineProperty(media, "readyState", {
      configurable: true,
      value: 1,
    });
    document.body.append(media);
  });

  await expect(
    panel(page).getByRole("button", { name: "播放", exact: true }),
  ).toBeEnabled();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const media = document.querySelector(
          "#replacement-media",
        ) as HTMLVideoElement;
        return { volume: media.volume, muted: media.muted };
      }),
    )
    .toEqual({ volume: 0.62, muted: false });
  await expect(
    panel(page).getByRole("button", { name: "静音", exact: true }),
  ).toBeVisible();
});

test("volume adjustment does not unmute the current media", async ({
  page,
}) => {
  await openPage(page, WAITING_VIDEO_URL, WAITING_VIDEO_BODY);

  await page.evaluate(() => {
    const media = document.createElement("video");
    media.id = "muted-current-media";
    media.volume = 0.73;
    media.muted = true;
    Object.defineProperty(media, "readyState", {
      configurable: true,
      value: 1,
    });
    document.body.append(media);
  });
  await expect(
    panel(page).getByRole("button", { name: "播放", exact: true }),
  ).toBeEnabled();

  await volumeSlider(page).focus();
  await page.keyboard.press("End");

  await expect
    .poll(() =>
      page.locator("#muted-current-media").evaluate((media) => ({
        volume: (media as HTMLVideoElement).volume,
        muted: (media as HTMLVideoElement).muted,
      })),
    )
    .toEqual({ volume: 1, muted: true });
  await expect(
    panel(page).getByRole("button", { name: "取消静音", exact: true }),
  ).toBeVisible();
  expect(await readStoredVolume(page)).toBe(INITIAL_VOLUME);
});

test("follows volume and mute changes made by the webpage player", async ({
  page,
}) => {
  await openPage(page, WAITING_VIDEO_URL, WAITING_VIDEO_BODY);

  await page.evaluate(() => {
    const media = document.createElement("video");
    media.id = "native-controls-media";
    media.volume = 0.73;
    Object.defineProperty(media, "readyState", {
      configurable: true,
      value: 1,
    });
    document.body.append(media);
  });
  await expect(
    panel(page).getByRole("button", { name: "播放", exact: true }),
  ).toBeEnabled();
  await expect(volumeSlider(page)).toHaveValue("0.73");

  await page.locator("#native-controls-media").evaluate((element) => {
    const media = element as HTMLVideoElement;
    media.volume = 0.28;
    media.dispatchEvent(new Event("volumechange"));
    media.muted = true;
    media.dispatchEvent(new Event("volumechange"));
  });

  await expect(volumeSlider(page)).toHaveValue("0");
  await expect(
    panel(page).getByRole("button", { name: "取消静音", exact: true }),
  ).toBeVisible();

  await page.locator("#native-controls-media").evaluate((element) => {
    const media = element as HTMLVideoElement;
    media.muted = false;
    media.dispatchEvent(new Event("volumechange"));
  });

  await expect(volumeSlider(page)).toHaveValue("0.28");
  await expect(muteButton(page)).toBeVisible();
});

test("does not rewrite old volume during webpage recovery and media replacement", async ({
  page,
}) => {
  await openPage(page, WAITING_VIDEO_URL, WAITING_VIDEO_BODY);

  await page.evaluate(() => {
    const media = document.createElement("video");
    media.id = "recovery-old-media";
    media.volume = 0.73;
    Object.defineProperty(media, "readyState", {
      configurable: true,
      value: 1,
    });
    document.body.append(media);
  });
  await expect(
    panel(page).getByRole("button", { name: "播放", exact: true }),
  ).toBeEnabled();

  await volumeSlider(page).focus();
  await page.keyboard.press("Home");
  await panel(page).getByRole("button", { name: "静音", exact: true }).click();

  await page.evaluate(async () => {
    const oldMedia = document.querySelector(
      "#recovery-old-media",
    ) as HTMLVideoElement;
    oldMedia.muted = true;
    oldMedia.dispatchEvent(new Event("volumechange"));
    await new Promise((resolve) => window.setTimeout(resolve, 20));
    oldMedia.muted = false;
    oldMedia.dispatchEvent(new Event("volumechange"));

    const writes = { volume: 0, muted: 0 };
    const media = document.createElement("video");
    media.id = "recovery-new-media";
    let volume = 0.62;
    let muted = true;
    Object.defineProperties(media, {
      readyState: { configurable: true, value: 1 },
      volume: {
        configurable: true,
        get: () => volume,
        set: (value: number) => {
          writes.volume += 1;
          volume = value;
          media.dispatchEvent(new Event("volumechange"));
        },
      },
      muted: {
        configurable: true,
        get: () => muted,
        set: (value: boolean) => {
          writes.muted += 1;
          muted = value;
          media.dispatchEvent(new Event("volumechange"));
        },
      },
    });
    oldMedia.remove();
    document.body.append(media);
    window.dispatchEvent(
      new PageTransitionEvent("pageshow", { persisted: true }),
    );

    // Bilibili's restore flow briefly mutes and then restores the new media.
    await new Promise((resolve) => window.setTimeout(resolve, 30));
    media.muted = false;
    (window as Window & { recoveryWrites?: typeof writes }).recoveryWrites =
      writes;
    await new Promise((resolve) => window.setTimeout(resolve, 80));
  });

  await expect
    .poll(() =>
      page.locator("#recovery-new-media").evaluate((element) => ({
        volume: (element as HTMLVideoElement).volume,
        muted: (element as HTMLVideoElement).muted,
      })),
    )
    .toEqual({ volume: 0.62, muted: false });
  await expect(volumeSlider(page)).toHaveValue("0.62");
  await expect(muteButton(page)).toBeVisible();
  const writes = await page.evaluate(
    () => (window as Window & { recoveryWrites?: unknown }).recoveryWrites,
  );
  expect(writes).toEqual({ volume: 0, muted: 1 });
});

test("plugin volume controls affect the current media without persisting a preference", async ({
  page,
}) => {
  await openPage(page, WAITING_VIDEO_URL, WAITING_VIDEO_BODY);

  await page.evaluate(() => {
    const media = document.createElement("video");
    media.id = "current-media";
    media.volume = 0.73;
    Object.defineProperty(media, "readyState", {
      configurable: true,
      value: 1,
    });
    document.body.append(media);
  });
  await expect(
    panel(page).getByRole("button", { name: "播放", exact: true }),
  ).toBeEnabled();
  await expect(volumeSlider(page)).toHaveValue("0.73");
  const writesBefore = await readGmWrites(page);
  const keysBefore = await readLocalStorageKeys(page);

  await volumeSlider(page).focus();
  await page.keyboard.press("Home");

  await expect(volumeSlider(page)).toHaveValue("0");
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (document.querySelector("#current-media") as HTMLVideoElement).volume,
      ),
    )
    .toBe(0);
  expect(await readStoredVolume(page)).toBe(INITIAL_VOLUME);
  expect(await readGmWrites(page)).toEqual(writesBefore);
  expect(await readLocalStorageKeys(page)).toEqual(keysBefore);
});
