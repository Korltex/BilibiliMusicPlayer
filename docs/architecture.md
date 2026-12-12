# 架构说明

## 设计边界

脚本只控制 Bilibili 页面已有的媒体元素：

```text
HTMLMediaElement.play()
HTMLMediaElement.pause()
HTMLMediaElement.currentTime
HTMLMediaElement.volume
```

它不会主动请求 `playurl`、解析媒体分片或缓存媒体文件。可选纯音频适配层只改写 Bilibili 页面已经取得的播放清单，在存在可用 DASH 音频时移除 `dash.video`；播放仍由 Bilibili 原生播放器完成。

## 模块

```text
src/
├── app/          Preact UI 和应用状态
├── bili/         页面、媒体元素、元数据和纯音频清单适配
├── core/         类型、ID 和时间工具
├── playback/     队列、片段和播放状态机
├── storage/      GM 歌单存储、会话存储和数据迁移
├── entry.tsx     Shadow DOM 挂载入口
└── styles.css    隔离后的播放器样式
```

## 运行流程

```mermaid
flowchart LR
    A["用户脚本启动"] --> K{"纯音频设置"}
    K -- 开启 --> L["安装 __playinfo__ / fetch / XHR 拦截"]
    K -- 关闭 --> B["挂载 Shadow DOM"]
    L --> M{"存在 DASH 音频"}
    M -- 是 --> N["移除 dash.video"]
    M -- 否 --> O["原响应回退正常视频"]
    N --> B
    O --> B
    A --> C["读取 GM 存储"]
    A --> D["MediaLocator 扫描页面"]
    D --> E["绑定当前 HTMLMediaElement"]
    E --> F["PlayerEngine 同步状态"]
    F --> G["Preact 播放器界面"]
    G --> F
    F --> H["歌单与片段控制"]
    H --> I{"歌曲是否在当前 BV"}
    I -- 是 --> E
    I -- 否 --> J["保存恢复请求并导航"]
    J --> A
```

## 页面适配

`MediaLocator` 同时使用：

- `MutationObserver`：发现媒体元素被创建或替换。
- 定时扫描：补偿 Bilibili 内部异步渲染。
- URL 变化检测：识别 SPA 导航和分P切换。

候选媒体元素按照播放状态、就绪状态、时长和可见面积评分，不依赖 Bilibili 私有播放器对象。

页面元数据（标题、UP 主、封面）不依赖单次读取。Bilibili 同文档换视频时会先改 URL、后渲染标题，因此引擎每秒执行一次幂等校正（`PlayerEngine.reconcilePage()`）：重新评估播放上下文并重读页面信息。解析结果与当前状态相同时不写状态、不重建 `MediaMetadata`，所以周期性重读不会造成界面或系统媒体面板抖动。媒体就绪事件（`loadedmetadata`、`durationchange`、`play`）与 BFCache 恢复（`pageshow`）会额外触发一次立即校正；标题读取按选择器优先级取有内容的可见节点，避免读到 SPA 过渡期的隐藏旧节点或同名推荐卡片。

封面按三层取用，前一层拿不到才用后一层：

1. `bili/video-cover.ts` 通过公开的 `view` 接口按当前 bvid 取 `data.pic`，转成 `@120w_120h_1c.webp` 方图缩略图（58px 面板不需要整张原图）。结果按 bvid 缓存、同一视频只请求一次，失败进入 5 分钟退避，避免被每秒一次的校正放大成请求风暴；接口返回 412（风控）或网络异常时按失败开放处理。
2. 页面分享卡片里的封面 `img[src*="!web-video-share-cover"]`：由 Bilibili 客户端按当前视频渲染，浏览器已为页面加载过同一张图，因此既不需要额外请求，也比首屏 SSR 的 `og:image` 更跟得上同文档切歌。实测 Bilibili 偶尔会对脚本发出的 `view` 请求返回 412，这一层是主要兜底。
3. `meta[property="og:image"]`，最后是 `<video>` 的 `poster`。

歌单播放时歌曲自身的封面仍然只作为最后一层兜底：正在播放的是当前页面，页面封面比歌单里存的历史封面更可信。

## 纯音频适配

纯音频设置使用独立 GM key，并在 `document-start` 同步读取。关闭时不修改任何页面网络 API；开启时覆盖首屏 `window.__playinfo__`，并对后续普通视频 `playurl` 的 fetch/XHR 响应进行失败开放式改写。

改写器只接受包含非空 `dash.audio` 的已知响应结构。`durl`、未知结构和异常响应保持原样，运行状态切换为回退并恢复视频可见。成功后页面级 CSS 只隐藏 `<video>` 画面，不影响播放器控制条；带宽和解码节省来自不再向播放器提供视频分片地址，而不是 CSS。

开关两种方向都需要整页重载，让 Bilibili 重建 MSE 缓冲区。普通播放用 `t` 参数恢复整数秒进度，歌单播放继续使用现有 `PlaybackSnapshot` 保存精确位置。

## 持久化

数据通过以下 GM API 保存：

```text
GM_getValue
GM_setValue
GM_addValueChangeListener
GM_removeValueChangeListener
```

