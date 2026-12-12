# 当前状态

> 记录范围：当前检出工作区；核对日期：2026-12-12。本文不代表安装、用户验收或发布状态。

## 当前目标

本轮将随机模式改为逐轮随机袋：每个 `Track.id` 在一轮中最多消费一次，待播项耗尽后重新洗牌，并在多条目歌单上避免跨轮立即重复。状态保存在本标签页播放会话中。

当前包版本已更新为 `0.1.11`，构建产物已同步；版本文件修改不代表已提交或发布。

上一轮的音量继承、歌单重命名与歌单恢复仍是当前有效行为（见下）。任务未授权提交或发布。

## 进展

### 随机模式随机袋（本轮）

- [queue.ts](../../src/playback/queue.ts)：Fisher–Yates 洗牌，按 `Track.id` 维护待播顺序和已消费进度；轮末创建新袋并避免多条目歌单跨轮立即重复。
- [store.ts](../../src/app/store.ts) 与 [playback-session.ts](../../src/storage/playback-session.ts)：随机袋跟随本标签页 `PlaybackSession/sessionStorage`；歌单增删时清理/补入条目，重排保留队列，切换歌单清空；旧会话可安全初始化。
- [player-engine.ts](../../src/playback/player-engine.ts)：随机“下一首”消费袋首项；手动点歌与随机上一首只移除仍待播条目。
- 测试：完整单元测试 **213/213**、类型检查、构建与 userscript audit 通过；完整 Playwright E2E **172/172** 通过（含跨 BV/刷新、手动点歌和歌单切换用例）。
- 未覆盖真实 Bilibili 页面与真实媒体的长时间播放；浏览器验证使用项目模拟页面和媒体。

### 音量由网页继承，插件控制当前媒体（上一轮，仍然有效）

- 根因：`start()` / `bindMedia()` 曾把共享 `AppData.volume` 写入媒体；`PlayerEngine.setVolume()` 还会强制取消静音并调用 `AppStore.setVolume()` 持久化。Bilibili 恢复时的临时静音、解除静音和媒体替换可能因此被插件旧状态覆盖。
- [player-engine.ts](../../src/playback/player-engine.ts)：启动与绑定媒体时不应用旧音量/静音；`setVolume()` 只调当前媒体且保留当前静音状态，未绑定媒体时只更新临时界面反馈；`toggleMute()` 只操作当前媒体或临时界面状态。绑定后由 `syncRuntime()` 读取当前网页媒体。
- [store.ts](../../src/app/store.ts)：移除持久化音量的 `setVolume()` 入口；`AppData.volume` 及 schema 读取仍为旧数据兼容保留，不参与音量控制或继承。
- 更新 [volume-waiting.spec.ts](../../tests/e2e/volume-waiting.spec.ts)：覆盖当前媒体调音量且不持久化、调音量不解除静音、网页原生音量/静音事件同步、等待状态不影响新媒体、媒体替换和模拟恢复时不回写旧状态。
- 同步 [architecture.md](../architecture.md) 与 [AI-CONTEXT.md](../AI-CONTEXT.md)：明确当前媒体控制与网页继承的职责边界。

### 歌单重命名（上一轮，仍然有效）

