# 测试说明

## 单元测试

Vitest 当前覆盖：

- 时间格式化和范围限制
- 顺序播放边界
- 列表循环
- 单曲循环
- 随机播放不重复当前歌曲
- 默认歌单和非法持久化数据恢复
- 播放会话的初始化、恢复和无效歌曲回退
- 歌曲排序的纯逻辑：插入位语义、上下移动、移到首尾、边界与越界钳制、不改动入参
- playurl URL 识别和三种 DASH 响应结构改写
- 纯音频改写不修改输入，并对 `durl`、缺少音频和畸形 JSON 失败开放

运行：

```powershell
npm test
```

## 浏览器测试

Playwright 使用本地模拟 Bilibili 页面和媒体元素，加载正式构建的用户脚本，验证：

- Shadow DOM 和悬浮按钮挂载
- 页面标题和 UP 主读取
- 添加带起止时间的视频片段
- 歌单持久化
- 全局长按行内任意位置拖动调整歌曲顺序、刷新后顺序保留、播放中重排后当前曲目与下一首行为
- 长列表拖动时的边缘自动滚动：向下/向上持续滚动、指针静止也继续、落点随滚动更新、离开边缘带停止、松手后顺序持久化
- 真鼠标左键拖动改顺序；点行的留白只聚焦不排序；点歌曲行播放
- 未满长按时长的点击仍播放，拖动不误触编辑/删除
- 行内键盘排序（方向键 / Home / End）与焦点保持
- 点击歌曲后调用媒体播放
- 播放状态同步
- 多个标签页独立播放插件歌单，普通视频不受影响
- 远端删除当前歌曲后安全退出本标签页歌单播放
- 本标签页刷新后恢复当前歌单、当前歌曲和进度
- 桌面和 390px 移动视口不越界
- 在页面脚本之前拦截 `__playinfo__`、fetch 和 XHR
- XHR text、json、arraybuffer 改写及非目标请求原生行为
- 纯音频成功/回退状态、视频可见性和状态提示
- 开关双向重载、GM 持久化、进度与导航参数恢复

运行：

```powershell
npm run build
npm run test:e2e
```

测试优先使用系统 Chrome，其次使用系统 Edge，也可以通过 `CHROME_PATH` 指定浏览器。

## 回归检查规则表

原则：**同一个问题被纠正第二次，就把它变成「一犯就报错」的自动检查**，而不是再补一条口头约定。下表的每一行都必须指向一个真会失败的检查，不写「注意」「记得」这类无法执行的条目。

| 规则                                                                                                                                                                                      | 由什么拦住                                                                                                                                                                                                                               |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 歌曲行及其子元素不得带 `draggable`：HTML5 原生拖动会在按住移动时抢走手势，先给指针流发 `pointercancel`，真实鼠标就完全拖不动                                                              | [track-reorder.spec.ts](../tests/e2e/track-reorder.spec.ts) 的 `page.mouse` 真鼠标拖动用例；合成 `dispatchEvent` 测不出这条                                                                                                              |
| 一次拖动全程必须共用同一个 `pointerId`，否则后续 `pointermove` 被当成别的指针丢弃                                                                                                         | 同上：`pointerInit(pointerId, …)` 与 `dragTo` / `endDrag` 共用同一 id                                                                                                                                                                    |
| 长按阈值改动必须同步 e2e 里的 `LONG_PRESS_MS`                                                                                                                                             | [track-reorder.spec.ts](../tests/e2e/track-reorder.spec.ts) 与 [track-batch-delete.spec.ts](../tests/e2e/track-batch-delete.spec.ts) 的常量，注释指向 [use-track-reorder.ts](../src/app/use-track-reorder.ts) 的 `REORDER_LONG_PRESS_MS` |
| 行内「长按不介入」的元素只能用 `.row-action` / `.row-select` / `input` / `select` / `textarea` / `a`，**不能写 `button`**：歌曲主体 `.track-main` 本身就是 `<button>`，写上整行就无法长按 | [track-reorder.spec.ts](../tests/e2e/track-reorder.spec.ts) 的「long-press drag reorders…」与「clicking the song main area still plays」                                                                                                 |
| 重排后焦点必须回到被移动的那首歌（Preact 会重建该行 DOM 子树）                                                                                                                            | 「a focused row reorders with the keyboard」用 `expectRowFocused` 连续按方向键，焦点丢了就中断                                                                                                                                           |
| 顺序无变化时不得写存储，否则 `updatedAt` 与跨标签页广播被无意义刷新                                                                                                                       | [track-order.test.ts](../tests/track-order.test.ts) 的 "reports no change when the insert position keeps the order"                                                                                                                      |
| 拖动靠近列表上下边缘必须持续自动滚动，指针静止也要滚                                                                                                                                      | [track-reorder.spec.ts](../tests/e2e/track-reorder.spec.ts) 的长列表用例；把 `edgeScrollStep` 改成 `return 0` 会让其中两条失败（已做红→绿验证）                                                                                          |
| 设置分区默认全部折叠、彼此互不影响、下拉箭头贴同一列右边缘                                                                                                                                | [settings.spec.ts](../tests/e2e/settings.spec.ts) 的 "toggles the appearance section…"；断言箭头前必须先等 `transform` 过渡结束，旋转中 `getBoundingClientRect()` 会临时变宽                                                             |

维护约定：

1. 先写检查再写规则。新条目必须是「把对应功能故意弄坏，这条会红」的形式，否则不要进表。
2. 每条检查做一次红→绿验证：功能改坏必须失败，只改内部变量名必须通过。两边都不动或两边都红，说明测的是实现细节而不是行为。
3. 不写「假装测试」：断言被测函数自己的中间变量、只验证 mock 被调用、或复制一遍实现再对比，都不算证据。

## 真实网站烟雾测试

该测试访问一个公开 Bilibili 视频并注入正式构建，检查媒体元素定位和悬浮面板挂载。发布前还应在纯音频模式下检查网络面板：播放清单中的音频分片会被请求，视频分片不会被请求。它使用独立无登录浏览器环境，不读取个人浏览器数据：

```powershell
npm run test:e2e:real
```

因为它依赖外部网站和网络状态，不包含在默认测试命令中。

## 发布前手工检查

自动化测试不能完全模拟 Bilibili 内部播放器。发布前还需要在真实网站检查：

1. 普通视频播放、暂停、进度和音量。
2. 站内推荐跳转后的重新绑定。
3. 分P切换。
4. 浏览器前进和后退。
5. 不同 BV 之间连续切歌。
6. 后台标签页播放至少三十分钟。
7. 普通视频标签页互不干扰；两个插件歌单标签页可同时播放不同歌曲，并各自保持进度与自动切歌状态。
8. 浏览器阻止自动播放时的恢复提示。
9. 纯音频成功时没有视频分片请求，暂停、拖动和切歌仍正常。
10. `durl` 或拦截失败时视频恢复可见，提示不声称已经节省带宽。