数据结构包含版本号，后续字段变化应在 `storage/schema.ts` 中增加迁移，不能直接破坏旧歌单。

纯音频开关是启动期偏好，使用独立的 `bilibili-music-player:audio-only` key，不进入歌单数据结构。

界面偏好单独使用 `bilibili-music-player:settings`（`{ version: 1, openMode }`），与布局数据分开：布局只描述位置和形态，且被测试逐字断言，把偏好混进去会强迫布局做一次没有必要的迁移。`openMode` 取值 `remember | full | minimal`，默认 `remember`（沿用布局里记录的 `lastOpenMode`），因此老用户升级后行为不变。

歌单和歌曲保存在共享 GM 存储中；播放模式、当前歌曲、进度、恢复播放请求和随机袋状态则保存在本标签页的 `sessionStorage`。随机袋以 `Track.id` 标识本轮已消费和待播条目；待播 ID 顺序就是当前随机顺序。跨 BV 导航与刷新会保留随机轮次，切换活动歌单会清空旧袋，临时切出随机模式会保留有效袋。关闭标签页后播放会话自然结束。旧版 `AppData.volume` 字段为兼容仍保留，但不再作为新标签页或新媒体的音量来源。

**「当前选中的歌单」是例外：它同时写两份。** `AppData.activePlaylistId`（共享 GM 存储）是「上次使用的歌单」，用于新标签页 / 关闭浏览器后重新打开时的恢复；`PlaybackSession.activePlaylistId`（`sessionStorage`）是本标签页当前生效值。恢复时的取值顺序是：会话里的歌单（有效则用）→ 共享数据里的 `activePlaylistId`（有效则用）→ 第一个可用歌单，见 `resolvePlaylistId()`。因此刷新仍按本标签页会话恢复，新会话则回落到共享记录；记录的歌单被删除时自动降级到仍存在的歌单。

歌单重命名只改共享数据里的 `name` 与 `updatedAt`（`AppStore.renamePlaylist()`）：不新增字段、不需要迁移，`id`、歌曲数组、`createdAt` 与「上次使用的歌单」都不动，也不写本标签页会话，所以正在播放的歌曲与进度不受影响。

音量和静音以当前网页媒体元素为准：`PlayerEngine.bindMedia()` 只绑定事件并通过 `syncRuntime()` 读取其 `volume` / `muted`，不在启动或媒体替换时应用插件旧值。插件音量/静音控件仍可操作，但只修改当前已绑定的媒体，不写入共享存储，也不把无媒体时的临时 UI 值应用到稍后出现的媒体。新标签页或新媒体的继承完全由 Bilibili 网页播放器决定；插件监听 `volumechange` 更新显示。旧 `AppData.volume` 字段保留以兼容已有数据，但不参与音量控制。

播放进度最多每十秒保存一次，并在 `pagehide` 时补充保存，避免高频持久化写入。

## 跨视频与多标签页

不同 BV 的歌曲通过保存 `resumeRequested` 后导航到对应视频页。新页面定位媒体元素后恢复片段起点并尝试播放。

不同标签页的**播放状态与媒体控制**彼此独立：不会互相暂停或覆盖进度，各自维护自己的当前歌曲与进度。**当前歌单的选择是全局共享的**——任何一个标签页切换歌单都会写回 `AppData.activePlaylistId`，新标签页 / 重开浏览器时按这个记录恢复；这不会打断其它标签页正在进行的播放。共享歌单发生远端变更时，若本标签页正在播放的歌曲或当前歌单被删除，播放器会安全退出歌单播放；其他歌单变更不影响本标签页的播放会话。普通 Bilibili 视频始终使用 `page` 上下文，插件歌单使用 `playlist` 上下文，该上下文只决定本标签页的播放行为和“播放完整视频”操作。

## 设置

播放器标题栏的齿轮进入设置视图。它与播放器面板共用同一个容器与拖拽坐标，只把内容换成三个分区（**一次只展开一个**，默认只展开第一项），因此不需要第二套窗口或位置存储：

- **窗口与外观**：`打开时`（记住上次 / 完整模式 / 极简模式，写入 `bilibili-music-player:settings`）与 `悬浮位置 → 重置位置`（清空悬浮按钮和面板坐标），各占一行。
- **数据管理**：标题旁常显歌单数量；`导出备份` 在设置内联一步完成（`storage/backup.ts` 的纯函数 + `app/download.ts` 触发下载）；`从备份恢复` 打开 `BackupModal`，走「解析校验 → 预览 → 二次确认 → 才写存储」的既有流程。两个按钮都用中性色，覆盖风险只由琥珀提示卡表达。备份入口只有这一处。
- **关于**：标题旁常显版本；展开后是应用名、版本、许可与存储信息。

设置视图不碰播放引擎：进入、返回与关闭只切换显示形态，不暂停、不跳时间、不改播放模式；写存储只发生在用户改动偏好或确认导入时。

## 后续扩展点

收藏夹和合集应放入独立 `sources/` 适配层，转换为统一的 `Track`，不能让 Bilibili 接口字段直接进入播放核心。