- [store.ts](../../src/app/store.ts) 新增 `renamePlaylist(playlistId, name)`：`trim()` 后为空或与原名相同直接返回（不写存储、不广播），否则一次 `commitLibrary()` 只改 `name` 与 `updatedAt`。
- [App.tsx](../../src/app/App.tsx) 歌单工具栏改为二选一渲染：常态是「选择器 + 新建 + 重命名（`Pencil` 15，与「编辑歌曲」同一图标组件）+ 删除」；编辑态整体换成 `<form class="playlist-toolbar">`，内含预填并自动全选名称的输入框、「保存歌单名称」「取消重命名」。Enter 提交、Escape 取消、名称 trim 后为空时保存禁用；重命名与「新建歌单」输入行互斥，切换歌单自动退出编辑态。
- [styles.css](../../src/styles.css) 给 `.playlist-toolbar` 补 `margin: 0`（编辑态它是 `<form>`），新增 `.playlist-toolbar input` 与 `:focus`，与选择器同高 32px、同 `flex: 1`，切换编辑态时工具栏高度不变。
- 新增 [playlist-rename.spec.ts](../../tests/e2e/playlist-rename.spec.ts) 9 条 e2e：按钮顺序与 `title`、原地编辑与预填全选、Enter/取消、空白名称禁用、单歌单可改名、重名允许、保存只改名称（`id`/`createdAt`/`tracks`/选中歌单不变、`updatedAt` 更新）、重命名期间播放会话不动、下次会话名称保留、全程不弹原生 `dialog`。
- 无存储结构、无迁移、无 userscript 元数据改动；未改新建/删除/编辑歌曲的既有行为。
- 文档同步：[architecture.md](../architecture.md) 持久化一节补重命名口径；[AI-CONTEXT.md](../AI-CONTEXT.md) §6.7 新增「歌单工具栏」段落、§8 测试清单补 `playlist-restore.spec.ts` 与 `playlist-rename.spec.ts`。

### 歌单恢复（上一轮，仍然有效）

- 根因：`selectPlaylist()` 原本只写 `sessionStorage` 会话，从不写 `AppData.activePlaylistId`，因此新会话（新标签页 / 重开浏览器）只能回落到默认歌单；同标签页刷新本来就正常。
- [store.ts](../../src/app/store.ts)：`selectPlaylist()` 在共享值不同时用一次 `commitLibrary()` 写入 `activePlaylistId`，随后重置本标签页会话；`createPlaylist()` / `importPlaylist()` 把「歌单写入 + 恢复目标」合并成同一次写入；`removePlaylist()` 修正悬空的 `activePlaylistId`。新增私有助手 `applyActivePlaylist()` / `resetSessionPlaylist()`。
- 未改动存储结构与 userscript 元数据：沿用既有 `AppData.activePlaylistId` 字段，无迁移。恢复取值顺序仍由 `resolvePlaylistId()` 决定：会话 → 共享 `activePlaylistId` → 第一张歌单。
- 新增 [playlist-restore.spec.ts](../../tests/e2e/playlist-restore.spec.ts) 6 条 e2e，并在 [playback-session.test.ts](../../tests/playback-session.test.ts) 增加 3 条单元测试。

## 验证

- `npm run typecheck` 通过。
- `npm test`：**203/203** 通过。
- `npm run build` 通过：userscript audit 通过（5 个固定运行时依赖，239023 bytes，最长行 730）。
- 构建后音量专题 E2E：**12/12** 通过。
- 完整 E2E 在 2 个 worker 下通过：**170/170**。更高并发的一次运行中，收藏合集导入测试曾读取到空的 GM 模拟存储；该用例单独重跑及低并发全套重跑均通过。
- 在隔离的原始 `HEAD`（`ff324bb`）上运行新媒体状态回归探针，复现旧问题：预设网页音量 `0.73` 被旧共享值 `0.4` 覆盖；当前构建下音量专题 E2E 全部通过。
- 对改动的源码、E2E 与主要短文档运行 Prettier；未格式化整份 `AI-CONTEXT.md`，以免无关重排长文。
- 上述验证均为本地自动化检查，不代表用户验收或发布。

## 阻塞

- 无已确认的阻塞。

## 下一步

- 等待用户验收随机袋、音量/静音修复、歌单重命名与歌单恢复行为；如需发布（版本号、提交、推送）需另行授权。
- 已知边界：多标签页共享「上次使用的歌单」为最后写入者生效，其它标签页的选择器在下一次新会话时才跟随。自动化测试使用模拟 Bilibili 媒体；仍需在真实网页检查原生控件、恢复播放时异步静音/解除静音及媒体替换行为。

## 证据入口

- 项目用途和使用前提：[README.md](../../README.md)
- 架构事实：[architecture.md](../architecture.md)
- 测试步骤：[testing.md](../testing.md)
- 长参考（路由门控、引擎状态机、测试覆盖）：[AI-CONTEXT.md](../AI-CONTEXT.md)
- 版本与命令来源：[package.json](../../package.json)
