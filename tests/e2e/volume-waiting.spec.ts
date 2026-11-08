import { expect, test, type Page } from "@playwright/test";
import type { AppData } from "../../src/core/types";
import { injectBuiltUserscript } from "../helpers/userscript";

/*
 * 「等待播放器」状态下的音量交互。
 *
 * 回归背景：音量条是受控输入，显示值来自 `engine.state.volume`，而这个字段原本
 * 只能由媒体元素的 `volumechange` 事件反推（`syncRuntime()` 在没有媒体时直接返回）。
 * 于是在媒体还没绑定（首页、视频页 `<video>` 尚未插入、站内切换的空档）时拖动音量，
 * 值虽然写进了 `AppData`，运行时状态却还是旧的，受控输入会在下一次渲染把滑块弹回
 * 原位——用户看到「拖了没反应」，但实际音量确实改了。
 *
 * 这里用真实键盘/鼠标事件覆盖这条路径（合成 `dispatchEvent` 复现不出 Preact 的
 * 受控值回写时序），并顺带钉住三件事：
 *  1. 没有媒体时滑块显示的是已存音量，而不是初始值 1；
 *  2. 没有媒体时拖动，滑块与存储保持同步；
 *  3. 媒体之后才绑定时，`media.volume` / `media.muted` 用的是等待期间设的值。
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
        GM_getValue(name: string, fallback?: unknown) {
          const raw = localStorage.getItem(`${prefix}${name}`);
          return raw === null ? fallback : JSON.parse(raw);
        },
        GM_setValue(name: string, value: unknown) {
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

test("shows the persisted volume before any media is bound", async ({
  page,
}) => {
  await openPage(page, HOME_URL, HOME_BODY);

  // 没有媒体时状态没有 `volumechange` 来源，必须在启动时用已存音量播种。
  await expect(panel(page)).toContainText("等待播放器");
  await expect(volumeSlider(page)).toHaveValue(String(INITIAL_VOLUME));
  expect(await readStoredVolume(page)).toBe(INITIAL_VOLUME);
});

test("keeps the slider and the stored volume in sync while waiting", async ({
  page,
}) => {
  await openPage(page, HOME_URL, HOME_BODY);

  await volumeSlider(page).focus();

  // Home → 最小值 0，这是确定值，不受滑块几何宽影响。
  await page.keyboard.press("Home");
  await expect(volumeSlider(page)).toHaveValue("0");
  await expect.poll(() => readStoredVolume(page)).toBe(0);

  // End → 最大值 1。
  await page.keyboard.press("End");
  await expect(volumeSlider(page)).toHaveValue("1");
  await expect.poll(() => readStoredVolume(page)).toBe(1);

  // 再按一次左方向键 → 0.99；受控输入若还用旧值就会弹回 1。
  await page.keyboard.press("ArrowLeft");
  await expect(volumeSlider(page)).toHaveValue("0.99");
  await expect.poll(() => readStoredVolume(page)).toBe(0.99);
});

test("keeps the slider in sync during a real mouse drag while waiting", async ({
  page,
}) => {
  await openPage(page, HOME_URL, HOME_BODY);

  const box = (await volumeSlider(page).boundingBox())!;
  // 从滑块右端拖到左端：结束后读取实际值，断言滑块与存储一致且确实变了。
  await page.mouse.move(box.x + box.width * 0.9, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.15, box.y + box.height / 2);
  await page.mouse.up();

  await expect
    .poll(async () => {
      const sliderValue = await volumeSlider(page).inputValue();
      return { sliderValue, stored: await readStoredVolume(page) };
    })
    .toEqual({
      sliderValue: await volumeSlider(page).inputValue(),
      stored: Number(await volumeSlider(page).inputValue()),
    });
  await expect(volumeSlider(page)).not.toHaveValue(String(INITIAL_VOLUME));
});

test("applies the waiting-state volume when the media appears later", async ({
  page,
}) => {
  await openPage(page, WAITING_VIDEO_URL, WAITING_VIDEO_BODY);

  // 等待状态下把音量拉到 0。
  await volumeSlider(page).focus();
  await page.keyboard.press("Home");
  await expect(volumeSlider(page)).toHaveValue("0");
  await expect.poll(() => readStoredVolume(page)).toBe(0);

  // 模拟 B 站播放器插入 <video>：绑定时应把已存音量应用到新媒体上。
  await page.evaluate(() => {
    const media = document.createElement("video");
    media.id = "late-media";
    document.body.append(media);
  });

  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (document.querySelector("#late-media") as HTMLVideoElement).volume,
      ),
    )
    .toBe(0);
  await expect(volumeSlider(page)).toHaveValue("0");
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
  await expect(volumeSlider(page)).toHaveValue(String(INITIAL_VOLUME));
});

test("applies the waiting-state mute when the media appears later", async ({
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
    document.body.append(media);
  });

  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (document.querySelector("#muted-media") as HTMLVideoElement).muted,
      ),
    )
    .toBe(true);
  await expect(volumeSlider(page)).toHaveValue("0");
});
