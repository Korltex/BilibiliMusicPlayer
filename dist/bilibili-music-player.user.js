// ==UserScript==
// @name               Bilibili Music Player
// @name:en            Bilibili Music Player
// @name:zh-CN         Bilibili 音乐播放器
// @name:zh-TW         Bilibili 音樂播放器
// @namespace          bilibili-music-player
// @version            0.1.11
// @author             Korltex
// @description        A music playlist player for Bilibili videos.
// @description:en     A music playlist player for Bilibili videos.
// @description:zh-CN  将喜欢的 Bilibili 视频整理成可播放的音乐歌单。
// @description:zh-TW  將喜歡的 Bilibili 影片整理成可播放的音樂歌單。
// @license            MIT
// @match              https://www.bilibili.com/*
// @match              https://www.bilibili.com/festival/*
// @match              https://space.bilibili.com/*
// @require            https://cdn.jsdelivr.net/npm/preact@10.29.7/dist/preact.min.umd.js#sha256=vWCK8okVrPZcOCL+DYDSHpswNp61X5Ab29I+Khh2Erk=
// @require            https://cdn.jsdelivr.net/npm/preact@10.29.7/hooks/dist/hooks.umd.js#sha256=XCkjjl3JnfMG1/f/8DhZGjl8/Pq7Wfgfve9D1nCqBWY=
// @require            https://cdn.jsdelivr.net/npm/preact@10.29.7/jsx-runtime/dist/jsxRuntime.umd.js#sha256=viwpXhBqgKvdcE++nq539c5Fuc8yTKsXTqZ1NvV1daY=
// @require            https://cdn.jsdelivr.net/npm/@preact/signals-core@1.14.4/dist/signals-core.min.js#sha256=272lpSHRyEu8adxda4dUsDbLLhWPBjIb4l+e204591Y=
// @require            https://cdn.jsdelivr.net/npm/@preact/signals@2.10.0/dist/signals.min.js#sha256=JS4u3lzVw2ZCtlep9sZnYCqm4AD8QL23vtXXUzwC+3c=
// @grant              GM_addValueChangeListener
// @grant              GM_getValue
// @grant              GM_removeValueChangeListener
// @grant              GM_setValue
// @grant              unsafeWindow
// @run-at             document-start
// @noframes
// ==/UserScript==

/*!
* Third-party software included in or loaded by Bilibili Music Player
* ==================================================================
*
* Preact 10.29.7 - https://github.com/preactjs/preact
*
* The MIT License (MIT)
*
* Copyright (c) 2015-present Jason Miller
*
* Permission is hereby granted, free of charge, to any person obtaining a copy
* of this software and associated documentation files (the "Software"), to deal
* in the Software without restriction, including without limitation the rights
* to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
* copies of the Software, and to permit persons to whom the Software is
* furnished to do so, subject to the following conditions:
*
* The above copyright notice and this permission notice shall be included in all
* copies or substantial portions of the Software.
*
* THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
* IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
* FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
* AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
* LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
* OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
* SOFTWARE.
*
* @preact/signals 2.10.0 and @preact/signals-core 1.14.4
* https://github.com/preactjs/signals
*
* The MIT License (MIT)
*
* Copyright (c) 2022-present Preact Team
*
* Permission is hereby granted, free of charge, to any person obtaining a copy
* of this software and associated documentation files (the "Software"), to deal
* in the Software without restriction, including without limitation the rights
* to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
* copies of the Software, and to permit persons to whom the Software is
* furnished to do so, subject to the following conditions:
*
* The above copyright notice and this permission notice shall be included in all
* copies or substantial portions of the Software.
*
* THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
* IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
* FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
* AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
* LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
* OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
* SOFTWARE.
*
* Lucide Icons 1.27.0 - https://github.com/lucide-icons/lucide
*
* ISC License
*
* Copyright (c) 2026 Lucide Icons and Contributors
*
* Permission to use, copy, modify, and/or distribute this software for any
* purpose with or without fee is hereby granted, provided that the above
* copyright notice and this permission notice appear in all copies.
*
* THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
* WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
* MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
* ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
* WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
* ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
* OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
*
* Selected Lucide icons are derived from the Feather project.
*
* The MIT License (MIT)
*
* Copyright (c) 2013-present Cole Bemis
*
* Permission is hereby granted, free of charge, to any person obtaining a copy
* of this software and associated documentation files (the "Software"), to deal
* in the Software without restriction, including without limitation the rights
* to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
* copies of the Software, and to permit persons to whom the Software is
* furnished to do so, subject to the following conditions:
*
* The above copyright notice and this permission notice shall be included in all
* copies or substantial portions of the Software.
*
* THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
* IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
* FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
* AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
* LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
* OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
* SOFTWARE.
*/
(function(preact, preact_hooks, preact_jsx_runtime, _preact_signals) {
	"use strict";
	var styles_default = [
		":host {",
		"  all: initial;",
		"  color-scheme: dark;",
		"}",
		"",
		":host([data-web-fullscreen]) {",
		"  display: none !important;",
		"}",
		"",
		":host([data-outside-route]) {",
		"  display: none !important;",
		"}",
		"",
		"*,",
		"*::before,",
		"*::after {",
		"  box-sizing: border-box;",
		"}",
		"",
		"button,",
		"input,",
		"select {",
		"  font: inherit;",
		"  letter-spacing: 0;",
		"}",
		"",
		"button {",
		"  color: inherit;",
		"}",
		"",
		"#bilibili-music-player-root {",
		"  --bg: #17181c;",
		"  --surface: #22242a;",
		"  --surface-hover: #2a2d34;",
		"  --border: #383b44;",
		"  --text: #f4f4f5;",
		"  --muted: #a8abb4;",
		"  /* 说明文字比 --muted 稍亮，长句在深色底上更易读。 */",
		"  --muted-strong: #c4c7cf;",
		"  --accent: #fb7299;",
		"  --accent-hover: #ff8bad;",
		"  --cyan: #36c5b7;",
		"  --danger: #ff6b6b;",
		"  position: fixed;",
		"  inset: 0;",
		"  z-index: 2147483647;",
		"  pointer-events: none;",
		"  font-family:",
		"    Inter,",
		"    \"Segoe UI\",",
		"    \"Microsoft YaHei\",",
		"    system-ui,",
		"    -apple-system,",
		"    sans-serif;",
		"  font-size: 14px;",
		"  line-height: 1.4;",
		"  color: var(--text);",
		"}",
		"",
		".floating-button,",
		".player-panel,",
		".minimal-player {",
		"  pointer-events: auto;",
		"}",
		"",
		".floating-button {",
		"  position: fixed;",
		"  right: 24px;",
		"  bottom: 76px;",
		"  display: grid;",
		"  width: 48px;",
		"  height: 48px;",
		"  place-items: center;",
		"  border: 1px solid #ff9bb8;",
		"  border-radius: 50%;",
		"  color: #fff;",
		"  background: var(--accent);",
		"  box-shadow: 0 10px 28px rgb(0 0 0 / 30%);",
		"  cursor: pointer;",
		"  touch-action: none;",
		"  user-select: none;",
		"}",
		"",
		".player-panel {",
		"  position: fixed;",
		"  right: 20px;",
		"  bottom: 20px;",
		"  display: flex;",
		"  width: min(400px, calc(100vw - 24px));",
		"  max-height: min(720px, calc(100vh - 24px));",
		"  flex-direction: column;",
		"  overflow: hidden;",
		"  border: 1px solid var(--border);",
		"  border-radius: 8px;",
		"  background: var(--bg);",
		"  box-shadow: 0 18px 60px rgb(0 0 0 / 42%);",
		"}",
		"",
		".minimal-player {",
		"  position: fixed;",
		"  right: 20px;",
		"  bottom: 20px;",
		"  display: flex;",
		"  width: min(396px, calc(100vw - 24px));",
		"  height: 56px;",
		"  align-items: center;",
		"  gap: 2px;",
		"  padding: 0 6px;",
		"  overflow: visible;",
		"  border: 1px solid var(--border);",
		"  border-radius: 10px;",
		"  background: var(--bg);",
		"  box-shadow: 0 12px 36px rgb(0 0 0 / 38%);",
		"  pointer-events: auto;",
		"  touch-action: none;",
		"}",
		"",
		".minimal-now-playing {",
		"  min-width: 0;",
		"  width: auto;",
		"  flex: 1 1 84px;",
		"  cursor: move;",
		"  user-select: none;",
		"}",
		"",
		".minimal-now-playing strong,",
		".minimal-now-playing span {",
		"  display: block;",
		"  overflow: hidden;",
		"  text-overflow: ellipsis;",
		"  white-space: nowrap;",
		"}",
		"",
		".minimal-now-playing strong {",
		"  font-size: 12px;",
		"}",
		"",
		".minimal-now-playing span {",
		"  color: var(--muted);",
		"  font-size: 11px;",
		"}",
		"",
		".minimal-player > .minimal-action-button {",
		"  width: 26px;",
		"  height: 26px;",
		"}",
		"",
		".minimal-interaction-prompt {",
		"  position: absolute;",
		"  left: 0;",
		"  width: 100%;",
		"  min-height: 32px;",
		"  border: 1px solid var(--accent);",
		"  border-radius: 8px;",
		"  color: var(--text);",
		"  background: var(--surface);",
		"  box-shadow: 0 8px 24px rgb(0 0 0 / 32%);",
		"  cursor: pointer;",
		"}",
		"",
		".minimal-interaction-prompt.above {",
		"  bottom: calc(100% + 6px);",
		"}",
		"",
		".minimal-interaction-prompt.below {",
		"  top: calc(100% + 6px);",
		"}",
		"",
		".minimal-player :focus-visible {",
		"  outline: 2px solid var(--accent);",
		"  outline-offset: 2px;",
		"}",
		"",
		".panel-header,",
		".playlist-toolbar,",
		".transport,",
		".editor-heading,",
		".inline-form {",
		"  display: flex;",
		"  align-items: center;",
		"}",
		"",
		".panel-header {",
		"  min-height: 48px;",
		"  justify-content: space-between;",
		"  padding: 0 12px 0 14px;",
		"  border-bottom: 1px solid var(--border);",
		"  cursor: move;",
		"  touch-action: none;",
		"  user-select: none;",
		"}",
		"",
		".brand {",
		"  display: flex;",
		"  min-width: 0;",
		"  flex: 1 1 auto;",
		"  align-items: center;",
		"  gap: 8px;",
		"}",
		"",
		".header-actions {",
		"  display: flex;",
		"  flex: 0 0 auto;",
		"  align-items: center;",
		"  gap: 2px;",
		"}",
		"",
		"/* 品牌图标自带渐变圆角底，这里只负责尺寸与不被压缩。 */",
		".brand-logo {",
		"  display: block;",
		"  flex: 0 0 auto;",
		"}",
		"",
		".brand strong {",
		"  overflow: hidden;",
		"  text-overflow: ellipsis;",
		"  white-space: nowrap;",
		"  font-size: 14px;",
		"}",
		"",
		".version {",
		"  flex: 0 0 auto;",
		"  color: var(--muted);",
		"  font-size: 11px;",
		"}",
		"",
		".icon-button,",
		".row-action {",
		"  display: inline-grid;",
		"  flex: 0 0 auto;",
		"  place-items: center;",
		"  border: 0;",
		"  background: transparent;",
		"  cursor: pointer;",
		"}",
		"",
		".icon-button {",
		"  width: 34px;",
		"  height: 34px;",
		"  border-radius: 6px;",
		"  color: var(--muted);",
		"}",
		"",
		".icon-button:hover:not(:disabled),",
		".row-action:hover:not(:disabled) {",
		"  color: var(--text);",
		"  background: var(--surface-hover);",
		"}",
		"",
		".icon-button:disabled,",
		".add-current-button:disabled,",
		".current-time-button:disabled {",
		"  cursor: not-allowed;",
		"  opacity: 0.4;",
		"}",
		"",
		".icon-button.accent {",
		"  color: var(--accent);",
		"}",
		"",
		".audio-mode-button.detecting {",
		"  color: var(--accent);",
		"  animation: audio-mode-pulse 1.4s ease-in-out infinite;",
		"}",
		"",
		".audio-mode-button.active {",
		"  color: var(--cyan);",
		"  background: rgb(54 197 183 / 12%);",
		"}",
		"",
		".audio-mode-button.fallback {",
		"  color: var(--danger);",
		"  background: rgb(255 107 107 / 10%);",
		"}",
		"",
		"@keyframes audio-mode-pulse {",
		"  50% {",
		"    color: var(--cyan);",
		"    background: rgb(54 197 183 / 10%);",
		"  }",
		"}",
		"",
		"@media (prefers-reduced-motion: reduce) {",
		"  .audio-mode-button.detecting {",
		"    animation: none;",
		"  }",
		"}",
		"",
		".danger:hover:not(:disabled) {",
		"  color: var(--danger);",
		"}",
		"",
		".now-playing {",
		"  display: flex;",
		"  min-height: 82px;",
		"  align-items: center;",
		"  gap: 12px;",
		"  padding: 12px 14px 8px;",
		"}",
		"",
		".cover {",
		"  display: grid;",
		"  width: 58px;",
		"  height: 58px;",
		"  flex: 0 0 auto;",
		"  place-items: center;",
		"  overflow: hidden;",
		"  border: 1px solid var(--border);",
		"  border-radius: 6px;",
		"  color: var(--cyan);",
		"  background: var(--surface);",
		"}",
		"",
		".cover img {",
		"  width: 100%;",
		"  height: 100%;",
		"  object-fit: cover;",
		"}",
		"",
		".now-playing-copy {",
		"  display: flex;",
		"  min-width: 0;",
		"  flex: 1;",
		"  flex-direction: column;",
		"  gap: 2px;",
		"}",
		"",
		".now-playing-copy strong,",
		".track-copy strong {",
		"  overflow: hidden;",
		"  text-overflow: ellipsis;",
		"  white-space: nowrap;",
		"}",
		"",
		".now-playing-copy strong {",
		"  font-size: 15px;",
		"}",
		"",
		".now-playing-copy > span,",
		".track-copy span,",
		".time-row,",
		".track-duration {",
		"  color: var(--muted);",
		"  font-size: 12px;",
		"}",
		"",
		".playlist-context-chip {",
		"  display: inline-flex;",
		"  width: fit-content;",
		"  max-width: 100%;",
		"  height: 18px;",
		"  align-items: center;",
		"  border: 1px solid rgb(251 114 153 / 55%);",
		"  border-radius: 999px;",
		"  padding: 0 6px;",
		"  color: var(--accent);",
		"  background: rgb(251 114 153 / 8%);",
		"  font-size: 11px;",
		"  line-height: 16px;",
		"  white-space: nowrap;",
		"  cursor: pointer;",
		"}",
		"",
		".playlist-context-chip:hover {",
		"  color: var(--text);",
		"  background: rgb(251 114 153 / 16%);",
		"}",
		"",
		".progress-area {",
		"  padding: 2px 14px 0;",
		"}",
		"",
		".range {",
		"  width: 100%;",
		"  height: 18px;",
		"  margin: 0;",
		"  accent-color: var(--accent);",
		"  cursor: pointer;",
		"}",
		"",
		".time-row {",
		"  display: flex;",
		"  justify-content: space-between;",
		"  margin-top: -2px;",
		"  font-variant-numeric: tabular-nums;",
		"}",
		"",
		".transport {",
		"  min-height: 54px;",
		"  justify-content: center;",
		"  gap: 7px;",
		"  padding: 4px 12px 8px;",
		"}",
		"",
		".play-button {",
		"  display: grid;",
		"  width: 42px;",
		"  height: 42px;",
		"  place-items: center;",
		"  border: 0;",
		"  border-radius: 50%;",
		"  color: #fff;",
		"  background: var(--accent);",
		"  cursor: pointer;",
		"}",
		"",
		".play-button:hover {",
		"  background: var(--accent-hover);",
		"}",
		"",
		".play-button:disabled {",
		"  cursor: not-allowed;",
		"  opacity: 0.4;",
		"}",
		"",
		".transport-minimal {",
		"  min-width: 0;",
		"  flex: 0 0 auto;",
		"  gap: 0;",
		"  padding: 0;",
		"}",
		"",
		".transport-minimal .icon-button {",
		"  width: 26px;",
		"  height: 26px;",
		"}",
		"",
		".transport-minimal .icon-button svg {",
		"  width: 16px;",
		"  height: 16px;",
		"}",
		"",
		".transport-minimal .play-button {",
		"  position: relative;",
		"  z-index: 1;",
		"  width: 32px;",
		"  height: 32px;",
		"  border: 2px solid var(--bg);",
		"}",
		"",
		".transport-minimal .play-button svg {",
		"  width: 18px;",
		"  height: 18px;",
		"}",
		"",
		".transport-minimal .play-button svg rect {",
		"  transform: translateX(-1px);",
		"}",
		"",
		".transport-minimal .volume-control {",
		"  width: 68px;",
		"}",
		"",
		".transport-minimal .volume-range {",
		"  width: 42px;",
		"}",
		"",
		".circular-play-control {",
		"  position: relative;",
		"  display: grid;",
		"  width: 40px;",
		"  height: 40px;",
		"  place-items: center;",
		"}",
		"",
		".circular-progress {",
		"  position: absolute;",
		"  inset: 0;",
		"  width: 40px;",
		"  height: 40px;",
		"  transform: rotate(-90deg);",
		"  transform-origin: center;",
		"  pointer-events: none;",
		"}",
		"",
		".circular-progress-track,",
		".circular-progress-value {",
		"  fill: none;",
		"  stroke-width: 3;",
		"}",
		"",
		".circular-progress-track {",
		"  stroke: rgb(255 255 255 / 18%);",
		"}",
		"",
		".circular-progress-value {",
		"  stroke-dasharray: var(--play-progress) 100;",
		"  stroke: var(--accent-hover);",
		"  stroke-linecap: round;",
		"}",
		"",
		".visually-hidden {",
		"  position: absolute;",
		"  width: 1px;",
		"  height: 1px;",
		"  overflow: hidden;",
		"  clip: rect(0 0 0 0);",
		"  clip-path: inset(50%);",
		"  white-space: nowrap;",
		"}",
		"",
		"button:focus-visible,",
		"input:focus-visible,",
		"select:focus-visible {",
		"  outline: 2px solid var(--accent);",
		"  outline-offset: 2px;",
		"}",
		"",
		".volume-control {",
		"  display: flex;",
		"  width: 92px;",
		"  align-items: center;",
		"}",
		"",
		".volume-range {",
		"  width: 56px;",
		"}",
		"",
		".status-message {",
		"  display: block;",
		"  width: calc(100% - 28px);",
		"  min-height: 30px;",
		"  margin: 0 14px 8px;",
		"  overflow: hidden;",
		"  padding: 5px 8px;",
		"  border: 1px solid var(--border);",
		"  border-radius: 6px;",
		"  color: var(--muted);",
		"  background: var(--surface);",
		"  text-align: left;",
		"  text-overflow: ellipsis;",
		"  white-space: nowrap;",
		"}",
		"",
		".status-message.actionable {",
		"  border-color: var(--accent);",
		"  color: var(--text);",
		"  cursor: pointer;",
		"}",
		"",
		".status-message.fallback {",
		"  border-color: var(--danger);",
		"  color: var(--text);",
		"}",
		"",
		".playlist-toolbar {",
		"  min-height: 44px;",
		"  gap: 5px;",
		"  /* 重命名时这里是 <form>：清掉 UA 默认外边距，切换编辑态时工具栏不位移。 */",
		"  margin: 0;",
		"  padding: 6px 10px 6px 14px;",
		"  border-top: 1px solid var(--border);",
		"  border-bottom: 1px solid var(--border);",
		"}",
		"",
		".playlist-toolbar select {",
		"  min-width: 0;",
		"  height: 32px;",
		"  flex: 1;",
		"  border: 1px solid var(--border);",
		"  border-radius: 6px;",
		"  padding: 0 30px 0 9px;",
		"  color: var(--text);",
		"  background: var(--surface);",
		"}",
		"",
		"/* 重命名时的原地编辑框：与选择器同高同宽，切换时工具栏不跳动。 */",
		".playlist-toolbar input {",
		"  min-width: 0;",
		"  height: 32px;",
		"  flex: 1;",
		"  border: 1px solid var(--border);",
		"  border-radius: 6px;",
		"  padding: 0 9px;",
		"  color: var(--text);",
		"  outline: none;",
		"  background: var(--surface);",
		"}",
		"",
		".playlist-toolbar input:focus {",
		"  border-color: var(--accent);",
		"}",
		"",
		".inline-form {",
		"  gap: 6px;",
		"  padding: 8px 14px 0;",
		"}",
		"",
		".inline-form input,",
		".track-editor input {",
		"  min-width: 0;",
		"  height: 34px;",
		"  border: 1px solid var(--border);",
		"  border-radius: 6px;",
		"  padding: 0 9px;",
		"  color: var(--text);",
		"  outline: none;",
		"  background: var(--surface);",
		"}",
		"",
		".inline-form input {",
		"  flex: 1;",
		"}",
		"",
		".inline-form input:focus,",
		".track-editor input:focus,",
		".playlist-toolbar select:focus {",
		"  border-color: var(--accent);",
		"}",
		"",
		".add-current-button,",
		".save-track-button,",
		".current-time-button {",
		"  display: flex;",
		"  align-items: center;",
		"  justify-content: center;",
		"  border: 0;",
		"  border-radius: 6px;",
		"  cursor: pointer;",
		"}",
		"",
		".add-current-button {",
		"  min-height: 36px;",
		"  margin: 10px 14px;",
		"  gap: 7px;",
		"  color: #fff;",
		"  background: var(--accent);",
		"}",
		"",
		".add-current-button:hover:not(:disabled),",
		".save-track-button:hover {",
		"  background: var(--accent-hover);",
		"}",
		"",
		".track-editor {",
		"  display: flex;",
		"  flex-direction: column;",
		"  gap: 8px;",
		"  padding: 10px 14px 12px;",
		"  border-top: 1px solid var(--border);",
		"  border-bottom: 1px solid var(--border);",
		"  background: #1c1e23;",
		"}",
		"",
		".editor-heading {",
		"  min-height: 28px;",
		"  justify-content: space-between;",
		"}",
		"",
		".chapter-field {",
		"  position: relative;",
		"  z-index: 1;",
		"}",
		"",
		".chapter-combobox {",
		"  position: relative;",
		"  display: flex;",
		"  min-width: 0;",
		"  height: 34px;",
		"  border: 1px solid var(--border);",
		"  border-radius: 6px;",
		"  background: var(--surface);",
		"}",
		"",
		".chapter-combobox:focus-within {",
		"  border-color: var(--accent);",
		"}",
		"",
		".track-editor .chapter-combobox input {",
		"  height: 32px;",
		"  flex: 1;",
		"  border: 0;",
		"  padding-right: 2px;",
		"  background: transparent;",
		"}",
		"",
		".chapter-toggle {",
		"  display: grid;",
		"  width: 32px;",
		"  height: 32px;",
		"  flex: 0 0 auto;",
		"  place-items: center;",
		"  border: 0;",
		"  border-radius: 0 5px 5px 0;",
		"  color: var(--muted);",
		"  background: transparent;",
		"  cursor: pointer;",
		"}",
		"",
		".chapter-toggle:hover {",
		"  color: var(--text);",
		"  background: var(--surface-hover);",
		"}",
		"",
		".chapter-toggle svg {",
		"  transition: transform 120ms ease;",
		"}",
		"",
		".chapter-toggle svg.expanded {",
		"  transform: rotate(180deg);",
		"}",
		"",
		".chapter-listbox {",
		"  position: absolute;",
		"  z-index: 2;",
		"  top: calc(100% + 4px);",
		"  right: 0;",
		"  left: 0;",
		"  max-height: 176px;",
		"  overflow-y: auto;",
		"  border: 1px solid var(--border);",
		"  border-radius: 6px;",
		"  padding: 3px;",
		"  background: var(--surface);",
		"  box-shadow: 0 10px 24px rgb(0 0 0 / 38%);",
		"}",
		"",
		".chapter-option {",
		"  display: flex;",
		"  width: 100%;",
		"  min-width: 0;",
		"  min-height: 32px;",
		"  align-items: center;",
		"  justify-content: space-between;",
		"  gap: 12px;",
		"  border: 0;",
		"  border-radius: 4px;",
		"  padding: 6px 7px;",
		"  color: var(--text);",
		"  background: transparent;",
		"  text-align: left;",
		"  cursor: pointer;",
		"}",
		"",
		".chapter-option:hover,",
		".chapter-option.active {",
		"  background: var(--surface-hover);",
		"}",
		"",
		".chapter-option span:first-child {",
		"  overflow: hidden;",
		"  text-overflow: ellipsis;",
		"  white-space: nowrap;",
		"}",
		"",
		".chapter-option span:last-child {",
		"  flex: 0 0 auto;",
		"  color: var(--muted);",
		"  font-size: 12px;",
		"  font-variant-numeric: tabular-nums;",
		"  white-space: nowrap;",
		"}",
		"",
		".track-editor label {",
		"  display: flex;",
		"  min-width: 0;",
		"  flex: 1;",
		"  flex-direction: column;",
		"  gap: 4px;",
		"}",
		"",
		".editor-field {",
		"  display: flex;",
		"  min-width: 0;",
		"  flex-direction: column;",
		"  gap: 4px;",
		"}",
		"",
		".track-editor label > span,",
		".editor-field > label {",
		"  color: var(--muted);",
		"  font-size: 12px;",
		"}",
		"",
		".chapter-combobox {",
		"  position: relative;",
		"  min-width: 0;",
		"}",
		"",
		".chapter-combobox input {",
		"  width: 100%;",
		"  padding-right: 36px;",
		"}",
		"",
		".chapter-toggle {",
		"  position: absolute;",
		"  top: 1px;",
		"  right: 1px;",
		"  display: grid;",
		"  width: 32px;",
		"  height: 32px;",
		"  place-items: center;",
		"  border: 0;",
		"  border-radius: 0 5px 5px 0;",
		"  color: var(--muted);",
		"  background: transparent;",
		"  cursor: pointer;",
		"}",
		"",
		".chapter-toggle:hover,",
		".chapter-toggle:focus-visible {",
		"  color: var(--text);",
		"  background: var(--surface-hover);",
		"  outline: none;",
		"}",
		"",
		".chapter-toggle svg {",
		"  transition: transform 120ms ease;",
		"}",
		"",
		".chapter-toggle.open svg {",
		"  transform: rotate(180deg);",
		"}",
		"",
		".chapter-options {",
		"  position: absolute;",
		"  top: calc(100% + 4px);",
		"  right: 0;",
		"  left: 0;",
		"  z-index: 5;",
		"  min-height: 34px;",
		"  max-height: 184px;",
		"  overflow-y: auto;",
		"  border: 1px solid var(--border);",
		"  border-radius: 6px;",
		"  background: var(--surface);",
		"  box-shadow: 0 10px 26px rgb(0 0 0 / 35%);",
		"}",
		"",
		".chapter-option {",
		"  display: grid;",
		"  width: 100%;",
		"  min-width: 0;",
		"  grid-template-columns: minmax(0, 1fr) auto;",
		"  align-items: center;",
		"  gap: 12px;",
		"  border: 0;",
		"  padding: 8px 10px;",
		"  color: var(--text);",
		"  background: transparent;",
		"  text-align: left;",
		"  cursor: pointer;",
		"}",
		"",
		".chapter-option + .chapter-option {",
		"  border-top: 1px solid rgb(56 59 68 / 65%);",
		"}",
		"",
		".chapter-option:hover,",
		".chapter-option.active {",
		"  background: var(--surface-hover);",
		"}",
		"",
		".chapter-option span:first-child {",
		"  overflow: hidden;",
		"  text-overflow: ellipsis;",
		"  white-space: nowrap;",
		"}",
		"",
		".chapter-option span:last-child {",
		"  color: var(--muted);",
		"  font-size: 12px;",
		"  font-variant-numeric: tabular-nums;",
		"  white-space: nowrap;",
		"}",
		"",
		".time-fields {",
		"  display: flex;",
		"  align-items: flex-end;",
		"  gap: 6px;",
		"}",
		"",
		".current-time-button {",
		"  width: 66px;",
		"  height: 34px;",
		"  flex: 0 0 auto;",
		"  gap: 4px;",
		"  color: var(--text);",
		"  background: var(--surface);",
		"}",
		"",
		".editor-error {",
		"  color: var(--danger);",
		"  font-size: 12px;",
		"}",
		"",
		".save-track-button {",
		"  height: 34px;",
		"  gap: 6px;",
		"  color: #fff;",
		"  background: var(--accent);",
		"}",
		"",
		".track-list {",
		"  position: relative;",
		"  min-height: 110px;",
		"  overflow-x: hidden;",
		"  overflow-y: auto;",
		"  overscroll-behavior: contain;",
		"}",
		"",
		".track-row {",
		"  position: relative;",
		"  display: grid;",
		"  min-height: 54px;",
		"  /* 多选 | 歌曲主体 | 编辑 | 删除 */",
		"  grid-template-columns: 30px minmax(0, 1fr) 32px 32px;",
		"  align-items: stretch;",
		"  border-bottom: 1px solid rgb(56 59 68 / 65%);",
		"  /*",
		"   * 行内任意位置都可以长按拖动排序，因此整行不能选中文本：否则长按会拖出选区、",
		"   * 触屏还会弹上下文菜单。触屏的 `touch-action: none` 只加在歌曲主体上（见 `.track-main`），",
		"   * 行内其它位置仍可正常滚动列表。",
		"   */",
		"  user-select: none;",
		"  cursor: grab;",
		"}",
		"",
		".track-row:hover {",
		"  background: var(--surface);",
		"}",
		"",
		".track-row.active {",
		"  box-shadow: inset 3px 0 var(--accent);",
		"  background: #25242a;",
		"}",
		"",
		"/* 勾选态：浅粉色行背景。写在 `.active` 之后，二者同时成立时底色以选中态为准，",
		"   播放中的左侧强调条仍由 `.active` 的 inset 阴影提供。 */",
		".track-row.selected,",
		".track-row.selected:hover {",
		"  background: rgb(251 114 153 / 12%);",
		"}",
		"",
		"/*",
		" * 常驻复选框。",
		" *",
		" * 原生 `<input type=\"checkbox\">` 被透明化后铺满热区，可见方块由 `.row-select-box` 自绘，",
		" * 这样勾选态（粉色底 + 白色对勾）与设计稿一致，同时保留原生键盘/读屏语义。",
		" */",
		".row-select {",
		"  position: relative;",
		"  display: grid;",
		"  place-items: center;",
		"  cursor: pointer;",
		"}",
		"",
		".row-select input {",
		"  position: absolute;",
		"  inset: 0;",
		"  width: 100%;",
		"  height: 100%;",
		"  margin: 0;",
		"  opacity: 0;",
		"  cursor: pointer;",
		"}",
		"",
		".row-select-box {",
		"  display: grid;",
		"  width: 16px;",
		"  height: 16px;",
		"  place-items: center;",
		"  border: 1.5px solid var(--border);",
		"  border-radius: 4px;",
		"  color: transparent;",
		"  background: transparent;",
		"  /* 纯装饰：命中测试必须落到下面那个真实 `input` 上，否则自动化/读屏定位会打架。 */",
		"  pointer-events: none;",
		"}",
		"",
		".row-select:hover .row-select-box {",
		"  border-color: var(--muted);",
		"}",
		"",
		".row-select input:checked + .row-select-box {",
		"  border-color: var(--accent);",
		"  color: #fff;",
		"  background: var(--accent);",
		"}",
		"",
		"/* 键盘可见性：真实 input 被透明化，焦点环要画在自绘方块上。 */",
		".row-select input:focus-visible + .row-select-box {",
		"  outline: 2px solid var(--accent);",
		"  outline-offset: 2px;",
		"}",
		"",
		"/* 批量操作栏：列表的兄弟节点，只占内容高度，不覆盖歌曲也不产生横向溢出。 */",
		".batch-bar {",
		"  display: flex;",
		"  min-width: 0;",
		"  align-items: center;",
		"  gap: 8px;",
		"  border-top: 1px solid var(--border);",
		"  padding: 7px 10px 7px 14px;",
		"  background: #1c1e23;",
		"}",
		"",
		".batch-count {",
		"  min-width: 0;",
		"  flex: 1 1 auto;",
		"  overflow: hidden;",
		"  color: var(--muted);",
		"  font-size: 12px;",
		"  text-overflow: ellipsis;",
		"  white-space: nowrap;",
		"}",
		"",
		".batch-actions {",
		"  display: flex;",
		"  flex: 0 0 auto;",
		"  align-items: center;",
		"  gap: 6px;",
		"}",
		"",
		".batch-button {",
		"  display: inline-flex;",
		"  height: 30px;",
		"  align-items: center;",
		"  justify-content: center;",
		"  gap: 4px;",
		"  border: 0;",
		"  border-radius: 6px;",
		"  padding: 0 10px;",
		"  color: var(--text);",
		"  background: var(--surface);",
		"  font-size: 13px;",
		"  cursor: pointer;",
		"}",
		"",
		".batch-button:hover:not(:disabled) {",
		"  background: var(--surface-hover);",
		"}",
		"",
		".batch-button:disabled {",
		"  cursor: not-allowed;",
		"  opacity: 0.4;",
		"}",
		"",
		"/* 批量删除：危险动作，用强调色填充，与单首删除的图标按钮区分开。 */",
		".batch-button.danger {",
		"  color: #fff;",
		"  background: var(--accent);",
		"}",
		"",
		".batch-button.danger:hover:not(:disabled) {",
		"  background: var(--accent-hover);",
		"}",
		"",
		"/* 键盘排序时行本身可聚焦（每行一个 Tab 停靠点）。 */",
		".track-row:focus-visible {",
		"  outline: 1px solid var(--accent);",
		"  outline-offset: -2px;",
		"}",
		"",
		"/* 拖动中的源行：淡出并去饱和，让落点指示线成为视觉焦点。 */",
		".track-row.reorder-source {",
		"  opacity: 0.45;",
		"  cursor: grabbing;",
		"}",
		"",
		".track-list.reordering {",
		"  cursor: grabbing;",
		"}",
		"",
		"/* 落点插入线：绝对定位在行内，跨行顶边或（末尾时）跨行底边。 */",
		".track-drop-indicator {",
		"  position: absolute;",
		"  z-index: 1;",
		"  top: -1px;",
		"  right: 0;",
		"  left: 0;",
		"  height: 3px;",
		"  border-radius: 2px;",
		"  background: var(--accent);",
		"}",
		"",
		".track-drop-indicator.tail {",
		"  top: auto;",
		"  bottom: 1px;",
		"}",
		"",
		"/* 读屏播报区：只发声不占位（由 useTrackReorder 在拖动排序后写入）。 */",
		".track-reorder-status {",
		"  position: absolute;",
		"  width: 1px;",
		"  height: 1px;",
		"  overflow: hidden;",
		"  clip-path: inset(50%);",
		"  white-space: nowrap;",
		"}",
		"",
		".track-main {",
		"  display: grid;",
		"  min-width: 0;",
		"  grid-template-columns: minmax(0, 1fr) auto;",
		"  align-items: center;",
		"  gap: 7px;",
		"  border: 0;",
		"  padding: 7px 5px 7px 11px;",
		"  color: var(--text);",
		"  background: transparent;",
		"  text-align: left;",
		"  cursor: pointer;",
		"  /* 歌曲主体也支持长按拖动：触屏上要挡住滚动，否则拖动会被浏览器当成列表滚动。 */",
		"  touch-action: none;",
		"}",
		"",
		".track-copy {",
		"  display: flex;",
		"  min-width: 0;",
		"  flex-direction: column;",
		"  gap: 2px;",
		"}",
		"",
		".track-copy strong {",
		"  font-size: 13px;",
		"}",
		"",
		".track-duration {",
		"  padding-left: 6px;",
		"  font-variant-numeric: tabular-nums;",
		"}",
		"",
		".row-action {",
		"  width: 32px;",
		"  min-height: 32px;",
		"  align-self: center;",
		"  border-radius: 5px;",
		"  color: var(--muted);",
		"}",
		"",
		".empty-state {",
		"  display: flex;",
		"  min-height: 118px;",
		"  flex-direction: column;",
		"  align-items: center;",
		"  justify-content: center;",
		"  gap: 7px;",
		"  color: var(--muted);",
		"}",
		"",
		"/* 「批量导入」与通用确认弹窗共用同一套模态外壳规则。 */",
		".import-fav-modal,",
		".modal-overlay {",
		"  position: absolute;",
		"  inset: 0;",
		"  z-index: 10;",
		"  display: grid;",
		"  place-items: center;",
		"  padding: 16px;",
		"  background: rgb(0 0 0 / 45%);",
		"  /* 宿主根节点是 pointer-events: none，弹窗必须自己接收指针事件。 */",
		"  pointer-events: auto;",
		"}",
		"",
		".import-fav-card,",
		".modal-card {",
		"  display: flex;",
		"  width: 100%;",
		"  max-width: 320px;",
		"  max-height: 100%;",
		"  overflow: auto;",
		"  flex-direction: column;",
		"  gap: 10px;",
		"  border: 1px solid var(--border);",
		"  border-radius: 8px;",
		"  padding: 14px;",
		"  background: var(--bg);",
		"  box-shadow: 0 18px 60px rgb(0 0 0 / 42%);",
		"}",
		"",
		".import-fav-card p,",
		".modal-card p {",
		"  margin: 0;",
		"}",
		"",
		".modal-message {",
		"  overflow-wrap: anywhere;",
		"}",
		"",
		".import-fav-form,",
		".import-fav-confirm {",
		"  display: flex;",
		"  flex-direction: column;",
		"  gap: 10px;",
		"}",
		"",
		".import-fav-field {",
		"  display: flex;",
		"  min-width: 0;",
		"  flex-direction: column;",
		"  gap: 4px;",
		"}",
		"",
		".import-fav-field > span {",
		"  color: var(--muted);",
		"  font-size: 12px;",
		"}",
		"",
		".import-fav-form input,",
		".import-fav-field input {",
		"  min-width: 0;",
		"  height: 34px;",
		"  border: 1px solid var(--border);",
		"  border-radius: 6px;",
		"  padding: 0 9px;",
		"  color: var(--text);",
		"  outline: none;",
		"  background: var(--surface);",
		"}",
		"",
		".import-fav-form input:focus,",
		".import-fav-field input:focus {",
		"  border-color: var(--accent);",
		"}",
		"",
		".import-fav-field input[aria-invalid=\"true\"] {",
		"  border-color: var(--danger);",
		"}",
		"",
		".import-fav-actions,",
		".modal-actions {",
		"  display: flex;",
		"  justify-content: flex-end;",
		"  gap: 6px;",
		"}",
		"",
		".import-fav-button,",
		".modal-button {",
		"  display: inline-flex;",
		"  height: 32px;",
		"  align-items: center;",
		"  justify-content: center;",
		"  border: 0;",
		"  border-radius: 6px;",
		"  padding: 0 12px;",
		"  cursor: pointer;",
		"}",
		"",
		".import-fav-button.primary,",
		".modal-button.primary {",
		"  color: #fff;",
		"  background: var(--accent);",
		"}",
		"",
		".import-fav-button.primary:hover,",
		".modal-button.primary:hover {",
		"  background: var(--accent-hover);",
		"}",
		"",
		".import-fav-button.secondary,",
		".modal-button.secondary {",
		"  color: var(--text);",
		"  background: var(--surface);",
		"}",
		"",
		".import-fav-button.secondary:hover,",
		".modal-button.secondary:hover {",
		"  background: var(--surface-hover);",
		"}",
		"",
		".import-fav-button:disabled,",
		".modal-button:disabled {",
		"  cursor: not-allowed;",
		"  opacity: 0.4;",
		"}",
		"",
		".import-fav-status,",
		".import-fav-importing,",
		".import-fav-done {",
		"  display: flex;",
		"  flex-direction: column;",
		"  gap: 10px;",
		"  color: var(--muted);",
		"}",
		"",
		".import-fav-warning,",
		".modal-warning {",
		"  color: var(--danger);",
		"}",
		"",
		".import-fav-name {",
		"  overflow-wrap: anywhere;",
		"  font-weight: 600;",
		"}",
		"",
		".import-fav-note {",
		"  color: var(--muted);",
		"  font-size: 12px;",
		"}",
		"",
		".import-fav-error {",
		"  display: flex;",
		"  flex-direction: column;",
		"  gap: 10px;",
		"  color: var(--danger);",
		"}",
		"",
		".import-progress-track {",
		"  overflow: hidden;",
		"  height: 8px;",
		"  border-radius: 999px;",
		"  background: var(--surface-hover);",
		"}",
		"",
		".import-progress-fill {",
		"  height: 100%;",
		"  border-radius: 999px;",
		"  background: var(--accent);",
		"  transition: width 120ms ease;",
		"}",
		"",
		".import-progress-text {",
		"  color: var(--muted);",
		"  font-size: 12px;",
		"  font-variant-numeric: tabular-nums;",
		"}",
		"",
		"/* 「导入歌单」弹窗（设置的「数据管理 → 导入备份」入口）：外壳与按钮沿用上面 .modal-* 规范。 */",
		".backup-section {",
		"  display: flex;",
		"  flex-direction: column;",
		"  gap: 6px;",
		"}",
		"",
		".backup-section + .backup-section {",
		"  border-top: 1px solid var(--border);",
		"  padding-top: 10px;",
		"}",
		"",
		".backup-note,",
		".backup-status,",
		".backup-error {",
		"  font-size: 12px;",
		"}",
		"",
		".backup-note {",
		"  color: var(--muted);",
		"}",
		"",
		".backup-count {",
		"  font-variant-numeric: tabular-nums;",
		"}",
		"",
		".backup-status {",
		"  color: var(--cyan);",
		"}",
		"",
		".backup-error {",
		"  overflow-wrap: anywhere;",
		"  color: var(--danger);",
		"}",
		"",
		".backup-preview,",
		".backup-done {",
		"  display: flex;",
		"  flex-direction: column;",
		"  gap: 8px;",
		"}",
		"",
		"/* 设置视图：与播放器面板共用容器和拖拽坐标，只把内容换成三个可折叠分区。 */",
		".settings-header {",
		"  justify-content: flex-start;",
		"  gap: 6px;",
		"  padding: 0 8px 0 10px;",
		"}",
		"",
		".settings-title {",
		"  overflow: hidden;",
		"  min-width: 0;",
		"  flex: 1 1 auto;",
		"  font-size: 14px;",
		"  text-overflow: ellipsis;",
		"  white-space: nowrap;",
		"}",
		"",
		".settings-body {",
		"  display: flex;",
		"  min-height: 0;",
		"  flex: 1 1 auto;",
		"  flex-direction: column;",
		"  gap: 6px;",
		"  overflow-y: auto;",
		"  padding: 12px 14px;",
		"  scrollbar-width: thin;",
		"}",
		"",
		"/* 分区之间只用一条分隔线，不做叠层卡片。 */",
		".settings-section {",
		"  display: flex;",
		"  flex-direction: column;",
		"}",
		"",
		".settings-section + .settings-section {",
		"  margin-top: 6px;",
		"  border-top: 1px solid var(--border);",
		"  padding-top: 6px;",
		"}",
		"",
		".settings-section-header {",
		"  display: flex;",
		"  min-height: 36px;",
		"  align-items: center;",
		"  gap: 8px;",
		"  border: 0;",
		"  border-radius: 6px;",
		"  padding: 6px 10px;",
		"  color: var(--text);",
		"  background: var(--surface);",
		"  font-size: 13px;",
		"  text-align: left;",
		"  cursor: pointer;",
		"}",
		"",
		".settings-section-header:hover {",
		"  background: var(--surface-hover);",
		"}",
		"",
		".settings-section-header:focus-visible {",
		"  outline: 2px solid var(--accent);",
		"  outline-offset: 1px;",
		"}",
		"",
		".settings-section-icon {",
		"  display: grid;",
		"  flex: 0 0 auto;",
		"  place-items: center;",
		"  color: var(--accent);",
		"}",
		"",
		".settings-section-title {",
		"  min-width: 0;",
		"  flex: 0 0 auto;",
		"  font-size: 13px;",
		"}",
		"",
		".settings-section-summary {",
		"  overflow: hidden;",
		"  min-width: 0;",
		"  flex: 0 1 auto;",
		"  color: var(--muted-strong);",
		"  font-size: 11px;",
		"  font-variant-numeric: tabular-nums;",
		"  text-align: right;",
		"  text-overflow: ellipsis;",
		"  white-space: nowrap;",
		"}",
		"",
		"/*",
		" * 箭头固定贴右边缘：`margin-left: auto` 吸走标题与箭头之间的剩余空间，",
		" * 因此有没有右侧摘要（「窗口与外观」没有）箭头都在同一列。",
		" */",
		".settings-chevron {",
		"  flex: 0 0 auto;",
		"  margin-left: auto;",
		"  color: var(--muted);",
		"  transition: transform 120ms ease;",
		"}",
		"",
		".settings-section-header[aria-expanded=\"true\"] .settings-chevron {",
		"  transform: rotate(180deg);",
		"}",
		"",
		".settings-section-body {",
		"  display: flex;",
		"  flex-direction: column;",
		"  gap: 8px;",
		"  /* 左右不留内边距：控件右边缘与分区标题行右边缘对齐。 */",
		"  padding: 10px 0 2px;",
		"}",
		"",
		"/* 标签与控件同一行：模式选择和重置位置各占一行，不留大段空白。 */",
		".settings-row {",
		"  display: flex;",
		"  min-height: 32px;",
		"  align-items: center;",
		"  gap: 10px;",
		"}",
		"",
		"/* 标签列定宽，让「打开时」的模式选择器与「悬浮位置」的重置按钮左边缘对齐。 */",
		".settings-label {",
		"  flex: 0 0 auto;",
		"  min-width: 56px;",
		"  color: var(--muted-strong);",
		"  font-size: 12px;",
		"  white-space: nowrap;",
		"}",
		"",
		"/* 左边缘从标签列后开始（与「重置位置」对齐），右边缘铺到分区右边缘。 */",
		".segmented-control {",
		"  display: grid;",
		"  min-width: 0;",
		"  flex: 1 1 auto;",
		"  grid-template-columns: repeat(3, minmax(0, 1fr));",
		"  gap: 2px;",
		"  border: 1px solid var(--border);",
		"  border-radius: 7px;",
		"  padding: 2px;",
		"}",
		"",
		".segment {",
		"  position: relative;",
		"  display: block;",
		"  cursor: pointer;",
		"}",
		"",
		"/* 输入框铺满整段并置顶：点击任意位置都命中真正的控件，键盘与 :focus-visible 也都成立。 */",
		".segment input {",
		"  position: absolute;",
		"  inset: 0;",
		"  z-index: 1;",
		"  width: 100%;",
		"  height: 100%;",
		"  margin: 0;",
		"  opacity: 0;",
		"  cursor: pointer;",
		"}",
		"",
		".segment span {",
		"  position: relative;",
		"  display: block;",
		"  border-radius: 5px;",
		"  padding: 6px 10px;",
		"  color: var(--muted-strong);",
		"  font-size: 11px;",
		"  text-align: center;",
		"  white-space: nowrap;",
		"}",
		"",
		".segment:hover span {",
		"  color: var(--text);",
		"}",
		"",
		".segment input:checked + span {",
		"  color: #fff;",
		"  background: var(--accent);",
		"  font-weight: 700;",
		"}",
		"",
		".segment input:focus-visible + span {",
		"  outline: 2px solid var(--accent-hover);",
		"  outline-offset: 1px;",
		"}",
		"",
		".settings-actions {",
		"  display: flex;",
		"  gap: 10px;",
		"}",
		"",
		"/* 中性按钮：恢复备份是覆盖操作，不用强调色把它做成首选动作。 */",
		".settings-action {",
		"  display: flex;",
		"  min-height: 34px;",
		"  flex: 0 0 auto;",
		"  align-items: center;",
		"  justify-content: center;",
		"  gap: 6px;",
		"  border: 1px solid #484b54;",
		"  border-radius: 6px;",
		"  padding: 0 12px;",
		"  color: var(--text);",
		"  background: var(--surface-hover);",
		"  font-size: 11px;",
		"  cursor: pointer;",
		"}",
		"",
		".settings-actions > .settings-action {",
		"  flex: 1 1 0;",
		"}",
		"",
		".settings-action:hover:not(:disabled) {",
		"  border-color: var(--muted);",
		"}",
		"",
		".settings-action:focus-visible {",
		"  outline: 2px solid var(--accent);",
		"  outline-offset: 1px;",
		"}",
		"",
		".settings-status {",
		"  color: var(--cyan);",
		"  font-size: 11px;",
		"}",
		"",
		".settings-error {",
		"  overflow-wrap: anywhere;",
		"  color: var(--danger);",
		"  font-size: 11px;",
		"}",
		"",
		".settings-warning {",
		"  display: grid;",
		"  grid-template-columns: auto minmax(0, 1fr);",
		"  align-items: center;",
		"  gap: 8px;",
		"  border-radius: 6px;",
		"  padding: 8px 10px;",
		"  color: #e7c49d;",
		"  background: #27231f;",
		"  font-size: 10px;",
		"  line-height: 1.45;",
		"}",
		"",
		".settings-warning-badge {",
		"  display: grid;",
		"  width: 16px;",
		"  height: 16px;",
		"  place-items: center;",
		"  border-radius: 50%;",
		"  color: #ffc078;",
		"  background: #59412c;",
		"  font-size: 10px;",
		"  font-weight: 700;",
		"}",
		"",
		".settings-about {",
		"  display: grid;",
		"  grid-template-columns: auto minmax(0, 1fr);",
		"  gap: 6px 10px;",
		"  margin: 0;",
		"  font-size: 11px;",
		"}",
		"",
		".settings-about dt {",
		"  color: var(--muted-strong);",
		"}",
		"",
		".settings-about dd {",
		"  overflow-wrap: anywhere;",
		"  margin: 0;",
		"}",
		"",
		".settings-footnote {",
		"  color: var(--muted-strong);",
		"  font-size: 10px;",
		"}",
		"",
		"@media (max-width: 520px) {",
		"  .player-panel {",
		"    right: 12px;",
		"    bottom: 12px;",
		"    max-height: calc(100vh - 24px);",
		"  }",
		"",
		"  .floating-button {",
		"    right: 16px;",
		"    bottom: 64px;",
		"  }",
		"",
		"  .volume-control {",
		"    width: 76px;",
		"  }",
		"",
		"  .volume-range {",
		"    width: 42px;",
		"  }",
		"}",
		"",
		"@media (max-width: 340px) {",
		"  .minimal-player {",
		"    gap: 1px;",
		"    padding-inline: 4px;",
		"  }",
		"",
		"  .transport-minimal .icon-button,",
		"  .minimal-player > .minimal-action-button {",
		"    width: 24px;",
		"    height: 24px;",
		"  }",
		"",
		"  .circular-play-control,",
		"  .circular-progress {",
		"    width: 36px;",
		"    height: 36px;",
		"  }",
		"",
		"  .transport-minimal .play-button {",
		"    width: 28px;",
		"    height: 28px;",
		"  }",
		"",
		"  .transport-minimal .volume-control {",
		"    width: 56px;",
		"  }",
		"",
		"  .transport-minimal .volume-range {",
		"    width: 32px;",
		"  }",
		"}",
		""
	].join("\n");
	var _style = (b, a = document.createElement("style")) => (a.append(b), a);
	var styles_css_default = _style(styles_default);
	var version = "0.1.11";
	function SvgIcon({ size = 24, strokeWidth = 2, children, ...props }) {
		return (0, preact_jsx_runtime.jsx)("svg", {
			xmlns: "http://www.w3.org/2000/svg",
			width: size,
			height: size,
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": strokeWidth,
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			focusable: "false",
			...props,
			children
		});
	}
	function BrandLogo({ size = 24, ...props }) {
		return (0, preact_jsx_runtime.jsxs)("svg", {
			xmlns: "http://www.w3.org/2000/svg",
			width: size,
			height: size,
			viewBox: "0 0 1024 1024",
			focusable: "false",
			...props,
			children: [
				(0, preact_jsx_runtime.jsx)("defs", { children: (0, preact_jsx_runtime.jsxs)("linearGradient", {
					id: "bmp-brand-logo-tile",
					x1: "0",
					y1: "0",
					x2: "1",
					y2: "1",
					children: [(0, preact_jsx_runtime.jsx)("stop", {
						offset: "0",
						"stop-color": "#ff82a6"
					}), (0, preact_jsx_runtime.jsx)("stop", {
						offset: "1",
						"stop-color": "#f05284"
					})]
				}) }),
				(0, preact_jsx_runtime.jsx)("rect", {
					width: "1024",
					height: "1024",
					rx: "224",
					fill: "url(#bmp-brand-logo-tile)"
				}),
				(0, preact_jsx_runtime.jsxs)("g", {
					fill: "none",
					stroke: "#fff",
					"stroke-linecap": "round",
					"stroke-linejoin": "round",
					children: [(0, preact_jsx_runtime.jsx)("path", {
						d: "M405 279 331 205M619 279l74-74",
						"stroke-width": "32"
					}), (0, preact_jsx_runtime.jsx)("rect", {
						x: "214",
						y: "285",
						width: "596",
						height: "470",
						rx: "96",
						"stroke-width": "42"
					})]
				}),
				(0, preact_jsx_runtime.jsx)("path", {
					d: "M380 412c0-18 20-29 36-20l177 103c16 9 16 32 0 41L416 639c-16 9-36-2-36-20V412Z",
					transform: "translate(-34 0)",
					fill: "#fff"
				}),
				(0, preact_jsx_runtime.jsxs)("g", {
					fill: "#fff",
					children: [
						(0, preact_jsx_runtime.jsx)("rect", {
							x: "612",
							y: "474",
							width: "30",
							height: "112",
							rx: "15"
						}),
						(0, preact_jsx_runtime.jsx)("rect", {
							x: "661",
							y: "438",
							width: "30",
							height: "184",
							rx: "15"
						}),
						(0, preact_jsx_runtime.jsx)("rect", {
							x: "710",
							y: "492",
							width: "30",
							height: "76",
							rx: "15"
						})
					]
				})
			]
		});
	}
	function AppWindow(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [
				(0, preact_jsx_runtime.jsx)("rect", {
					x: "2",
					y: "4",
					width: "20",
					height: "16",
					rx: "2"
				}),
				(0, preact_jsx_runtime.jsx)("path", { d: "M10 4v4" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M2 8h20" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M6 4v4" })
			]
		});
	}
	function ArrowLeft(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [(0, preact_jsx_runtime.jsx)("path", { d: "m12 19-7-7 7-7" }), (0, preact_jsx_runtime.jsx)("path", { d: "M19 12H5" })]
		});
	}
	function Check(props) {
		return (0, preact_jsx_runtime.jsx)(SvgIcon, {
			...props,
			children: (0, preact_jsx_runtime.jsx)("path", { d: "M20 6 9 17l-5-5" })
		});
	}
	function ChevronDown(props) {
		return (0, preact_jsx_runtime.jsx)(SvgIcon, {
			...props,
			children: (0, preact_jsx_runtime.jsx)("path", { d: "m6 9 6 6 6-6" })
		});
	}
	function Clock3(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [(0, preact_jsx_runtime.jsx)("circle", {
				cx: "12",
				cy: "12",
				r: "10"
			}), (0, preact_jsx_runtime.jsx)("path", { d: "M12 6v6h4" })]
		});
	}
	function Database(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [
				(0, preact_jsx_runtime.jsx)("ellipse", {
					cx: "12",
					cy: "5",
					rx: "9",
					ry: "3"
				}),
				(0, preact_jsx_runtime.jsx)("path", { d: "M3 5v14a9 3 0 0 0 18 0V5" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M3 12a9 3 0 0 0 18 0" })
			]
		});
	}
	function Download(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [
				(0, preact_jsx_runtime.jsx)("path", { d: "M12 3v12" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "m7 10 5 5 5-5" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" })
			]
		});
	}
	function Headphones(props) {
		return (0, preact_jsx_runtime.jsx)(SvgIcon, {
			...props,
			children: (0, preact_jsx_runtime.jsx)("path", { d: "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" })
		});
	}
	function Info(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [
				(0, preact_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "12",
					r: "10"
				}),
				(0, preact_jsx_runtime.jsx)("path", { d: "M12 16v-4" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M12 8h.01" })
			]
		});
	}
	function ListMusic(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [
				(0, preact_jsx_runtime.jsx)("path", { d: "M16 5H3" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M11 12H3" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M11 19H3" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M21 16V5" }),
				(0, preact_jsx_runtime.jsx)("circle", {
					cx: "18",
					cy: "16",
					r: "3"
				})
			]
		});
	}
	function Music2(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [(0, preact_jsx_runtime.jsx)("circle", {
				cx: "8",
				cy: "18",
				r: "4"
			}), (0, preact_jsx_runtime.jsx)("path", { d: "M12 18V2l7 4" })]
		});
	}
	function Minimize2(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [
				(0, preact_jsx_runtime.jsx)("path", { d: "m14 10 7-7" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M20 10h-6V4" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "m3 21 7-7" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M4 14h6v6" })
			]
		});
	}
	function Maximize2(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [
				(0, preact_jsx_runtime.jsx)("path", { d: "M15 3h6v6" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "m21 3-7 7" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "m3 21 7-7" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M9 21H3v-6" })
			]
		});
	}
	function Pause(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [(0, preact_jsx_runtime.jsx)("rect", {
				x: "14",
				y: "3",
				width: "5",
				height: "18",
				rx: "1"
			}), (0, preact_jsx_runtime.jsx)("rect", {
				x: "5",
				y: "3",
				width: "5",
				height: "18",
				rx: "1"
			})]
		});
	}
	function Pencil(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [(0, preact_jsx_runtime.jsx)("path", { d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" }), (0, preact_jsx_runtime.jsx)("path", { d: "m15 5 4 4" })]
		});
	}
	function Play(props) {
		return (0, preact_jsx_runtime.jsx)(SvgIcon, {
			...props,
			children: (0, preact_jsx_runtime.jsx)("path", { d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" })
		});
	}
	function Plus(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [(0, preact_jsx_runtime.jsx)("path", { d: "M5 12h14" }), (0, preact_jsx_runtime.jsx)("path", { d: "M12 5v14" })]
		});
	}
	function Repeat(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [
				(0, preact_jsx_runtime.jsx)("path", { d: "m17 2 4 4-4 4" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M3 11v-1a4 4 0 0 1 4-4h14" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "m7 22-4-4 4-4" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M21 13v1a4 4 0 0 1-4 4H3" })
			]
		});
	}
	function Repeat1(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [
				(0, preact_jsx_runtime.jsx)("path", { d: "m17 2 4 4-4 4" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M3 11v-1a4 4 0 0 1 4-4h14" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "m7 22-4-4 4-4" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M21 13v1a4 4 0 0 1-4 4H3" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M11 10h1v4" })
			]
		});
	}
	function RotateCcw(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [(0, preact_jsx_runtime.jsx)("path", { d: "M3 12a9 9 0 1 0 3-6.7L3 8" }), (0, preact_jsx_runtime.jsx)("path", { d: "M3 3v5h5" })]
		});
	}
	function Save(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [
				(0, preact_jsx_runtime.jsx)("path", { d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M7 3v4a1 1 0 0 0 1 1h7" })
			]
		});
	}
	function Settings({ size = 24, ...props }) {
		return (0, preact_jsx_runtime.jsx)("svg", {
			xmlns: "http://www.w3.org/2000/svg",
			width: size,
			height: size,
			viewBox: "0 0 1024 1024",
			fill: "currentColor",
			focusable: "false",
			...props,
			children: (0, preact_jsx_runtime.jsx)("path", { d: "M469.333333 60.693333a85.333333 85.333333 0 0 1 85.333334 0l326.826666 188.714667a85.333333 85.333333 0 0 1 42.666667 73.898667v377.386666a85.333333 85.333333 0 0 1-42.666667 73.898667L554.666667 963.306667a85.333333 85.333333 0 0 1-85.333334 0L142.506667 774.592a85.333333 85.333333 0 0 1-42.666667-73.898667v-377.386666a85.333333 85.333333 0 0 1 42.666667-73.898667z m42.666667 73.898667L185.173333 323.306667v377.386666L512 889.408l326.826667-188.714667v-377.386666L512 134.592zM512 341.333333a170.666667 170.666667 0 1 1 0 341.333334 170.666667 170.666667 0 0 1 0-341.333334z m0 85.333334a85.333333 85.333333 0 1 0 0 170.666666 85.333333 85.333333 0 0 0 0-170.666666z" })
		});
	}
	function Shuffle(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [
				(0, preact_jsx_runtime.jsx)("path", { d: "m18 14 4 4-4 4" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "m18 2 4 4-4 4" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M2 6h1.972a4 4 0 0 1 3.6 2.2" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" })
			]
		});
	}
	function SkipBack(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [(0, preact_jsx_runtime.jsx)("path", { d: "M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z" }), (0, preact_jsx_runtime.jsx)("path", { d: "M3 20V4" })]
		});
	}
	function SkipForward(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [(0, preact_jsx_runtime.jsx)("path", { d: "M21 4v16" }), (0, preact_jsx_runtime.jsx)("path", { d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z" })]
		});
	}
	function StarPlus(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [
				(0, preact_jsx_runtime.jsx)("path", { d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" }),
				(0, preact_jsx_runtime.jsx)("path", {
					d: "M12 9.9v4.6",
					"stroke-width": 1.4
				}),
				(0, preact_jsx_runtime.jsx)("path", {
					d: "M9.7 12.2h4.6",
					"stroke-width": 1.4
				})
			]
		});
	}
	function Trash2(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [
				(0, preact_jsx_runtime.jsx)("path", { d: "M10 11v6" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M14 11v6" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M3 6h18" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" })
			]
		});
	}
	function Upload(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [
				(0, preact_jsx_runtime.jsx)("path", { d: "M12 15V3" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "m7 8 5-5 5 5" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" })
			]
		});
	}
	function Volume2(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [
				(0, preact_jsx_runtime.jsx)("path", { d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M16 9a5 5 0 0 1 0 6" }),
				(0, preact_jsx_runtime.jsx)("path", { d: "M19.364 18.364a9 9 0 0 0 0-12.728" })
			]
		});
	}
	function VolumeX(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [
				(0, preact_jsx_runtime.jsx)("path", { d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" }),
				(0, preact_jsx_runtime.jsx)("line", {
					x1: "22",
					x2: "16",
					y1: "9",
					y2: "15"
				}),
				(0, preact_jsx_runtime.jsx)("line", {
					x1: "16",
					x2: "22",
					y1: "9",
					y2: "15"
				})
			]
		});
	}
	function X(props) {
		return (0, preact_jsx_runtime.jsxs)(SvgIcon, {
			...props,
			children: [(0, preact_jsx_runtime.jsx)("path", { d: "M18 6 6 18" }), (0, preact_jsx_runtime.jsx)("path", { d: "m6 6 12 12" })]
		});
	}
	function readRecord$1(value) {
		return value !== null && typeof value === "object" ? value : void 0;
	}
	function createAbortError() {
		return Object.assign(new Error("已中止导入"), { name: "AbortError" });
	}
	function sleep(ms, signal) {
		return new Promise((resolve, reject) => {
			if (signal?.aborted) {
				reject(createAbortError());
				return;
			}
			const onAbort = () => {
				clearTimeout(timer);
				reject(createAbortError());
			};
			const timer = setTimeout(() => {
				signal?.removeEventListener("abort", onAbort);
				resolve();
			}, ms);
			signal?.addEventListener("abort", onAbort, { once: true });
		});
	}
	function randomDelay(signal) {
		return sleep(800 + Math.random() * 700, signal);
	}
	function asNetworkError(error, fallback) {
		return error instanceof Error ? error : new Error(fallback);
	}
	var VideoUnavailableError = class extends Error {
		constructor(message) {
			super(message);
			this.name = "VideoUnavailableError";
		}
	};
	function isVideoUnavailableError(error) {
		return error instanceof VideoUnavailableError;
	}
	var VIEW_URL$1 = "https://api.bilibili.com/x/web-interface/view";
	var VIDEO_TRACK_PREFIX = "video";
	function videoPlaylistId(bvid) {
		return `video-${bvid}`;
	}
	function trackIdFor(idPrefix, bvid, page) {
		return `${idPrefix}-${bvid}-p${page}`;
	}
	function buildEntryTracks(idPrefix, entry, parts, source, now = Date.now()) {
		if (!entry.bvid.trim()) return [];
		if (parts.length > 1) return parts.flatMap((part) => buildTrack(idPrefix, entry, source, now, {
			page: part.page,
			cid: part.cid,
			title: readSplitTitle(entry.title, part),
			duration: part.duration > 0 ? part.duration : entry.duration
		}));
		const part = parts[0];
		return buildTrack(idPrefix, entry, source, now, {
			page: part?.page ?? 1,
			cid: part?.cid ?? 0,
			title: entry.title || entry.bvid,
			duration: entry.duration
		});
	}
	async function fetchVideoDetail(bvid, options = {}) {
		const fetcher = options.fetcher ?? fetch;
		const url = new URL(VIEW_URL$1);
		url.searchParams.set("bvid", bvid);
		let response;
		try {
			response = await fetcher(url, {
				credentials: "include",
				signal: options.signal
			});
		} catch (error) {
			throw asNetworkError(error, "网络异常，导入失败");
		}
		if (response.status === 412) throw new Error("请求过于频繁，已触发 B 站风控，请稍后再试");
		if (!response.ok) throw new Error(`网络异常（HTTP ${response.status}）`);
		let payload;
		try {
			payload = await response.json();
		} catch {
			throw new Error("网络异常，导入失败");
		}
		const root = readRecord$1(payload);
		if (root?.code !== 0) {
			const message = videoCodeMessage(root?.code, root?.message);
			throw isUnavailableVideoCode(root?.code) ? new VideoUnavailableError(message) : new Error(message);
		}
		const data = readRecord$1(root?.data);
		if (!data) throw new VideoUnavailableError("视频不存在或链接无效");
		const detail = readVideoDetail(data);
		if (!detail.bvid.trim()) throw new VideoUnavailableError("视频不存在或链接无效");
		return detail;
	}
	function buildTrack(idPrefix, entry, source, now, slot) {
		return [{
			id: trackIdFor(idPrefix, entry.bvid, slot.page),
			bvid: entry.bvid,
			...slot.cid > 0 ? { cid: slot.cid } : {},
			...slot.page > 1 ? { page: slot.page } : {},
			title: slot.title,
			...entry.uploader ? { uploader: entry.uploader } : {},
			...entry.cover ? { cover: entry.cover } : {},
			startTime: 0,
			duration: slot.duration,
			addedAt: now,
			source
		}];
	}
	function readSplitTitle(videoTitle, part) {
		const base = videoTitle || part.title || `P${part.page}`;
		const partTitle = part.title.trim();
		return partTitle ? `${base} [P${part.page}] ${partTitle}` : `${base} [P${part.page}]`;
	}
	function readVideoDetail(data) {
		const owner = readRecord$1(data.owner);
		const ownerMid = readIdValue(owner?.mid);
		const ownerName = typeof owner?.name === "string" && owner.name.trim() ? owner.name.trim() : void 0;
		const season = readRecord$1(data.ugc_season);
		const seasonId = readIdValue(season?.id) ?? readIdValue(data.season_id);
		const seasonTitle = typeof season?.title === "string" && season.title.trim() ? season.title.trim() : void 0;
		const seasonOwnerMid = readIdValue(season?.mid) ?? ownerMid;
		return {
			bvid: typeof data.bvid === "string" ? data.bvid : "",
			title: typeof data.title === "string" ? data.title.trim() : "",
			...readHttpsUrl(data.pic) ? { cover: readHttpsUrl(data.pic) } : {},
			duration: readPositiveNumber(data.duration) ?? 0,
			...ownerName ? { ownerName } : {},
			...ownerMid ? { ownerMid } : {},
			pages: readParts(data.pages),
			...seasonId ? { seasonId } : {},
			...seasonTitle ? { seasonTitle } : {},
			...seasonId && seasonOwnerMid ? { seasonOwnerMid } : {}
		};
	}
	function readParts(value) {
		if (!Array.isArray(value)) return [];
		return value.flatMap((entry, index) => {
			const record = readRecord$1(entry);
			if (!record) return [];
			return [{
				page: readPositiveInteger(record.page) ?? index + 1,
				cid: readPositiveInteger(record.cid) ?? 0,
				title: typeof record.part === "string" ? record.part.trim() : "",
				duration: readPositiveNumber(record.duration) ?? 0
			}];
		});
	}
	function isUnavailableVideoCode(code) {
		return code === -404 || code === -400 || code === 62002 || code === 62004;
	}
	function videoCodeMessage(code, message) {
		if (code === -101) return "需要登录 Bilibili 账号";
		if (code === -403) return "无权访问该视频";
		if (code === -404 || code === -400 || code === 62002 || code === 62004) return "视频不存在或已被删除";
		return `视频信息获取失败：${typeof message === "string" && message.trim() && message !== "0" ? message.trim() : "导入失败"}`;
	}
	function readHttpsUrl(value) {
		return typeof value === "string" && value.trim() ? value.trim().replace(/^http:/i, "https:") : void 0;
	}
	function readIdValue(value) {
		if (typeof value === "number" && Number.isFinite(value)) return String(value);
		if (typeof value === "string" && /^\d+$/.test(value.trim())) return value.trim();
	}
	function readPositiveInteger(value) {
		return typeof value === "number" && Number.isInteger(value) && value > 0 ? value : void 0;
	}
	function readPositiveNumber(value) {
		return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : void 0;
	}
	var FAV_LIST_URL = "https://api.bilibili.com/x/v3/fav/resource/list";
	var PAGE_SIZE$1 = 20;
	function favoritePlaylistId(fid) {
		return `favorite-${fid}`;
	}
	function readFavEntry(media) {
		const item = readRecord$1(media);
		if (!item) return;
		const type = item.type;
		const bvid = item.bvid;
		if (type !== 2 || typeof bvid !== "string" || !bvid.trim()) return;
		const attr = item.attr;
		if (typeof attr === "number" && attr !== 0) return;
		const title = typeof item.title === "string" ? item.title.trim() : "";
		const uploader = readRecord$1(item.upper)?.name;
		const rawCover = item.cover;
		const cover = typeof rawCover === "string" && rawCover.trim() ? rawCover.trim().replace(/^http:/i, "https:") : void 0;
		const duration = typeof item.duration === "number" && Number.isFinite(item.duration) && item.duration > 0 ? item.duration : 0;
		const partCount = typeof item.page === "number" && Number.isInteger(item.page) && item.page > 0 ? item.page : 1;
		return {
			track: {
				bvid,
				title: title || bvid,
				...typeof uploader === "string" && uploader.trim() ? { uploader: uploader.trim() } : {},
				...cover ? { cover } : {},
				duration
			},
			partCount
		};
	}
	async function fetchFavFolderInfo(fid, options = {}) {
		const page = await requestFavPage(fid, 1, options);
		const name = readTitle(page.info);
		if (!name) throw new Error("收藏夹不存在或链接无效");
		const ownerMid = readMid$1(page.info);
		return {
			name,
			mediaCount: readMediaCount(page.info),
			...ownerMid ? { ownerMid } : {}
		};
	}
	async function fetchFavFolder(fid, options = {}) {
		const delay = options.delay ?? randomDelay;
		const idPrefix = favoritePlaylistId(fid);
		const tracks = [];
		let name = "";
		let total = 0;
		let skipped = 0;
		let processed = 0;
		let pn = 1;
		for (;;) {
			if (options.signal?.aborted) throw createAbortError();
			const page = await requestFavPage(fid, pn, options);
			if (pn === 1) {
				name = readTitle(page.info);
				total = readMediaCount(page.info);
			}
			for (const media of page.medias) {
				const entry = readFavEntry(media);
				if (!entry) skipped += 1;
				else if (entry.partCount > 1) {
					await delay(options.signal);
					try {
						const detail = await fetchVideoDetail(entry.track.bvid, {
							signal: options.signal,
							fetcher: options.fetcher
						});
						tracks.push(...buildEntryTracks(idPrefix, entry.track, detail.pages, "favorite"));
					} catch (error) {
						if (!isVideoUnavailableError(error)) throw error;
						skipped += 1;
						console.warn("[Bilibili Music Player] 跳过不可用视频", {
							bvid: entry.track.bvid,
							title: entry.track.title,
							reason: error instanceof Error ? error.message : String(error)
						});
					}
				} else tracks.push(...buildEntryTracks(idPrefix, entry.track, [], "favorite"));
				processed += 1;
				options.onProgress?.({
					loaded: processed,
					total: total || processed,
					skipped
				});
			}
			if (!page.hasMore) break;
			await delay(options.signal);
			pn += 1;
		}
		return {
			name,
			tracks,
			skipped
		};
	}
	async function requestFavPage(fid, pn, options) {
		const fetcher = options.fetcher ?? fetch;
		const url = new URL(FAV_LIST_URL);
		url.searchParams.set("media_id", fid);
		url.searchParams.set("ps", String(PAGE_SIZE$1));
		url.searchParams.set("pn", String(pn));
		url.searchParams.set("platform", "web");
		let response;
		try {
			response = await fetcher(url, {
				credentials: "include",
				signal: options.signal
			});
		} catch (error) {
			throw asNetworkError(error, "网络异常，导入失败");
		}
		if (response.status === 412) throw new Error("请求过于频繁，已触发 B 站风控，请稍后再试");
		if (!response.ok) throw new Error(`网络异常（HTTP ${response.status}）`);
		let payload;
		try {
			payload = await response.json();
		} catch {
			throw new Error("网络异常，导入失败");
		}
		const root = readRecord$1(payload);
		if (root?.code !== 0) throw new Error(favCodeMessage(root?.code, root?.message));
		const data = readRecord$1(root?.data);
		const info = readRecord$1(data?.info);
		assertFavOwner(info, pn, options);
		return {
			info,
			medias: Array.isArray(data?.medias) ? data.medias : [],
			hasMore: data?.has_more === true
		};
	}
	function assertFavOwner(info, pn, options) {
		if (pn !== 1 || options.expectedOwnerMid === void 0) return;
		const folderMid = readMid$1(info);
		if (folderMid !== void 0 && folderMid !== options.expectedOwnerMid) throw new Error("链接与收藏夹不匹配：解析出的收藏夹不属于该 UP 主，可能不是收藏夹链接。已停止导入。");
	}
	function readTitle(info) {
		return typeof info?.title === "string" ? info.title.trim() : "";
	}
	function readMediaCount(info) {
		const value = info?.media_count;
		return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 0;
	}
	function readMid$1(info) {
		const raw = info?.mid ?? readRecord$1(info?.upper)?.mid;
		if (typeof raw === "number" && Number.isFinite(raw)) return String(raw);
		if (typeof raw === "string" && /^\d+$/.test(raw.trim())) return raw.trim();
	}
	function favCodeMessage(code, message) {
		if (code === -101) return "需要登录 Bilibili 账号";
		if (code === -403) return "收藏夹为私密或无权访问";
		if (code === -400) return "收藏夹不存在或链接无效";
		return `收藏夹获取失败：${typeof message === "string" && message.trim() && message !== "0" ? message.trim() : "导入失败"}`;
	}
	var SEASON_ARCHIVES_URL = "https://api.bilibili.com/x/polymer/web-space/seasons_archives_list";
	var PAGE_SIZE = 100;
	var MAX_PAGES = 200;
	var FALLBACK_MID = "1";
	var PAGE_DELAY_MIN_MS = 200;
	var PAGE_DELAY_JITTER_MS = 200;
	var RISK_BACKOFF_MS = [
		1e3,
		2e3,
		4e3
	];
	var SeasonRiskControlError = class extends Error {
		constructor(message) {
			super(message);
			this.name = "SeasonRiskControlError";
		}
	};
	function seasonPageDelay(signal) {
		return sleep(PAGE_DELAY_MIN_MS + Math.random() * PAGE_DELAY_JITTER_MS, signal);
	}
	function seasonPlaylistId(seasonId) {
		return `season-${seasonId}`;
	}
	function readSeasonEntry(archive) {
		const item = readRecord$1(archive);
		if (!item) return;
		const bvid = item.bvid;
		if (typeof bvid !== "string" || !bvid.trim()) return;
		const title = typeof item.title === "string" ? item.title.trim() : "";
		const rawCover = item.pic;
		const cover = typeof rawCover === "string" && rawCover.trim() ? rawCover.trim().replace(/^http:/i, "https:") : void 0;
		const duration = typeof item.duration === "number" && Number.isFinite(item.duration) && item.duration > 0 ? item.duration : 0;
		return {
			bvid,
			title: title || bvid,
			...cover ? { cover } : {},
			duration
		};
	}
	async function fetchSeasonInfo(seasonId, options = {}) {
		const page = await requestSeasonPage(seasonId, 1, options);
		const name = readSeasonName(page.meta);
		if (!name) throw new Error("合集不存在或链接无效");
		const ownerMid = readMid(page.meta);
		return {
			name,
			total: readTotal(page.meta, page.page),
			...ownerMid ? { ownerMid } : {}
		};
	}
	async function fetchSeason(seasonId, options = {}) {
		const delay = options.delay ?? seasonPageDelay;
		const idPrefix = seasonPlaylistId(seasonId);
		const tracks = [];
		let name = "";
		let total = 0;
		let skipped = 0;
		let processed = 0;
		let pageNum = 1;
		for (;;) {
			if (options.signal?.aborted) throw createAbortError();
			const page = await requestSeasonPageWithBackoff(seasonId, pageNum, options);
			if (pageNum === 1) {
				name = readSeasonName(page.meta);
				total = readTotal(page.meta, page.page);
			}
			for (const archive of page.archives) {
				const entry = readSeasonEntry(archive);
				if (entry) tracks.push(...buildEntryTracks(idPrefix, entry, [], "collection"));
				else skipped += 1;
				processed += 1;
				options.onProgress?.({
					loaded: processed,
					total: total || processed
				});
			}
			if (total > 0 && processed >= total) break;
			if (page.archives.length === 0 || pageNum >= MAX_PAGES) break;
			await delay(options.signal);
			pageNum += 1;
		}
		return {
			name,
			tracks,
			skipped
		};
	}
	async function requestSeasonPageWithBackoff(seasonId, pageNum, options) {
		const wait = options.wait ?? sleep;
		for (let attempt = 0;; attempt += 1) try {
			return await requestSeasonPage(seasonId, pageNum, options);
		} catch (error) {
			if (!(error instanceof SeasonRiskControlError) || attempt >= RISK_BACKOFF_MS.length) throw error;
			await wait(RISK_BACKOFF_MS[attempt], options.signal);
		}
	}
	async function requestSeasonPage(seasonId, pageNum, options) {
		const fetcher = options.fetcher ?? fetch;
		const url = new URL(SEASON_ARCHIVES_URL);
		url.searchParams.set("mid", options.mid ?? FALLBACK_MID);
		url.searchParams.set("season_id", seasonId);
		url.searchParams.set("sort_reverse", "false");
		url.searchParams.set("page_num", String(pageNum));
		url.searchParams.set("page_size", String(PAGE_SIZE));
		let response;
		try {
			response = await fetcher(url, {
				credentials: "include",
				signal: options.signal
			});
		} catch (error) {
			throw asNetworkError(error, "网络异常，导入失败");
		}
		if (response.status === 412) throw new SeasonRiskControlError("请求过于频繁，已触发 B 站风控，请稍后再试");
		if (!response.ok) throw new Error(`网络异常（HTTP ${response.status}）`);
		let payload;
		try {
			payload = await response.json();
		} catch {
			throw new Error("网络异常，导入失败");
		}
		const root = readRecord$1(payload);
		if (root?.code !== 0) {
			const message = seasonCodeMessage(root?.code, root?.message);
			throw isRiskControlCode(root?.code) ? new SeasonRiskControlError(message) : new Error(message);
		}
		const data = readRecord$1(root?.data);
		return {
			meta: readRecord$1(data?.meta),
			page: readRecord$1(data?.page),
			archives: Array.isArray(data?.archives) ? data.archives : []
		};
	}
	function readSeasonName(meta) {
		const title = typeof meta?.title === "string" ? meta.title.trim() : "";
		if (title) return title;
		return typeof meta?.name === "string" ? meta.name.trim() : "";
	}
	function readTotal(meta, page) {
		return toCount(meta?.total) || toCount(page?.total);
	}
	function toCount(value) {
		return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 0;
	}
	function readMid(meta) {
		const raw = meta?.mid;
		if (typeof raw === "number" && Number.isFinite(raw)) return String(raw);
		if (typeof raw === "string" && /^\d+$/.test(raw.trim())) return raw.trim();
	}
	function isRiskControlCode(code) {
		return code === -352 || code === -412;
	}
	function seasonCodeMessage(code, message) {
		if (code === -101) return "需要登录 Bilibili 账号";
		if (code === -352 || code === -412) return "请求被 B 站风控拦截，请稍后再试或刷新页面";
		if (code === -404 || code === 11010) return "合集不存在或链接无效";
		return `合集获取失败：${typeof message === "string" && message.trim() && message !== "0" ? message.trim() : "导入失败"}`;
	}
	var VIDEO_PATH$1 = /\/video\/(BV[0-9A-Za-z]+)/;
	var FAVLIST_MEDIA_PATH = /\/medialist\/detail\/ml(\d+)/i;
	function parseImportUrl(url) {
		const input = url.trim();
		if (!input) return { kind: "unknown" };
		let parsed;
		try {
			parsed = new URL(input);
		} catch {
			return { kind: "unknown" };
		}
		if (!isBilibiliHost$1(parsed.hostname)) return { kind: "unknown" };
		const video = parsed.pathname.match(VIDEO_PATH$1);
		if (video) return {
			kind: "video",
			target: { bvid: video[1] }
		};
		const ownerMid = readOwnerMid(parsed);
		const isCreatedFolder = parsed.searchParams.get("ftype") === "create";
		if (parsed.searchParams.get("ctype") === "21" && !isCreatedFolder) {
			const seasonId = parsed.searchParams.get("fid");
			if (seasonId && /^\d+$/.test(seasonId)) return {
				kind: "season",
				target: {
					seasonId,
					...ownerMid ? { mid: ownerMid } : {}
				}
			};
			return { kind: "unknown" };
		}
		if (parsed.searchParams.has("sid") || /\/lists(\/|$)/i.test(parsed.pathname)) return {
			kind: "unsupported",
			message: "这是合集/列表页链接，请改用收藏页 favlist 里的链接。"
		};
		const fid = parsed.searchParams.get("fid");
		if (fid && /^\d+$/.test(fid)) return {
			kind: "folder",
			target: {
				fid,
				...ownerMid ? { ownerMid } : {}
			}
		};
		const mediaListMatch = parsed.pathname.match(FAVLIST_MEDIA_PATH);
		if (mediaListMatch) return {
			kind: "folder",
			target: { fid: mediaListMatch[1] }
		};
		return { kind: "unknown" };
	}
	function readOwnerMid(url) {
		if (url.hostname.toLowerCase() !== "space.bilibili.com") return;
		return url.pathname.match(/^\/(\d+)\//)?.[1];
	}
	function isBilibiliHost$1(hostname) {
		const host = hostname.toLowerCase();
		return host === "bilibili.com" || host.endsWith(".bilibili.com");
	}
	var NAME_ERROR_ID = "bilibili-music-import-name-error";
	function ImportFavModal({ store, onClose }) {
		const [phase, setPhase] = (0, preact_hooks.useState)("input");
		const [url, setUrl] = (0, preact_hooks.useState)("");
		const [source, setSource] = (0, preact_hooks.useState)();
		const [info, setInfo] = (0, preact_hooks.useState)();
		const [detail, setDetail] = (0, preact_hooks.useState)();
		const [progress, setProgress] = (0, preact_hooks.useState)();
		const [summary, setSummary] = (0, preact_hooks.useState)("");
		const [error, setError] = (0, preact_hooks.useState)("");
		const [playlistName, setPlaylistName] = (0, preact_hooks.useState)("");
		const controller = (0, preact_hooks.useRef)(null);
		const videoSource = source?.kind === "video" ? source : void 0;
		const playlistId = source ? source.kind === "folder" ? favoritePlaylistId(source.target.fid) : source.kind === "season" ? seasonPlaylistId(source.target.seasonId) : videoPlaylistId(source.target.bvid) : void 0;
		const existingPlaylist = playlistId ? store.data.value.playlists.find((item) => item.id === playlistId) : void 0;
		const plannedCount = videoSource ? detail?.pages.length ?? 0 : info?.count ?? 0;
		const nameMissing = playlistName.trim().length === 0;
		const resetController = () => {
			controller.current?.abort();
			controller.current = null;
		};
		const close = () => {
			resetController();
			onClose();
		};
		const backToInput = () => {
			resetController();
			setSource(void 0);
			setInfo(void 0);
			setDetail(void 0);
			setProgress(void 0);
			setError("");
			setPlaylistName("");
			setPhase("input");
		};
		const applySourceInfo = (name, count) => {
			setInfo({
				name,
				count
			});
			setPlaylistName(name);
		};
		const loadSeason = async (target, signal) => {
			setSource({
				kind: "season",
				target
			});
			const result = await fetchSeasonInfo(target.seasonId, {
				signal,
				mid: target.mid
			});
			applySourceInfo(result.name, result.total);
		};
		const loadVideo = async (target, signal) => {
			const video = await fetchVideoDetail(target.bvid, { signal });
			setDetail(video);
			if (video.seasonId) {
				await loadSeason({
					seasonId: video.seasonId,
					...video.seasonOwnerMid ? { mid: video.seasonOwnerMid } : {}
				}, signal);
				return;
			}
			setSource({
				kind: "video",
				target
			});
			applySourceInfo(video.title || target.bvid, video.pages.length);
		};
		const parse = async (event) => {
			event.preventDefault();
			const parsed = parseImportUrl(url);
			if (parsed.kind === "unsupported") {
				setError(parsed.message);
				setPhase("error");
				return;
			}
			if (parsed.kind === "unknown") {
				setError("无法解析链接，请粘贴 B 站收藏夹 / 合集 / 视频链接（space.bilibili.com 的 favlist，或 /video/BV…）");
				setPhase("error");
				return;
			}
			resetController();
			const next = new AbortController();
			controller.current = next;
			setError("");
			setPhase("confirming");
			try {
				if (parsed.kind === "folder") {
					setSource({
						kind: "folder",
						target: parsed.target
					});
					const result = await fetchFavFolderInfo(parsed.target.fid, {
						signal: next.signal,
						expectedOwnerMid: parsed.target.ownerMid
					});
					applySourceInfo(result.name, result.mediaCount);
				} else if (parsed.kind === "season") await loadSeason(parsed.target, next.signal);
				else await loadVideo(parsed.target, next.signal);
				setPhase("confirm");
			} catch (err) {
				if (next.signal.aborted) return;
				setError(readMessage$1(err));
				setPhase("error");
			}
		};
		const runImport = async () => {
			if (!source || !info || !playlistId) return;
			const name = playlistName.trim();
			if (!name) return;
			resetController();
			const next = new AbortController();
			controller.current = next;
			setError("");
			setProgress(void 0);
			setPhase("importing");
			try {
				let tracks;
				let skipped = 0;
				if (source.kind === "video") {
					if (!detail) throw new Error("视频信息已失效，请重新解析链接");
					if (detail.pages.length === 0) throw new Error("该视频没有可导入的分P，请换一个视频链接");
					tracks = buildEntryTracks(VIDEO_TRACK_PREFIX, {
						bvid: detail.bvid,
						title: detail.title,
						...detail.cover ? { cover: detail.cover } : {},
						...detail.ownerName ? { uploader: detail.ownerName } : {},
						duration: detail.duration
					}, detail.pages, "manual");
					if (tracks.length === 0) throw new Error("该视频没有可导入的分P，请换一个视频链接");
				} else if (source.kind === "folder") {
					const result = await fetchFavFolder(source.target.fid, {
						signal: next.signal,
						expectedOwnerMid: source.target.ownerMid,
						onProgress: (value) => setProgress({
							loaded: value.loaded,
							total: value.total
						})
					});
					tracks = result.tracks;
					skipped = result.skipped;
				} else {
					const result = await fetchSeason(source.target.seasonId, {
						signal: next.signal,
						mid: source.target.mid,
						onProgress: (value) => setProgress({
							loaded: value.loaded,
							total: value.total
						})
					});
					tracks = result.tracks;
					skipped = result.skipped;
				}
				const playlist = {
					id: playlistId,
					name,
					tracks,
					createdAt: existingPlaylist?.createdAt ?? Date.now(),
					updatedAt: Date.now()
				};
				store.importPlaylist(playlist);
				setSummary(`成功导入 ${tracks.length} 个视频，已跳过 ${skipped} 个失效视频`);
				setPhase("done");
			} catch (err) {
				if (next.signal.aborted) setPhase("input");
				else {
					setError(readMessage$1(err));
					setPhase("error");
				}
			}
		};
		const abortImport = () => {
			controller.current?.abort();
		};
		const percent = progress && progress.total > 0 ? Math.min(100, Math.round(progress.loaded / progress.total * 100)) : 0;
		const progressText = progress ? `正在导入… ${progress.loaded}/${progress.total > 0 ? progress.total : "?"}（${percent}%）` : "正在导入…";
		return (0, preact_jsx_runtime.jsx)("div", {
			class: "import-fav-modal",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": "批量导入",
			children: (0, preact_jsx_runtime.jsxs)("div", {
				class: "import-fav-card",
				children: [
					(0, preact_jsx_runtime.jsxs)("div", {
						class: "editor-heading",
						children: [(0, preact_jsx_runtime.jsx)("strong", { children: "批量导入" }), (0, preact_jsx_runtime.jsx)("button", {
							class: "icon-button",
							type: "button",
							title: "关闭",
							"aria-label": "关闭",
							onClick: close,
							children: (0, preact_jsx_runtime.jsx)(X, {
								size: 16,
								"aria-hidden": "true"
							})
						})]
					}),
					phase === "input" && (0, preact_jsx_runtime.jsxs)("form", {
						class: "import-fav-form",
						onSubmit: parse,
						children: [(0, preact_jsx_runtime.jsx)("input", {
							value: url,
							placeholder: "粘贴收藏夹 / 合集 / 视频链接，如 https://www.bilibili.com/video/BV…",
							"aria-label": "导入链接",
							autoFocus: true,
							onInput: (event) => setUrl(event.currentTarget.value)
						}), (0, preact_jsx_runtime.jsxs)("div", {
							class: "import-fav-actions",
							children: [(0, preact_jsx_runtime.jsx)("button", {
								class: "import-fav-button secondary",
								type: "button",
								onClick: close,
								children: "取消"
							}), (0, preact_jsx_runtime.jsx)("button", {
								class: "import-fav-button primary",
								type: "submit",
								disabled: !url.trim(),
								children: "解析"
							})]
						})]
					}),
					phase === "confirming" && (0, preact_jsx_runtime.jsx)("div", {
						class: "import-fav-status",
						children: "正在获取信息…"
					}),
					phase === "confirm" && info && (0, preact_jsx_runtime.jsxs)("form", {
						class: "import-fav-confirm",
						onSubmit: (event) => {
							event.preventDefault();
							runImport();
						},
						children: [
							videoSource ? (0, preact_jsx_runtime.jsxs)("div", {
								class: "import-fav-video",
								children: [
									(0, preact_jsx_runtime.jsx)("p", { children: "该视频没有合集，是否导入为歌单？" }),
									(0, preact_jsx_runtime.jsxs)("p", {
										class: "import-fav-name",
										children: [
											"《",
											info.name,
											"》"
										]
									}),
									(0, preact_jsx_runtime.jsxs)("p", {
										class: "import-fav-note",
										children: [
											"将导入 ",
											plannedCount,
											" 个视频（多P 会按分P 拆分为独立曲目）"
										]
									})
								]
							}) : (0, preact_jsx_runtime.jsxs)("p", { children: [
								"即将导入歌单，共 ",
								info.count,
								" 条内容"
							] }),
							(0, preact_jsx_runtime.jsxs)("label", {
								class: "import-fav-field",
								children: [(0, preact_jsx_runtime.jsx)("span", { children: "歌单名称" }), (0, preact_jsx_runtime.jsx)("input", {
									value: playlistName,
									"aria-label": "歌单名称",
									"aria-invalid": nameMissing,
									"aria-describedby": nameMissing ? NAME_ERROR_ID : void 0,
									onInput: (event) => setPlaylistName(event.currentTarget.value)
								})]
							}),
							nameMissing && (0, preact_jsx_runtime.jsx)("p", {
								class: "import-fav-warning",
								id: NAME_ERROR_ID,
								children: "歌单名称不能为空"
							}),
							existingPlaylist && (0, preact_jsx_runtime.jsx)("p", {
								class: "import-fav-warning",
								children: "本地已存在该歌单，覆盖导入将替换其中的歌曲"
							}),
							(0, preact_jsx_runtime.jsxs)("div", {
								class: "import-fav-actions",
								children: [(0, preact_jsx_runtime.jsx)("button", {
									class: "import-fav-button secondary",
									type: "button",
									onClick: close,
									children: "取消"
								}), (0, preact_jsx_runtime.jsx)("button", {
									class: "import-fav-button primary",
									type: "submit",
									disabled: nameMissing,
									children: existingPlaylist ? "覆盖导入" : "导入"
								})]
							})
						]
					}),
					phase === "importing" && (0, preact_jsx_runtime.jsxs)("div", {
						class: "import-fav-importing",
						children: [
							(0, preact_jsx_runtime.jsx)("div", {
								class: "import-progress",
								role: "progressbar",
								"aria-label": "导入进度",
								"aria-valuemin": 0,
								"aria-valuemax": 100,
								"aria-valuenow": percent,
								children: (0, preact_jsx_runtime.jsx)("div", {
									class: "import-progress-track",
									children: (0, preact_jsx_runtime.jsx)("div", {
										class: "import-progress-fill",
										style: { width: `${percent}%` }
									})
								})
							}),
							(0, preact_jsx_runtime.jsx)("div", {
								class: "import-progress-text",
								children: progressText
							}),
							(0, preact_jsx_runtime.jsx)("div", {
								class: "import-fav-actions",
								children: (0, preact_jsx_runtime.jsx)("button", {
									class: "import-fav-button secondary",
									type: "button",
									onClick: abortImport,
									children: "中止导入"
								})
							})
						]
					}),
					phase === "done" && (0, preact_jsx_runtime.jsxs)("div", {
						class: "import-fav-done",
						children: [(0, preact_jsx_runtime.jsx)("p", { children: summary }), (0, preact_jsx_runtime.jsx)("div", {
							class: "import-fav-actions",
							children: (0, preact_jsx_runtime.jsx)("button", {
								class: "import-fav-button primary",
								type: "button",
								onClick: close,
								children: "完成"
							})
						})]
					}),
					phase === "error" && (0, preact_jsx_runtime.jsxs)("div", {
						class: "import-fav-error",
						children: [(0, preact_jsx_runtime.jsx)("p", { children: error }), (0, preact_jsx_runtime.jsxs)("div", {
							class: "import-fav-actions",
							children: [(0, preact_jsx_runtime.jsx)("button", {
								class: "import-fav-button secondary",
								type: "button",
								onClick: close,
								children: "取消"
							}), (0, preact_jsx_runtime.jsx)("button", {
								class: "import-fav-button primary",
								type: "button",
								onClick: backToInput,
								children: "返回"
							})]
						})]
					})
				]
			})
		});
	}
	function readMessage$1(error) {
		return error instanceof Error && error.message ? error.message : "导入失败，请重试";
	}
	function createId(prefix) {
		return `${prefix}-${typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`}`;
	}
	var STORAGE_KEY$1 = "bilibili-music-player:data";
	function createDefaultData(now = Date.now()) {
		const playlist = {
			id: createId("playlist"),
			name: "默认歌单",
			tracks: [],
			createdAt: now,
			updatedAt: now
		};
		return {
			version: 1,
			playlists: [playlist],
			activePlaylistId: playlist.id,
			playMode: "list-loop",
			volume: 1,
			playback: {
				playlistId: playlist.id,
				currentTime: 0,
				resumeRequested: false,
				updatedAt: now
			}
		};
	}
	function migrateAppData(raw) {
		if (!raw || typeof raw !== "object") return createDefaultData();
		const candidate = raw;
		if (candidate.version !== 1 || !Array.isArray(candidate.playlists)) return createDefaultData();
		const fallback = createDefaultData();
		const playlists = candidate.playlists.filter((playlist) => Boolean(playlist && typeof playlist.id === "string" && typeof playlist.name === "string" && Array.isArray(playlist.tracks)));
		if (playlists.length === 0) return fallback;
		const activePlaylistId = playlists.some((playlist) => playlist.id === candidate.activePlaylistId) ? candidate.activePlaylistId : playlists[0].id;
		return {
			version: 1,
			playlists,
			activePlaylistId,
			playMode: candidate.playMode === "sequence" || candidate.playMode === "list-loop" || candidate.playMode === "single-loop" || candidate.playMode === "shuffle" ? candidate.playMode : "list-loop",
			volume: typeof candidate.volume === "number" ? Math.min(1, Math.max(0, candidate.volume)) : 1,
			playback: {
				playlistId: candidate.playback?.playlistId ?? activePlaylistId,
				trackId: candidate.playback?.trackId,
				currentTime: candidate.playback?.currentTime ?? 0,
				resumeRequested: candidate.playback?.resumeRequested ?? false,
				updatedAt: candidate.playback?.updatedAt ?? Date.now()
			}
		};
	}
	var BACKUP_FORMAT = "bilibili-music-player-backup";
	var MAX_BACKUP_BYTES = 10 * 1024 * 1024;
	var TRACK_SOURCES = [
		"manual",
		"collection",
		"favorite"
	];
	var BackupError = class extends Error {
		constructor(message) {
			super(message);
			this.name = "BackupError";
		}
	};
	function createPlaylistBackup(data, appVersion, exportedAt = new Date()) {
		return {
			format: BACKUP_FORMAT,
			formatVersion: 1,
			exportedAt: exportedAt.toISOString(),
			appVersion,
			library: {
				version: 1,
				playlists: data.playlists.map(copyPlaylist)
			}
		};
	}
	function serializePlaylistBackup(backup) {
		return JSON.stringify(backup, null, 2);
	}
	function backupFileName(exportedAt = new Date()) {
		const pad = (value) => String(value).padStart(2, "0");
		return `bilibili-music-player-playlists-${`${exportedAt.getFullYear()}${pad(exportedAt.getMonth() + 1)}${pad(exportedAt.getDate())}`}-${`${pad(exportedAt.getHours())}${pad(exportedAt.getMinutes())}${pad(exportedAt.getSeconds())}`}.json`;
	}
	function backupByteLength(text) {
		return new TextEncoder().encode(text).length;
	}
	function assertBackupSize(bytes) {
		if (bytes > 10485760) throw new BackupError(`文件超过 ${MAX_BACKUP_BYTES / 1024 / 1024} MiB 上限，不是歌单备份`);
	}
	function parsePlaylistBackup(text, now = Date.now()) {
		assertBackupSize(backupByteLength(text));
		let raw;
		try {
			raw = JSON.parse(text);
		} catch {
			throw new BackupError("文件不是有效的 JSON");
		}
		if (!isRecord$1(raw)) throw new BackupError("文件内容必须是 JSON 对象");
		const { library, source, exportedAt, appVersion } = readEnvelope(raw);
		if (!isRecord$1(library)) throw new BackupError("文件里没有歌单库数据");
		if (library.version !== 1) throw new BackupError(`歌单库版本不受支持：${describe(library.version)}（当前支持 1）`);
		if (!Array.isArray(library.playlists)) throw new BackupError("文件里没有歌单列表");
		if (library.playlists.length === 0) throw new BackupError("文件里没有任何歌单");
		const playlistIds = new Set();
		const trackIds = new Set();
		const playlists = library.playlists.map((value, index) => readPlaylist(value, index, {
			playlistIds,
			trackIds,
			now
		}));
		return {
			source,
			playlists,
			playlistCount: playlists.length,
			trackCount: playlists.reduce((total, playlist) => total + playlist.tracks.length, 0),
			...exportedAt ? { exportedAt } : {},
			...appVersion ? { appVersion } : {}
		};
	}
	function countTracks(playlists) {
		return playlists.reduce((total, playlist) => total + playlist.tracks.length, 0);
	}
	function summarizeLibrary(playlists) {
		return `${playlists.length} 个歌单 · ${countTracks(playlists)} 首歌曲`;
	}
	function readEnvelope(raw) {
		if (raw.format === "bilibili-music-player-backup") {
			const formatVersion = raw.formatVersion;
			if (formatVersion !== 1) throw new BackupError(`备份文件版本不受支持：${describe(formatVersion)}（当前支持 1）`);
			return {
				library: raw.library,
				source: "backup",
				...typeof raw.exportedAt === "string" ? { exportedAt: raw.exportedAt } : {},
				...typeof raw.appVersion === "string" ? { appVersion: raw.appVersion } : {}
			};
		}
		if (Object.prototype.hasOwnProperty.call(raw, "bilibili-music-player:data")) return {
			library: raw[STORAGE_KEY$1],
			source: "tampermonkey-storage"
		};
		if (raw.format !== void 0 || raw.formatVersion !== void 0) throw new BackupError("这不是 Bilibili 音乐播放器的歌单备份");
		return {
			library: raw,
			source: "legacy-app-data"
		};
	}
	function readPlaylist(value, index, context) {
		const label = `第 ${index + 1} 个歌单`;
		if (!isRecord$1(value)) throw new BackupError(`${label}不是有效对象`);
		const id = readId(value.id, `${label}缺少有效 ID`);
		if (context.playlistIds.has(id)) throw new BackupError(`歌单 ID 重复：${id}`);
		context.playlistIds.add(id);
		if (typeof value.name !== "string" || value.name.trim() === "") throw new BackupError(`${label}缺少有效名称`);
		const name = value.name;
		if (!Array.isArray(value.tracks)) throw new BackupError(`歌单「${name}」没有歌曲列表`);
		return {
			id,
			name,
			tracks: value.tracks.map((track, trackIndex) => readTrack(track, trackIndex, name, context)),
			createdAt: readOptionalTimestamp(value.createdAt, context.now),
			updatedAt: readOptionalTimestamp(value.updatedAt, context.now)
		};
	}
	function readTrack(value, index, playlistName, context) {
		const label = `歌单「${playlistName}」的第 ${index + 1} 首歌`;
		if (!isRecord$1(value)) throw new BackupError(`${label}不是有效对象`);
		const id = readId(value.id, `${label}缺少有效 ID`);
		if (context.trackIds.has(id)) throw new BackupError(`歌曲 ID 重复：${id}`);
		context.trackIds.add(id);
		const bvid = readText$1(value.bvid, `${label}缺少有效 bvid`);
		const title = readText$1(value.title, `${label}缺少有效标题`);
		const startTime = readNumber(value.startTime, `${label}的 startTime 无效`);
		if (startTime < 0) throw new BackupError(`${label}的 startTime 不能是负数`);
		const duration = readNumber(value.duration, `${label}的 duration 无效`);
		if (duration < 0) throw new BackupError(`${label}的 duration 不能是负数`);
		const addedAt = readNumber(value.addedAt, `${label}的 addedAt 无效`);
		const source = value.source;
		if (!isTrackSource(source)) throw new BackupError(`${label}的 source 无效（只接受 ${TRACK_SOURCES.join(" / ")}）`);
		const track = {
			id,
			bvid,
			title,
			startTime,
			duration,
			addedAt,
			source
		};
		if (value.endTime !== void 0 && value.endTime !== null) {
			const endTime = readNumber(value.endTime, `${label}的 endTime 无效`);
			if (endTime <= startTime) throw new BackupError(`${label}的 endTime 必须晚于 startTime`);
			track.endTime = endTime;
		}
		if (typeof value.uploader === "string" && value.uploader !== "") track.uploader = value.uploader;
		if (typeof value.cover === "string" && value.cover !== "") track.cover = value.cover;
		if (isPositiveInteger(value.cid)) track.cid = value.cid;
		if (isPositiveInteger(value.page)) track.page = value.page;
		return track;
	}
	function copyPlaylist(playlist) {
		return {
			id: playlist.id,
			name: playlist.name,
			tracks: playlist.tracks.map(copyTrack),
			createdAt: playlist.createdAt,
			updatedAt: playlist.updatedAt
		};
	}
	function copyTrack(track) {
		return {
			id: track.id,
			bvid: track.bvid,
			...track.cid !== void 0 ? { cid: track.cid } : {},
			...track.page !== void 0 ? { page: track.page } : {},
			title: track.title,
			...track.uploader !== void 0 ? { uploader: track.uploader } : {},
			...track.cover !== void 0 ? { cover: track.cover } : {},
			startTime: track.startTime,
			...track.endTime !== void 0 ? { endTime: track.endTime } : {},
			duration: track.duration,
			addedAt: track.addedAt,
			source: track.source
		};
	}
	function isRecord$1(value) {
		return typeof value === "object" && value !== null && !Array.isArray(value);
	}
	function isTrackSource(value) {
		return typeof value === "string" && TRACK_SOURCES.includes(value);
	}
	function isPositiveInteger(value) {
		return typeof value === "number" && Number.isInteger(value) && value > 0;
	}
	function readId(value, message) {
		return readText$1(value, message);
	}
	function readText$1(value, message) {
		if (typeof value !== "string" || value.trim() === "") throw new BackupError(message);
		return value;
	}
	function readNumber(value, message) {
		if (typeof value !== "number" || !Number.isFinite(value)) throw new BackupError(message);
		return value;
	}
	function readOptionalTimestamp(value, now) {
		return typeof value === "number" && Number.isFinite(value) ? value : now;
	}
	function describe(value) {
		if (typeof value === "string") return `"${value}"`;
		if (typeof value === "number" || typeof value === "boolean") return String(value);
		return "缺失";
	}
	var SOURCE_LABELS = {
		backup: "Bilibili 音乐播放器备份",
		"tampermonkey-storage": "Tampermonkey 存储数据",
		"legacy-app-data": "旧版歌单数据"
	};
	function BackupModal({ store, onRestore, onClose }) {
		const [phase, setPhase] = (0, preact_hooks.useState)("idle");
		const [parsed, setParsed] = (0, preact_hooks.useState)();
		const [error, setError] = (0, preact_hooks.useState)("");
		const fileInput = (0, preact_hooks.useRef)(null);
		const currentSummary = summarizeLibrary(store.data.value.playlists);
		const importedSummary = parsed ? `${parsed.playlistCount} 个歌单、${parsed.trackCount} 首歌曲` : "";
		const readFile = async (file) => {
			setError("");
			try {
				assertBackupSize(file.size);
				const next = parsePlaylistBackup(await file.text());
				setParsed(next);
				setPhase("preview");
			} catch (err) {
				setParsed(void 0);
				setPhase("idle");
				setError(readMessage(err));
			}
		};
		const confirmRestore = () => {
			if (!parsed) return;
			onRestore(parsed.playlists);
			setPhase("done");
		};
		return (0, preact_jsx_runtime.jsx)("div", {
			class: "modal-overlay",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": modalTitle(phase),
			children: (0, preact_jsx_runtime.jsxs)("div", {
				class: "modal-card",
				children: [
					(0, preact_jsx_runtime.jsxs)("div", {
						class: "editor-heading",
						children: [(0, preact_jsx_runtime.jsx)("strong", { children: modalTitle(phase) }), (0, preact_jsx_runtime.jsx)("button", {
							class: "icon-button",
							type: "button",
							title: "关闭",
							"aria-label": "关闭",
							onClick: onClose,
							children: (0, preact_jsx_runtime.jsx)(X, {
								size: 16,
								"aria-hidden": "true"
							})
						})]
					}),
					phase === "idle" && (0, preact_jsx_runtime.jsx)(preact_jsx_runtime.Fragment, { children: (0, preact_jsx_runtime.jsxs)("section", {
						class: "backup-section",
						children: [
							(0, preact_jsx_runtime.jsx)("p", {
								class: "backup-note",
								children: "选择此前导出的歌单 JSON 文件，导入会替换当前全部歌单"
							}),
							(0, preact_jsx_runtime.jsxs)("p", {
								class: "backup-count",
								children: ["当前：", currentSummary]
							}),
							(0, preact_jsx_runtime.jsx)("input", {
								ref: fileInput,
								class: "visually-hidden",
								type: "file",
								accept: ".json,application/json",
								"aria-label": "选择歌单文件",
								onChange: (event) => {
									const file = event.currentTarget.files?.[0];
									event.currentTarget.value = "";
									if (file) readFile(file);
								}
							}),
							(0, preact_jsx_runtime.jsx)("button", {
								class: "modal-button secondary",
								type: "button",
								onClick: () => fileInput.current?.click(),
								children: "选择歌单文件"
							}),
							error && (0, preact_jsx_runtime.jsx)("p", {
								class: "backup-error",
								role: "alert",
								children: error
							})
						]
					}) }),
					phase === "preview" && parsed && (0, preact_jsx_runtime.jsxs)(preact_jsx_runtime.Fragment, { children: [
						(0, preact_jsx_runtime.jsxs)("div", {
							class: "backup-preview",
							children: [
								(0, preact_jsx_runtime.jsxs)("p", { children: ["来源：", SOURCE_LABELS[parsed.source]] }),
								(0, preact_jsx_runtime.jsxs)("p", {
									class: "backup-count",
									children: ["将导入：", importedSummary]
								}),
								(0, preact_jsx_runtime.jsxs)("p", {
									class: "backup-count",
									children: ["当前歌库：", currentSummary]
								})
							]
						}),
						(0, preact_jsx_runtime.jsx)("p", {
							class: "modal-warning",
							children: "导入会替换当前全部歌单和歌曲。"
						}),
						(0, preact_jsx_runtime.jsxs)("div", {
							class: "modal-actions",
							children: [(0, preact_jsx_runtime.jsx)("button", {
								class: "modal-button secondary",
								type: "button",
								onClick: () => {
									setParsed(void 0);
									setPhase("idle");
								},
								children: "取消"
							}), (0, preact_jsx_runtime.jsx)("button", {
								class: "modal-button primary",
								type: "button",
								onClick: () => setPhase("confirming"),
								children: "导入并覆盖"
							})]
						})
					] }),
					phase === "confirming" && parsed && (0, preact_jsx_runtime.jsxs)(preact_jsx_runtime.Fragment, { children: [
						(0, preact_jsx_runtime.jsxs)("div", {
							class: "backup-preview",
							children: [
								(0, preact_jsx_runtime.jsxs)("p", { children: [
									"备份中有 ",
									importedSummary,
									"。"
								] }),
								(0, preact_jsx_runtime.jsx)("p", { children: "这会替换当前全部歌单和歌曲。" }),
								(0, preact_jsx_runtime.jsx)("p", { children: "当前未包含在导入文件中的歌单将被删除。" })
							]
						}),
						(0, preact_jsx_runtime.jsx)("p", {
							class: "modal-warning",
							children: "此操作不会自动备份，且无法撤销。"
						}),
						(0, preact_jsx_runtime.jsxs)("div", {
							class: "modal-actions",
							children: [(0, preact_jsx_runtime.jsx)("button", {
								class: "modal-button secondary",
								type: "button",
								autoFocus: true,
								onClick: () => setPhase("preview"),
								children: "取消"
							}), (0, preact_jsx_runtime.jsx)("button", {
								class: "modal-button primary",
								type: "button",
								onClick: confirmRestore,
								children: "确认导入"
							})]
						})
					] }),
					phase === "done" && parsed && (0, preact_jsx_runtime.jsxs)("div", {
						class: "backup-done",
						children: [(0, preact_jsx_runtime.jsxs)("p", {
							role: "status",
							children: [
								"导入成功：已恢复 ",
								importedSummary,
								"。"
							]
						}), (0, preact_jsx_runtime.jsx)("div", {
							class: "modal-actions",
							children: (0, preact_jsx_runtime.jsx)("button", {
								class: "modal-button primary",
								type: "button",
								autoFocus: true,
								onClick: onClose,
								children: "完成"
							})
						})]
					})
				]
			})
		});
	}
	function modalTitle(phase) {
		return phase === "confirming" ? "确认导入歌单" : "导入歌单";
	}
	function readMessage(error) {
		return error instanceof Error && error.message ? error.message : "读取歌单文件失败，请重试";
	}
	function ConfirmModal({ title, message, warning, confirmLabel = "确定", cancelLabel = "取消", onConfirm, onCancel }) {
		return (0, preact_jsx_runtime.jsx)("div", {
			class: "modal-overlay",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": title,
			children: (0, preact_jsx_runtime.jsxs)("div", {
				class: "modal-card",
				children: [
					(0, preact_jsx_runtime.jsxs)("div", {
						class: "editor-heading",
						children: [(0, preact_jsx_runtime.jsx)("strong", { children: title }), (0, preact_jsx_runtime.jsx)("button", {
							class: "icon-button",
							type: "button",
							title: "关闭",
							"aria-label": "关闭",
							onClick: onCancel,
							children: (0, preact_jsx_runtime.jsx)(X, {
								size: 16,
								"aria-hidden": "true"
							})
						})]
					}),
					(0, preact_jsx_runtime.jsx)("p", {
						class: "modal-message",
						children: message
					}),
					warning && (0, preact_jsx_runtime.jsx)("p", {
						class: "modal-warning",
						children: warning
					}),
					(0, preact_jsx_runtime.jsxs)("div", {
						class: "modal-actions",
						children: [(0, preact_jsx_runtime.jsx)("button", {
							class: "modal-button secondary",
							type: "button",
							autoFocus: true,
							onClick: onCancel,
							children: cancelLabel
						}), (0, preact_jsx_runtime.jsx)("button", {
							class: "modal-button primary",
							type: "button",
							onClick: onConfirm,
							children: confirmLabel
						})]
					})
				]
			})
		});
	}
	function downloadTextFile(fileName, text) {
		const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
		const anchor = document.createElement("a");
		anchor.href = url;
		anchor.download = fileName;
		anchor.style.display = "none";
		document.body.append(anchor);
		anchor.click();
		anchor.remove();
		window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
	}
	var OPEN_MODE_OPTIONS = [
		{
			value: "remember",
			label: "记住上次"
		},
		{
			value: "full",
			label: "完整模式"
		},
		{
			value: "minimal",
			label: "极简模式"
		}
	];
	function SettingsPanel({ openMode, librarySummary, drag, exportStatus, exportError, onSelectOpenMode, onResetPositions, onExportBackup, onImportBackup, onBack, onClose, children }) {
		const [openSections, setOpenSections] = (0, preact_hooks.useState)(() => new Set());
		const toggle = (section) => {
			setOpenSections((current) => {
				const next = new Set(current);
				if (next.has(section)) next.delete(section);
				else next.add(section);
				return next;
			});
		};
		const isOpen = (section) => openSections.has(section);
		const sectionHeader = (section, title, icon, summary) => (0, preact_jsx_runtime.jsxs)("button", {
			class: "settings-section-header",
			type: "button",
			"aria-expanded": isOpen(section),
			"aria-controls": `bmp-settings-${section}`,
			onClick: () => toggle(section),
			children: [
				(0, preact_jsx_runtime.jsx)("span", {
					class: "settings-section-icon",
					"aria-hidden": "true",
					children: icon
				}),
				(0, preact_jsx_runtime.jsx)("strong", {
					class: "settings-section-title",
					children: title
				}),
				summary && (0, preact_jsx_runtime.jsx)("span", {
					class: "settings-section-summary",
					children: summary
				}),
				(0, preact_jsx_runtime.jsx)(ChevronDown, {
					class: "settings-chevron",
					size: 16,
					"aria-hidden": "true"
				})
			]
		});
		return (0, preact_jsx_runtime.jsxs)("section", {
			ref: drag.ref,
			class: "player-panel settings-panel",
			style: drag.style,
			"aria-label": "Bilibili 音乐播放器（设置）",
			children: [
				(0, preact_jsx_runtime.jsxs)("header", {
					class: "panel-header settings-header",
					onPointerDown: (event) => {
						if (event.target instanceof Element && event.target.closest("button, input, select, textarea, a")) return;
						drag.onPointerDown(event);
					},
					onPointerMove: drag.onPointerMove,
					onPointerUp: drag.onPointerUp,
					onPointerCancel: drag.onPointerCancel,
					children: [
						(0, preact_jsx_runtime.jsx)("button", {
							class: "icon-button settings-back",
							type: "button",
							title: "返回播放器",
							"aria-label": "返回播放器",
							onClick: onBack,
							children: (0, preact_jsx_runtime.jsx)(ArrowLeft, {
								size: 18,
								"aria-hidden": "true"
							})
						}),
						(0, preact_jsx_runtime.jsx)("strong", {
							class: "settings-title",
							children: "设置"
						}),
						(0, preact_jsx_runtime.jsx)("button", {
							class: "icon-button close-panel-button",
							type: "button",
							title: "收起播放器",
							"aria-label": "收起播放器",
							onClick: onClose,
							children: (0, preact_jsx_runtime.jsx)(X, {
								size: 18,
								"aria-hidden": "true"
							})
						})
					]
				}),
				(0, preact_jsx_runtime.jsxs)("div", {
					class: "settings-body",
					children: [
						(0, preact_jsx_runtime.jsxs)("section", {
							class: "settings-section",
							children: [sectionHeader("appearance", "窗口与外观", (0, preact_jsx_runtime.jsx)(AppWindow, { size: 16 })), isOpen("appearance") && (0, preact_jsx_runtime.jsxs)("div", {
								class: "settings-section-body",
								id: "bmp-settings-appearance",
								role: "region",
								"aria-label": "窗口与外观",
								children: [(0, preact_jsx_runtime.jsxs)("div", {
									class: "settings-row",
									children: [(0, preact_jsx_runtime.jsx)("span", {
										class: "settings-label",
										children: "打开时"
									}), (0, preact_jsx_runtime.jsx)("div", {
										class: "segmented-control",
										role: "radiogroup",
										"aria-label": "打开时",
										title: "下次打开播放器时生效",
										children: OPEN_MODE_OPTIONS.map((option) => (0, preact_jsx_runtime.jsxs)("label", {
											class: "segment",
											children: [(0, preact_jsx_runtime.jsx)("input", {
												type: "radio",
												name: "bmp-open-mode",
												value: option.value,
												checked: openMode === option.value,
												onChange: () => onSelectOpenMode(option.value)
											}), (0, preact_jsx_runtime.jsx)("span", { children: option.label })]
										}, option.value))
									})]
								}), (0, preact_jsx_runtime.jsxs)("div", {
									class: "settings-row",
									children: [(0, preact_jsx_runtime.jsx)("span", {
										class: "settings-label",
										children: "悬浮位置"
									}), (0, preact_jsx_runtime.jsxs)("button", {
										class: "settings-action",
										type: "button",
										title: "恢复悬浮按钮和播放器面板的默认位置",
										onClick: onResetPositions,
										children: [(0, preact_jsx_runtime.jsx)(RotateCcw, {
											size: 15,
											"aria-hidden": "true"
										}), "重置位置"]
									})]
								})]
							})]
						}),
						(0, preact_jsx_runtime.jsxs)("section", {
							class: "settings-section",
							children: [sectionHeader("data", "数据管理", (0, preact_jsx_runtime.jsx)(Database, { size: 16 }), librarySummary), isOpen("data") && (0, preact_jsx_runtime.jsxs)("div", {
								class: "settings-section-body",
								id: "bmp-settings-data",
								role: "region",
								"aria-label": "数据管理",
								children: [
									(0, preact_jsx_runtime.jsxs)("div", {
										class: "settings-actions",
										children: [(0, preact_jsx_runtime.jsxs)("button", {
											class: "settings-action",
											type: "button",
											onClick: onExportBackup,
											children: [(0, preact_jsx_runtime.jsx)(Download, {
												size: 15,
												"aria-hidden": "true"
											}), "导出备份"]
										}), (0, preact_jsx_runtime.jsxs)("button", {
											class: "settings-action",
											type: "button",
											onClick: onImportBackup,
											children: [(0, preact_jsx_runtime.jsx)(Upload, {
												size: 15,
												"aria-hidden": "true"
											}), "从备份恢复"]
										})]
									}),
									exportStatus && (0, preact_jsx_runtime.jsx)("p", {
										class: "settings-status",
										role: "status",
										children: exportStatus
									}),
									exportError && (0, preact_jsx_runtime.jsx)("p", {
										class: "settings-error",
										role: "alert",
										children: exportError
									})
								]
							})]
						}),
						(0, preact_jsx_runtime.jsxs)("section", {
							class: "settings-section",
							children: [sectionHeader("about", "关于", (0, preact_jsx_runtime.jsx)(Info, { size: 16 }), `版本 ${version}`), isOpen("about") && (0, preact_jsx_runtime.jsx)("div", {
								class: "settings-section-body",
								id: "bmp-settings-about",
								role: "region",
								"aria-label": "关于",
								children: (0, preact_jsx_runtime.jsxs)("dl", {
									class: "settings-about",
									children: [
										(0, preact_jsx_runtime.jsx)("dt", { children: "应用" }),
										(0, preact_jsx_runtime.jsx)("dd", { children: "Bilibili 音乐播放器" }),
										(0, preact_jsx_runtime.jsx)("dt", { children: "版本" }),
										(0, preact_jsx_runtime.jsx)("dd", { children: "0.1.11" }),
										(0, preact_jsx_runtime.jsx)("dt", { children: "许可" }),
										(0, preact_jsx_runtime.jsx)("dd", { children: "MIT License" }),
										(0, preact_jsx_runtime.jsx)("dt", { children: "存储" }),
										(0, preact_jsx_runtime.jsx)("dd", { children: "歌单保存在油猴本地存储，当前播放会话只在对应标签页" })
									]
								})
							})]
						})
					]
				}),
				children
			]
		});
	}
	var VIDEO_PATH = /^\/video\//i;
	var PLAYLIST_PATH = /^\/list\//i;
	var FESTIVAL_PATH = /^\/festival\//i;
	var HOME_PATHS = new Set(["/", "/index.html"]);
	var FAVLIST_PATH = /^\/\d+\/favlist\/?$/i;
	var BVID_QUERY = /^BV[0-9A-Za-z]+$/;
	function isValidBvidQuery(value) {
		const trimmed = value?.trim();
		return Boolean(trimmed && BVID_QUERY.test(trimmed));
	}
	function getPageRoute(url = location.href) {
		const parsed = safeUrl(url);
		if (!parsed) return "other";
		const host = parsed.hostname.toLowerCase();
		if (isBilibiliHost(host) && VIDEO_PATH.test(parsed.pathname)) return "video";
		if (host === "www.bilibili.com" && PLAYLIST_PATH.test(parsed.pathname)) return "playlist";
		if (host === "www.bilibili.com" && FESTIVAL_PATH.test(parsed.pathname) && isValidBvidQuery(parsed.searchParams.get("bvid"))) return "festival";
		if (host === "space.bilibili.com" && isFavlistPath(parsed)) return "favlist";
		if (host === "www.bilibili.com" && HOME_PATHS.has(parsed.pathname.toLowerCase())) return "home";
		return "other";
	}
	function isFestivalPage(url = location.href) {
		return getPageRoute(url) === "festival";
	}
	function isPlaybackPage(url = location.href) {
		const route = getPageRoute(url);
		return route === "video" || route === "playlist" || route === "festival";
	}
	function isFavlistPage(url = location.href) {
		return getPageRoute(url) === "favlist";
	}
	function supportsPlayerUi(url = location.href) {
		return getPageRoute(url) !== "other";
	}
	function isFavlistPath(parsed) {
		return FAVLIST_PATH.test(parsed.pathname) || parsed.hash.includes("favlist");
	}
	function isBilibiliHost(host) {
		return host === "bilibili.com" || host.endsWith(".bilibili.com");
	}
	function safeUrl(url) {
		try {
			return new URL(url);
		} catch {
			return;
		}
	}
	var VIDEO_PATH_BVID = /\/video\/(BV[\w]+)/i;
	function getBvid(url = location.href) {
		const parsed = new URL(url);
		const fromPath = parsed.pathname.match(VIDEO_PATH_BVID)?.[1];
		if (fromPath) return fromPath;
		const route = getPageRoute(url);
		if (route !== "playlist" && route !== "festival") return;
		const fromQuery = parsed.searchParams.get("bvid")?.trim();
		return fromQuery && isValidBvidQuery(fromQuery) ? fromQuery : void 0;
	}
	function getPageNumber(url = location.href) {
		if (isFestivalPage(url)) return;
		const page = Number(new URL(url).searchParams.get("p"));
		return Number.isInteger(page) && page > 1 ? page : void 0;
	}
	var TITLE_SELECTORS = [
		"#viewbox_report h1.video-title",
		"#viewbox_report h1[title]",
		".video-info-detail h1.video-title",
		".video-info-detail h1[title]",
		"h1.video-title",
		"h1[title]",
		".video-title"
	];
	var FESTIVAL_TITLE_SELECTORS = [
		"#videoToolbar .video-toobar_title",
		"#videoToolbar .video-toolbar-title",
		".video-toobar_title"
	];
	var UPLOADER_SELECTORS = [
		".up-name",
		".up-info-container .username",
		"a.up-name",
		".members-info .staff-name"
	];
	function readCurrentVideoMetadata() {
		const bvid = getBvid();
		if (!bvid) return;
		const titleElement = readFirstElement(isFestivalPage() ? [...FESTIVAL_TITLE_SELECTORS, ...TITLE_SELECTORS] : TITLE_SELECTORS);
		const rawTitle = readText(titleElement?.getAttribute("title")) ?? readText(titleElement?.textContent) ?? readText(document.querySelector("meta[property=\"og:title\"]")?.getAttribute("content")) ?? document.title;
		const uploader = readText(readFirstElement(UPLOADER_SELECTORS)?.textContent);
		const cover = readShareCover() ?? readMetaCover() ?? readVideoPoster();
		return {
			bvid,
			page: getPageNumber(),
			title: cleanPageTitle(rawTitle),
			uploader,
			cover
		};
	}
	function readFirstElement(selectors) {
		for (const selector of selectors) {
			const candidates = [...document.querySelectorAll(selector)].filter((element) => readText(element.textContent) !== void 0 || readText(element.getAttribute("title")) !== void 0);
			const element = candidates.find(isRendered) ?? candidates[0];
			if (element) return element;
		}
	}
	function isRendered(element) {
		return element.isConnected && (element.offsetParent !== null || element.getClientRects().length > 0);
	}
	function readShareCover() {
		const candidates = [...document.querySelectorAll("img[src*=\"!web-video-share-cover\"]")].filter((image) => readText(image.currentSrc || image.src) !== void 0);
		const image = candidates.find(isRendered) ?? candidates[0];
		return readText(image?.currentSrc || image?.src);
	}
	function readMetaCover() {
		return readText(document.querySelector("meta[property=\"og:image\"]")?.getAttribute("content"));
	}
	function readVideoPoster() {
		for (const video of document.querySelectorAll("video")) {
			const poster = readText(video.poster);
			if (poster) return poster;
		}
	}
	function readText(value) {
		const text = value?.trim();
		return text ? text : void 0;
	}
	function createTrackFromCurrentPage(media, title, startTime, endTime, cid) {
		const metadata = readCurrentVideoMetadata();
		if (!metadata) return;
		return {
			id: createId("track"),
			...metadata,
			...cid !== void 0 ? { cid } : {},
			title: title.trim() || metadata.title,
			startTime,
			endTime,
			duration: Number.isFinite(media.duration) ? media.duration : 0,
			addedAt: Date.now(),
			source: "manual"
		};
	}
	function cleanPageTitle(title) {
		return title.replace(/_哔哩哔哩_bilibili$/i, "").replace(/\s*-\s*哔哩哔哩.*$/i, "").trim();
	}
	function clamp(value, minimum, maximum) {
		return Math.min(maximum, Math.max(minimum, value));
	}
	function toStartSecond(value) {
		return Math.floor(value);
	}
	function toEndSecond(value) {
		return Math.ceil(value);
	}
	function formatTime(value) {
		if (!Number.isFinite(value) || value < 0) return "00:00";
		const totalSeconds = Math.floor(value);
		const hours = Math.floor(totalSeconds / 3600);
		const minutes = Math.floor(totalSeconds % 3600 / 60);
		const seconds = totalSeconds % 60;
		if (hours > 0) return [
			hours,
			minutes,
			seconds
		].map((part) => String(part).padStart(2, "0")).join(":");
		return [minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
	}
	var VIEW_URL = "https://api.bilibili.com/x/web-interface/view";
	var THUMBNAIL_SUFFIX = "@120w_120h_1c.webp";
	var RETRY_DELAY = 5 * 6e4;
	var MAX_ENTRIES = 50;
	async function fetchVideoCover(bvid, options = {}) {
		const fetcher = options.fetcher ?? fetch;
		const url = new URL(VIEW_URL);
		url.searchParams.set("bvid", bvid);
		try {
			const response = await fetcher(url, {
				credentials: "include",
				signal: options.signal
			});
			if (!response.ok) return { status: "failed" };
			const payload = await response.json();
			if (payload?.code !== 0) return { status: "failed" };
			const cover = normalizeCoverUrl(payload.data?.pic);
			return cover ? {
				status: "resolved",
				cover: toThumbnailCover(cover)
			} : { status: "missing" };
		} catch (error) {
			return isAbortError(error) ? { status: "aborted" } : { status: "failed" };
		}
	}
	function normalizeCoverUrl(value) {
		if (typeof value !== "string") return;
		const trimmed = value.trim();
		return trimmed ? trimmed.replace(/^http:/i, "https:") : void 0;
	}
	function toThumbnailCover(cover) {
		if (!/hdslb\.com\/bfs\//i.test(cover) || cover.includes("@")) return cover;
		return `${cover}${THUMBNAIL_SUFFIX}`;
	}
	var VideoCoverCache = class {
		fetcher;
		now;
		entries = new Map();
		pending = new Set();
		constructor(fetcher, now = Date.now) {
			this.fetcher = fetcher;
			this.now = now;
		}
		peek(bvid) {
			return this.entries.get(bvid)?.cover;
		}
		async resolve(bvid, signal) {
			if (!bvid) return;
			const entry = this.entries.get(bvid);
			if (entry?.cover !== void 0) return entry.cover;
			if (entry?.resolved || this.pending.has(bvid) || this.isBackingOff(entry)) return;
			this.pending.add(bvid);
			try {
				const outcome = await fetchVideoCover(bvid, {
					fetcher: this.fetcher,
					signal
				});
				switch (outcome.status) {
					case "resolved":
						this.remember(bvid, { cover: outcome.cover });
						return outcome.cover;
					case "missing":
						this.remember(bvid, { resolved: true });
						return;
					case "failed":
						this.remember(bvid, { failedAt: this.now() });
						return;
					case "aborted": return;
				}
			} finally {
				this.pending.delete(bvid);
			}
		}
		isBackingOff(entry) {
			return entry?.failedAt !== void 0 && this.now() - entry.failedAt < RETRY_DELAY;
		}
		remember(bvid, entry) {
			this.entries.delete(bvid);
			this.entries.set(bvid, entry);
			if (this.entries.size > MAX_ENTRIES) {
				const oldest = this.entries.keys().next();
				if (!oldest.done) this.entries.delete(oldest.value);
			}
		}
	};
	function isAbortError(error) {
		return error?.name === "AbortError";
	}
	async function fetchVideoChapters(source, options = {}) {
		const fetcher = options.fetcher ?? fetch;
		let cid = validPositiveInteger(source.cid) ? source.cid : void 0;
		try {
			if (cid === void 0) {
				const viewUrl = new URL("https://api.bilibili.com/x/web-interface/view");
				viewUrl.searchParams.set("bvid", source.bvid);
				const pages = readRecord((await readSuccessfulPayload(await fetcher(viewUrl, {
					credentials: "include",
					signal: options.signal
				})))?.data)?.pages;
				const pageIndex = validPositiveInteger(source.page) ? source.page - 1 : 0;
				const resolvedCid = (Array.isArray(pages) ? readRecord(pages[pageIndex]) : void 0)?.cid;
				cid = validPositiveInteger(resolvedCid) ? resolvedCid : void 0;
			}
			if (cid === void 0) return { chapters: [] };
			const playerUrl = new URL("https://api.bilibili.com/x/player/wbi/v2");
			playerUrl.searchParams.set("bvid", source.bvid);
			playerUrl.searchParams.set("cid", String(cid));
			const viewPoints = readRecord((await readSuccessfulPayload(await fetcher(playerUrl, {
				credentials: "include",
				signal: options.signal
			})))?.data)?.view_points;
			return {
				cid,
				chapters: parseVideoChapters(viewPoints)
			};
		} catch {
			return {
				cid,
				chapters: []
			};
		}
	}
	function parseVideoChapters(value) {
		if (!Array.isArray(value)) return [];
		return value.flatMap((entry) => {
			const record = readRecord(entry);
			const title = typeof record?.content === "string" ? record.content.trim() : "";
			const rawStart = record?.from;
			const rawEnd = record?.to;
			if (!title || typeof rawStart !== "number" || typeof rawEnd !== "number" || !Number.isFinite(rawStart) || !Number.isFinite(rawEnd) || rawStart < 0 || rawEnd <= rawStart) return [];
			const startTime = toStartSecond(rawStart);
			const endTime = toEndSecond(rawEnd);
			if (endTime <= startTime) return [];
			const cover = normalizeCoverUrl(record?.imgUrl);
			return [{
				title,
				startTime,
				endTime,
				...cover ? { cover } : {}
			}];
		});
	}
	async function readSuccessfulPayload(response) {
		if (!response.ok) return;
		const payload = readRecord(await response.json());
		return payload?.code === 0 ? payload : void 0;
	}
	function readRecord(value) {
		return value !== null && typeof value === "object" ? value : void 0;
	}
	function validPositiveInteger(value) {
		return typeof value === "number" && Number.isInteger(value) && value > 0;
	}
	var _GM_addValueChangeListener = (() => typeof GM_addValueChangeListener != "undefined" ? GM_addValueChangeListener : void 0)();
	var _GM_getValue = (() => typeof GM_getValue != "undefined" ? GM_getValue : void 0)();
	var _GM_removeValueChangeListener = (() => typeof GM_removeValueChangeListener != "undefined" ? GM_removeValueChangeListener : void 0)();
	var _GM_setValue = (() => typeof GM_setValue != "undefined" ? GM_setValue : void 0)();
	var _unsafeWindow = (() => typeof unsafeWindow != "undefined" ? unsafeWindow : void 0)();
	var LAYOUT_STORAGE_KEY = "bilibili-music-player:layout";
	var DEFAULT_LAYOUT = {
		version: 1,
		lastOpenMode: "full"
	};
	function readOpenPanelMode(value) {
		return value === "minimal" ? "minimal" : "full";
	}
	function readPosition(value) {
		if (!value || typeof value !== "object") return;
		const candidate = value;
		if (typeof candidate.x !== "number" || !Number.isFinite(candidate.x) || typeof candidate.y !== "number" || !Number.isFinite(candidate.y)) return;
		return {
			x: candidate.x,
			y: candidate.y
		};
	}
	function migrateLayoutData(raw) {
		if (!raw || typeof raw !== "object") return DEFAULT_LAYOUT;
		const candidate = raw;
		if (candidate.version !== 1) return DEFAULT_LAYOUT;
		const migrated = {
			version: 1,
			lastOpenMode: readOpenPanelMode(candidate.lastOpenMode)
		};
		const launcher = readPosition(candidate.launcher);
		if (launcher) migrated.launcher = launcher;
		const panel = readPosition(candidate.panel);
		if (panel) migrated.panel = panel;
		return migrated;
	}
	var LayoutRepository = class {
		load() {
			return migrateLayoutData(_GM_getValue(LAYOUT_STORAGE_KEY));
		}
		savePosition(target, position) {
			_GM_setValue(LAYOUT_STORAGE_KEY, {
				...this.load(),
				[target]: position
			});
		}
		clearPosition(target) {
			const layout = this.load();
			delete layout[target];
			_GM_setValue(LAYOUT_STORAGE_KEY, layout);
		}
		saveLastOpenMode(lastOpenMode) {
			_GM_setValue(LAYOUT_STORAGE_KEY, {
				...this.load(),
				lastOpenMode
			});
		}
	};
	function clampPosition(position, elementSize, viewportSize) {
		const maximumX = Math.max(0, viewportSize.width - elementSize.width);
		const maximumY = Math.max(0, viewportSize.height - elementSize.height);
		return {
			x: Math.min(maximumX, Math.max(0, position.x)),
			y: Math.min(maximumY, Math.max(0, position.y))
		};
	}
	function positionsEqual(first, second) {
		return first.x === second.x && first.y === second.y;
	}
	var DRAG_THRESHOLD = 4;
	var layoutRepository$1 = new LayoutRepository();
	function viewportSize() {
		return {
			width: window.innerWidth,
			height: window.innerHeight
		};
	}
	function useDraggablePosition(target, { pinDefaultAnchor = false } = {}) {
		const [element, setElement] = (0, preact_hooks.useState)(null);
		const [position, setPosition] = (0, preact_hooks.useState)(() => layoutRepository$1.load()[target]);
		const activeDrag = (0, preact_hooks.useRef)();
		const suppressClick = (0, preact_hooks.useRef)(false);
		const ref = (0, preact_hooks.useCallback)((nextElement) => {
			setElement((currentElement) => currentElement === nextElement ? currentElement : nextElement);
		}, []);
		const syncPosition = (0, preact_hooks.useCallback)(() => {
			if (!element) return;
			setPosition((currentPosition) => {
				const bounds = element.getBoundingClientRect();
				if (bounds.width === 0 && bounds.height === 0) return currentPosition;
				if (!currentPosition) return pinDefaultAnchor ? {
					x: bounds.left,
					y: bounds.top
				} : currentPosition;
				const nextPosition = clampPosition(currentPosition, {
					width: bounds.width,
					height: bounds.height
				}, viewportSize());
				return positionsEqual(currentPosition, nextPosition) ? currentPosition : nextPosition;
			});
		}, [element, pinDefaultAnchor]);
		(0, preact_hooks.useLayoutEffect)(syncPosition, [pinDefaultAnchor && position === void 0, syncPosition]);
		(0, preact_hooks.useEffect)(() => {
			if (!element) return;
			window.addEventListener("resize", syncPosition);
			const resizeObserver = new ResizeObserver(syncPosition);
			resizeObserver.observe(element);
			return () => {
				window.removeEventListener("resize", syncPosition);
				resizeObserver.disconnect();
			};
		}, [syncPosition, element]);
		const onPointerDown = (0, preact_hooks.useCallback)((event) => {
			if (!element || !event.isPrimary || event.pointerType === "mouse" && event.button !== 0) return;
			const bounds = element.getBoundingClientRect();
			const originPosition = {
				x: bounds.left,
				y: bounds.top
			};
			suppressClick.current = false;
			activeDrag.current = {
				pointerId: event.pointerId,
				captureElement: event.currentTarget,
				movedElement: element,
				originPointerX: event.clientX,
				originPointerY: event.clientY,
				originPosition,
				lastPosition: originPosition,
				dragged: false
			};
			event.currentTarget.setPointerCapture(event.pointerId);
		}, [element]);
		const onPointerMove = (0, preact_hooks.useCallback)((event) => {
			const drag = activeDrag.current;
			if (!drag || drag.pointerId !== event.pointerId) return;
			const deltaX = event.clientX - drag.originPointerX;
			const deltaY = event.clientY - drag.originPointerY;
			if (!drag.dragged && Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD) return;
			drag.dragged = true;
			const bounds = drag.movedElement.getBoundingClientRect();
			const nextPosition = clampPosition({
				x: drag.originPosition.x + deltaX,
				y: drag.originPosition.y + deltaY
			}, {
				width: bounds.width,
				height: bounds.height
			}, viewportSize());
			drag.lastPosition = nextPosition;
			setPosition(nextPosition);
			event.preventDefault();
		}, []);
		const finishDrag = (0, preact_hooks.useCallback)((event, cancelled) => {
			const drag = activeDrag.current;
			if (!drag || drag.pointerId !== event.pointerId) return;
			if (drag.dragged) {
				setPosition(drag.lastPosition);
				layoutRepository$1.savePosition(target, drag.lastPosition);
				suppressClick.current = !cancelled;
			}
			activeDrag.current = void 0;
			if (drag.captureElement.hasPointerCapture(event.pointerId)) drag.captureElement.releasePointerCapture(event.pointerId);
		}, [target]);
		const onPointerUp = (0, preact_hooks.useCallback)((event) => finishDrag(event, false), [finishDrag]);
		const onPointerCancel = (0, preact_hooks.useCallback)((event) => finishDrag(event, true), [finishDrag]);
		const consumeSuppressedClick = (0, preact_hooks.useCallback)(() => {
			if (!suppressClick.current) return false;
			suppressClick.current = false;
			return true;
		}, []);
		const saveCurrentPosition = (0, preact_hooks.useCallback)(() => {
			if (!element) return;
			const bounds = element.getBoundingClientRect();
			const nextPosition = clampPosition({
				x: bounds.left,
				y: bounds.top
			}, {
				width: bounds.width,
				height: bounds.height
			}, viewportSize());
			setPosition(nextPosition);
			layoutRepository$1.savePosition(target, nextPosition);
		}, [element, target]);
		const resetPosition = (0, preact_hooks.useCallback)(() => {
			activeDrag.current = void 0;
			suppressClick.current = false;
			setPosition(void 0);
			layoutRepository$1.clearPosition(target);
		}, [target]);
		return {
			ref,
			style: position ? {
				left: position.x,
				top: position.y,
				right: "auto",
				bottom: "auto"
			} : void 0,
			onPointerDown,
			onPointerMove,
			onPointerUp,
			onPointerCancel,
			consumeSuppressedClick,
			saveCurrentPosition,
			resetPosition
		};
	}
	function clampIndex(index, length) {
		return Math.min(Math.max(index, 0), length);
	}
	function moveTrackToIndex(tracks, trackId, toIndex) {
		const fromIndex = tracks.findIndex((track) => track.id === trackId);
		if (fromIndex === -1 || !Number.isFinite(toIndex)) return;
		const next = [...tracks];
		const [moved] = next.splice(fromIndex, 1);
		const insertIndex = clampIndex(toIndex > fromIndex ? toIndex - 1 : toIndex, next.length);
		next.splice(insertIndex, 0, moved);
		if (insertIndex === fromIndex) return;
		return {
			tracks: next,
			index: insertIndex
		};
	}
	function resolveKeyboardMove(tracks, trackId, key) {
		const fromIndex = tracks.findIndex((track) => track.id === trackId);
		if (fromIndex === -1) return;
		if (key === "Home") return fromIndex === 0 ? void 0 : {
			toIndex: 0,
			index: 0
		};
		if (key === "End") return fromIndex === tracks.length - 1 ? void 0 : {
			toIndex: tracks.length,
			index: tracks.length - 1
		};
		const index = fromIndex + (key === "ArrowDown" ? 1 : -1);
		if (index < 0 || index >= tracks.length) return;
		return {
			toIndex: key === "ArrowDown" ? index + 1 : index,
			index
		};
	}
	function resolveDropIndex(fromIndex, dropIndex) {
		if (fromIndex < 0 || dropIndex < 0) return;
		return dropIndex === fromIndex || dropIndex === fromIndex + 1 ? void 0 : dropIndex;
	}
	var LONG_PRESS_SLOP_PX = 8;
	var CLICK_SLOP_PX = 6;
	var EDGE_SCROLL_ZONE_PX = 28;
	var EDGE_SCROLL_MAX_STEP_PX = 14;
	var ROW_CONTROL_SELECTOR = ".row-action, .row-select, input, select, textarea, a";
	function useTrackReorder({ onMove, describePosition }) {
		const [draggingTrackId, setDraggingTrackId] = (0, preact_hooks.useState)();
		const [dropIndex, setDropIndex] = (0, preact_hooks.useState)();
		const longPressTimer = (0, preact_hooks.useRef)();
		const activeDrag = (0, preact_hooks.useRef)();
		const pendingDrag = (0, preact_hooks.useRef)();
		const isDragging = (0, preact_hooks.useRef)(false);
		const focusFrame = (0, preact_hooks.useRef)();
		const scrollFrame = (0, preact_hooks.useRef)();
		const containerListener = (0, preact_hooks.useRef)();
		const onMoveRef = (0, preact_hooks.useRef)(onMove);
		onMoveRef.current = onMove;
		const describeRef = (0, preact_hooks.useRef)(describePosition);
		describeRef.current = describePosition;
		const onKeyDownRef = (0, preact_hooks.useRef)(() => {});
		const readRows = (0, preact_hooks.useCallback)((element) => Array.from(element.querySelectorAll(".track-row")), []);
		const readTrackIds = (0, preact_hooks.useCallback)((element) => readRows(element).map((row) => row.dataset.trackId ?? ""), [readRows]);
		const computeDropIndex = (0, preact_hooks.useCallback)((element, clientY) => {
			const rows = readRows(element);
			for (let index = 0; index < rows.length; index += 1) {
				const bounds = rows[index].getBoundingClientRect();
				if (clientY < bounds.top + bounds.height / 2) return index;
			}
			return rows.length;
		}, [readRows]);
		const cancelLongPress = (0, preact_hooks.useCallback)(() => {
			if (longPressTimer.current !== void 0) {
				window.clearTimeout(longPressTimer.current);
				longPressTimer.current = void 0;
			}
		}, []);
		const stopFocusRestore = (0, preact_hooks.useCallback)(() => {
			if (focusFrame.current !== void 0) {
				cancelAnimationFrame(focusFrame.current);
				focusFrame.current = void 0;
			}
		}, []);
		const restoreRowFocus = (0, preact_hooks.useCallback)((element, trackId) => {
			stopFocusRestore();
			focusFrame.current = requestAnimationFrame(() => {
				focusFrame.current = void 0;
				findTrackRow(element, trackId)?.querySelector(".track-main")?.focus();
			});
		}, [stopFocusRestore]);
		const updateDropIndex = (0, preact_hooks.useCallback)((drag) => {
			const next = resolveDropIndex(readTrackIds(drag.listElement).indexOf(drag.trackId), computeDropIndex(drag.listElement, drag.pointerY));
			if (drag.dropIndex === next) return;
			drag.dropIndex = next;
			setDropIndex(next);
		}, [computeDropIndex, readTrackIds]);
		const stopEdgeScroll = (0, preact_hooks.useCallback)(() => {
			if (scrollFrame.current !== void 0) {
				cancelAnimationFrame(scrollFrame.current);
				scrollFrame.current = void 0;
			}
		}, []);
		const edgeScrollStep = (0, preact_hooks.useCallback)((drag) => {
			const { listElement, pointerY } = drag;
			const bounds = listElement.getBoundingClientRect();
			const topDistance = pointerY - bounds.top;
			const bottomDistance = bounds.bottom - pointerY;
			if (topDistance < EDGE_SCROLL_ZONE_PX && listElement.scrollTop > 0) {
				const intensity = 1 - Math.max(topDistance, 0) / EDGE_SCROLL_ZONE_PX;
				return -Math.ceil(intensity * EDGE_SCROLL_MAX_STEP_PX);
			}
			if (bottomDistance < EDGE_SCROLL_ZONE_PX && listElement.scrollTop + listElement.clientHeight < listElement.scrollHeight - 1) {
				const intensity = 1 - Math.max(bottomDistance, 0) / EDGE_SCROLL_ZONE_PX;
				return Math.ceil(intensity * EDGE_SCROLL_MAX_STEP_PX);
			}
			return 0;
		}, []);
		const stepEdgeScroll = (0, preact_hooks.useCallback)(() => {
			scrollFrame.current = void 0;
			const drag = activeDrag.current;
			if (!drag || !drag.started || drag.settled) return;
			const step = edgeScrollStep(drag);
			if (step === 0) return;
			drag.listElement.scrollTop += step;
			updateDropIndex(drag);
			scrollFrame.current = requestAnimationFrame(stepEdgeScroll);
		}, [edgeScrollStep, updateDropIndex]);
		const ensureEdgeScroll = (0, preact_hooks.useCallback)(() => {
			if (scrollFrame.current === void 0) scrollFrame.current = requestAnimationFrame(stepEdgeScroll);
		}, [stepEdgeScroll]);
		const startDragging = (0, preact_hooks.useCallback)((drag) => {
			cancelLongPress();
			if (drag.settled || drag.started) return;
			drag.started = true;
			isDragging.current = true;
			setDraggingTrackId(drag.trackId);
			capturePointer(drag);
			updateDropIndex(drag);
			ensureEdgeScroll();
		}, [
			cancelLongPress,
			ensureEdgeScroll,
			updateDropIndex
		]);
		(0, preact_hooks.useEffect)(() => () => {
			cancelLongPress();
			stopFocusRestore();
			stopEdgeScroll();
			containerListener.current?.abort();
			containerListener.current = void 0;
			activeDrag.current = void 0;
		}, [
			cancelLongPress,
			stopEdgeScroll,
			stopFocusRestore
		]);
		const onPointerDown = (0, preact_hooks.useCallback)((trackId, event) => {
			if (!event.isPrimary || event.pointerType === "mouse" && event.button !== 0) return;
			if (event.target instanceof Element && event.target.closest(ROW_CONTROL_SELECTOR)) return;
			const listElement = event.currentTarget.closest(".track-list");
			if (!listElement) return;
			isDragging.current = false;
			const row = event.currentTarget;
			cancelLongPress();
			activeDrag.current = {
				pointerId: event.pointerId,
				pointerType: event.pointerType,
				row,
				listElement,
				trackId,
				originPointerY: event.clientY,
				pointerY: event.clientY,
				started: false,
				settled: false,
				dragged: false
			};
			const drag = activeDrag.current;
			longPressTimer.current = window.setTimeout(() => {
				longPressTimer.current = void 0;
				startDragging(drag);
			}, 200);
		}, [cancelLongPress, startDragging]);
		const onPointerMove = (0, preact_hooks.useCallback)((event) => {
			const drag = activeDrag.current;
			if (!drag || drag.pointerId !== event.pointerId) return;
			drag.pointerY = event.clientY;
			if (!drag.started) {
				if (Math.abs(event.clientY - drag.originPointerY) > LONG_PRESS_SLOP_PX) {
					cancelLongPress();
					stopEdgeScroll();
					activeDrag.current = void 0;
				}
				return;
			}
			event.preventDefault();
			updateDropIndex(drag);
			ensureEdgeScroll();
		}, [
			cancelLongPress,
			ensureEdgeScroll,
			stopEdgeScroll,
			updateDropIndex
		]);
		const finishDrag = (0, preact_hooks.useCallback)((event, commit, moved) => {
			const drag = activeDrag.current;
			if (!drag || drag.pointerId !== event.pointerId) return;
			cancelLongPress();
			stopEdgeScroll();
			drag.settled = true;
			drag.dragged = isDragging.current && (moved || Math.abs(event.clientY - drag.originPointerY) > CLICK_SLOP_PX);
			isDragging.current = false;
			pendingDrag.current = drag;
			activeDrag.current = void 0;
			releasePointer(drag, event.pointerId);
			setDraggingTrackId(void 0);
			setDropIndex(void 0);
			if (!drag.started) return;
			drag.started = false;
			if (commit && drag.dropIndex !== void 0) {
				const listElement = drag.listElement;
				const refocus = isFocused(drag.row);
				onMoveRef.current(drag.trackId, drag.dropIndex);
				if (refocus) restoreRowFocus(listElement, drag.trackId);
			}
		}, [
			cancelLongPress,
			restoreRowFocus,
			stopEdgeScroll
		]);
		const onPointerUp = (0, preact_hooks.useCallback)((event) => finishDrag(event, true, false), [finishDrag]);
		const onPointerCancel = (0, preact_hooks.useCallback)((event) => finishDrag(event, false, true), [finishDrag]);
		const onClick = (0, preact_hooks.useCallback)((event) => {
			const dragged = Boolean(pendingDrag.current?.dragged);
			pendingDrag.current = void 0;
			if (dragged) {
				event.preventDefault();
				event.stopPropagation();
				return;
			}
			const row = event.currentTarget;
			Promise.resolve().then(() => {
				if (!rowHasFocusedControl(row) && !isFocused(row)) row.focus();
			});
		}, []);
		const announcePosition = (0, preact_hooks.useCallback)((listElement, index) => {
			const total = readRows(listElement).length;
			const region = getAnnounceRegion(listElement);
			region.textContent = "";
			region.textContent = describeRef.current?.(index, total) ?? `已移动到第 ${index + 1} 首`;
		}, [readRows]);
		onKeyDownRef.current = (0, preact_hooks.useCallback)((event) => {
			const listElement = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
			if (!listElement) return;
			const key = event.key;
			if (key !== "ArrowUp" && key !== "ArrowDown" && key !== "Home" && key !== "End") return;
			const trackId = (event.target instanceof Element ? event.target.closest(".track-row") : null)?.dataset.trackId;
			if (!trackId) return;
			event.preventDefault();
			event.stopPropagation();
			const move = resolveKeyboardMove(readTrackIds(listElement).map((id) => ({ id })), trackId, key);
			if (!move) return;
			onMoveRef.current(trackId, move.toIndex);
			announcePosition(listElement, move.index);
			restoreRowFocus(listElement, trackId);
		}, [
			announcePosition,
			readTrackIds,
			restoreRowFocus
		]);
		return {
			containerRef: (0, preact_hooks.useCallback)((element) => {
				if (!element || containerListener.current) return;
				const controller = new AbortController();
				element.addEventListener("keydown", onKeyDownRef.current, {
					capture: true,
					signal: controller.signal
				});
				containerListener.current = controller;
			}, []),
			draggingTrackId,
			dropIndex,
			bindRow: (0, preact_hooks.useCallback)((trackId) => ({
				class: `track-row ${draggingTrackId === trackId ? "reorder-source" : ""}`.trim(),
				tabIndex: 0,
				title: "按住拖动调整顺序，也可用方向键",
				"aria-label": "调整歌曲顺序（上下方向键）",
				onPointerDown: (event) => onPointerDown(trackId, event),
				onPointerMove,
				onPointerUp,
				onPointerCancel,
				onClick
			}), [
				draggingTrackId,
				onClick,
				onPointerCancel,
				onPointerDown,
				onPointerMove,
				onPointerUp
			])
		};
	}
	function findTrackRow(element, trackId) {
		return element?.querySelector(`.track-row[data-track-id="${trackId}"]`) ?? void 0;
	}
	function isFocused(element) {
		const root = element.getRootNode();
		return root instanceof Document || root instanceof ShadowRoot ? root.activeElement === element : false;
	}
	function rowHasFocusedControl(row) {
		const active = row.getRootNode().activeElement;
		if (!active || active === row || !row.contains(active)) return false;
		return active.matches("input, textarea, select, [contenteditable=\"true\"], [contenteditable=\"\"]");
	}
	function capturePointer(drag) {
		try {
			if (!drag.row.hasPointerCapture(drag.pointerId)) drag.row.setPointerCapture(drag.pointerId);
		} catch {}
	}
	function releasePointer(drag, pointerId) {
		try {
			if (drag.row.hasPointerCapture(pointerId)) drag.row.releasePointerCapture(pointerId);
		} catch {}
	}
	function getAnnounceRegion(container) {
		const existing = container.querySelector(".track-reorder-status");
		if (existing) return existing;
		const region = document.createElement("div");
		region.className = "track-reorder-status";
		region.setAttribute("role", "status");
		region.setAttribute("aria-live", "polite");
		container.append(region);
		return region;
	}
	var EMPTY = new Set();
	function emptyTrackSelection() {
		return EMPTY;
	}
	function toggleTrackSelection(selection, trackId) {
		const next = new Set(selection);
		if (!next.delete(trackId)) next.add(trackId);
		return next;
	}
	function selectAllTracks(selection, tracks) {
		return areAllTracksSelected(selection, tracks) ? selection : new Set(tracks.map((track) => track.id));
	}
	function pruneTrackSelection(selection, tracks) {
		if (selection.size === 0) return selection;
		const alive = new Set(tracks.map((track) => track.id));
		const next = new Set();
		for (const id of selection) if (alive.has(id)) next.add(id);
		return next.size === selection.size ? selection : next;
	}
	function resolveSelectedTrackIds(selection, tracks) {
		if (selection.size === 0) return [];
		return tracks.filter((track) => selection.has(track.id)).map((track) => track.id);
	}
	function countSelectedTracks(selection, tracks) {
		if (selection.size === 0) return 0;
		return tracks.reduce((count, track) => selection.has(track.id) ? count + 1 : count, 0);
	}
	function areAllTracksSelected(selection, tracks) {
		return tracks.length > 0 && tracks.every((track) => selection.has(track.id));
	}
	var SETTINGS_STORAGE_KEY = "bilibili-music-player:settings";
	var OPEN_MODE_PREFERENCES = [
		"remember",
		"full",
		"minimal"
	];
	var DEFAULT_SETTINGS = {
		version: 1,
		openMode: "remember"
	};
	function migrateSettingsData(raw) {
		if (!raw || typeof raw !== "object") return DEFAULT_SETTINGS;
		const candidate = raw;
		if (candidate.version !== 1) return DEFAULT_SETTINGS;
		return {
			version: 1,
			openMode: readOpenModePreference(candidate.openMode)
		};
	}
	function resolveOpenMode(preference, lastOpenMode) {
		return preference === "remember" ? lastOpenMode : preference;
	}
	function readOpenModePreference(value) {
		return OPEN_MODE_PREFERENCES.includes(value) ? value : "remember";
	}
	var SettingsRepository = class {
		load() {
			return migrateSettingsData(_GM_getValue(SETTINGS_STORAGE_KEY));
		}
		saveOpenMode(openMode) {
			_GM_setValue(SETTINGS_STORAGE_KEY, {
				...this.load(),
				openMode
			});
		}
	};
	function calculatePlaybackProgress({ currentTime, startTime, endTime, duration, storedDuration }) {
		const effectiveEnd = endTime ?? (duration > 0 ? duration : storedDuration);
		if (!Number.isFinite(currentTime) || !Number.isFinite(startTime) || !Number.isFinite(effectiveEnd) || effectiveEnd <= startTime) return 0;
		return Math.min(1, Math.max(0, (currentTime - startTime) / (effectiveEnd - startTime)));
	}
	var PLAY_MODE_LABELS = {
		sequence: "顺序播放",
		"list-loop": "列表循环",
		"single-loop": "单曲循环",
		shuffle: "随机播放"
	};
	var AUDIO_ONLY_BUTTON_LABEL = "纯音频模式";
	function PlayerControls({ variant, playMode, runtime, audioOnlyState, progress, onToggleAudioOnly, onCyclePlayMode, onPrevious, onTogglePlayback, onNext, onToggleMute, onSetVolume }) {
		const playButton = (0, preact_jsx_runtime.jsx)("button", {
			class: "play-button",
			type: "button",
			title: runtime.playing ? "暂停" : "播放",
			"aria-label": runtime.playing ? "暂停" : "播放",
			disabled: !runtime.mediaReady,
			onClick: onTogglePlayback,
			children: runtime.playing ? (0, preact_jsx_runtime.jsx)(Pause, {
				size: 22,
				fill: "currentColor",
				"aria-hidden": "true"
			}) : (0, preact_jsx_runtime.jsx)(Play, {
				size: 22,
				fill: "currentColor",
				"aria-hidden": "true"
			})
		});
		return (0, preact_jsx_runtime.jsxs)("div", {
			class: `transport transport-${variant}`,
			children: [
				(0, preact_jsx_runtime.jsx)("button", {
					class: `icon-button audio-mode-button ${audioOnlyState.status}`,
					type: "button",
					title: AUDIO_ONLY_BUTTON_LABEL,
					"aria-label": AUDIO_ONLY_BUTTON_LABEL,
					"aria-pressed": audioOnlyState.requested,
					onClick: onToggleAudioOnly,
					children: (0, preact_jsx_runtime.jsx)(Headphones, {
						size: 19,
						"aria-hidden": "true"
					})
				}),
				(0, preact_jsx_runtime.jsx)("button", {
					class: "icon-button",
					type: "button",
					title: PLAY_MODE_LABELS[playMode],
					"aria-label": PLAY_MODE_LABELS[playMode],
					onClick: onCyclePlayMode,
					children: (0, preact_jsx_runtime.jsx)(PlayModeIcon, { mode: playMode })
				}),
				(0, preact_jsx_runtime.jsx)("button", {
					class: "icon-button",
					type: "button",
					title: "上一首",
					"aria-label": "上一首",
					disabled: !runtime.mediaReady,
					onClick: onPrevious,
					children: (0, preact_jsx_runtime.jsx)(SkipBack, {
						size: 20,
						"aria-hidden": "true"
					})
				}),
				variant === "minimal" ? (0, preact_jsx_runtime.jsxs)("div", {
					class: "circular-play-control",
					style: { "--play-progress": String((progress ?? 0) * 100) },
					children: [
						(0, preact_jsx_runtime.jsxs)("svg", {
							class: "circular-progress",
							viewBox: "0 0 40 40",
							"aria-hidden": "true",
							children: [(0, preact_jsx_runtime.jsx)("circle", {
								class: "circular-progress-track",
								cx: "20",
								cy: "20",
								r: "18"
							}), (0, preact_jsx_runtime.jsx)("circle", {
								class: "circular-progress-value",
								cx: "20",
								cy: "20",
								r: "18",
								pathLength: "100"
							})]
						}),
						playButton,
						(0, preact_jsx_runtime.jsx)("span", {
							class: "visually-hidden",
							role: "progressbar",
							"aria-label": "播放进度",
							"aria-valuemin": 0,
							"aria-valuemax": 100,
							"aria-valuenow": Math.round((progress ?? 0) * 100)
						})
					]
				}) : playButton,
				(0, preact_jsx_runtime.jsx)("button", {
					class: "icon-button",
					type: "button",
					title: "下一首",
					"aria-label": "下一首",
					disabled: !runtime.mediaReady,
					onClick: onNext,
					children: (0, preact_jsx_runtime.jsx)(SkipForward, {
						size: 20,
						"aria-hidden": "true"
					})
				}),
				(0, preact_jsx_runtime.jsxs)("div", {
					class: "volume-control",
					children: [(0, preact_jsx_runtime.jsx)("button", {
						class: "icon-button",
						type: "button",
						title: runtime.muted ? "取消静音" : "静音",
						"aria-label": runtime.muted ? "取消静音" : "静音",
						onClick: onToggleMute,
						children: runtime.muted || runtime.volume === 0 ? (0, preact_jsx_runtime.jsx)(VolumeX, {
							size: 19,
							"aria-hidden": "true"
						}) : (0, preact_jsx_runtime.jsx)(Volume2, {
							size: 19,
							"aria-hidden": "true"
						})
					}), (0, preact_jsx_runtime.jsx)("input", {
						class: "range volume-range",
						type: "range",
						min: "0",
						max: "1",
						step: "0.01",
						value: runtime.muted ? 0 : runtime.volume,
						"aria-label": "音量",
						onInput: (event) => onSetVolume(Number(event.currentTarget.value))
					})]
				})
			]
		});
	}
	function PlayModeIcon({ mode }) {
		switch (mode) {
			case "list-loop": return (0, preact_jsx_runtime.jsx)(Repeat, {
				size: 19,
				"aria-hidden": "true"
			});
			case "single-loop": return (0, preact_jsx_runtime.jsx)(Repeat1, {
				size: 19,
				"aria-hidden": "true"
			});
			case "shuffle": return (0, preact_jsx_runtime.jsx)(Shuffle, {
				size: 19,
				"aria-hidden": "true"
			});
			default: return (0, preact_jsx_runtime.jsx)(ListMusic, {
				size: 19,
				"aria-hidden": "true"
			});
		}
	}
	function audioOnlyReasonLabel(reason) {
		switch (reason) {
			case "durl-only": return "当前视频只提供音视频混流";
			case "missing-audio": return "DASH 清单没有可用音频";
			case "missing-dash":
			case "invalid-payload": return "未找到可改写的 DASH 清单";
			case "invalid-json": return "播放清单不是有效 JSON";
			case "unsupported-response-type": return "播放器使用了暂不支持的响应格式";
			case "playinfo-nonconfigurable": return "首屏播放信息无法拦截";
			case "playinfo-rewrite-failed":
			case "fetch-rewrite-failed":
			case "xhr-rewrite-failed": return "播放清单拦截失败";
			default: return "当前播放格式不受支持";
		}
	}
	function MinimalPlayer({ playMode, runtime, audioOnlyState, drag, onToggleAudioOnly, onCyclePlayMode, onPrevious, onTogglePlayback, onNext, onToggleMute, onSetVolume, onExpand, onClose }) {
		const [interactionPromptVisible, setInteractionPromptVisible] = (0, preact_hooks.useState)(false);
		const [interactionPromptPlacement, setInteractionPromptPlacement] = (0, preact_hooks.useState)("above");
		const playerElement = (0, preact_hooks.useRef)(null);
		const setPlayerElement = (0, preact_hooks.useCallback)((element) => {
			playerElement.current = element;
			drag.ref(element);
		}, [drag.ref]);
		const progress = calculatePlaybackProgress({
			currentTime: runtime.currentTime,
			startTime: runtime.nowPlaying.startTime,
			endTime: runtime.nowPlaying.endTime,
			duration: runtime.duration,
			storedDuration: runtime.nowPlaying.storedDuration
		});
		(0, preact_hooks.useEffect)(() => {
			if (!runtime.requiresInteraction) {
				setInteractionPromptVisible(false);
				return;
			}
			setInteractionPromptVisible(true);
			const timeout = window.setTimeout(() => setInteractionPromptVisible(false), 5e3);
			return () => window.clearTimeout(timeout);
		}, [runtime.message, runtime.requiresInteraction]);
		(0, preact_hooks.useLayoutEffect)(() => {
			const element = playerElement.current;
			if (!interactionPromptVisible || !element) return;
			const bounds = element.getBoundingClientRect();
			const promptExtent = 38;
			const nextPlacement = bounds.bottom + promptExtent <= window.innerHeight || bounds.top < promptExtent ? "below" : "above";
			setInteractionPromptPlacement(nextPlacement);
		}, [
			drag.style?.left,
			drag.style?.top,
			interactionPromptVisible
		]);
		return (0, preact_jsx_runtime.jsxs)("section", {
			ref: setPlayerElement,
			class: "minimal-player",
			style: drag.style,
			"aria-label": "Bilibili 音乐播放器（极简模式）",
			onPointerDown: (event) => {
				if (event.target instanceof Element && event.target.closest("button, input, select, textarea, a")) return;
				drag.onPointerDown(event);
			},
			onPointerMove: drag.onPointerMove,
			onPointerUp: drag.onPointerUp,
			onPointerCancel: drag.onPointerCancel,
			children: [
				(0, preact_jsx_runtime.jsxs)("div", {
					class: "minimal-now-playing",
					children: [(0, preact_jsx_runtime.jsx)("strong", {
						title: runtime.nowPlaying.title,
						children: runtime.mediaReady ? runtime.nowPlaying.title : "等待播放器"
					}), runtime.mediaReady && runtime.nowPlaying.uploader && (0, preact_jsx_runtime.jsx)("span", {
						title: runtime.nowPlaying.uploader,
						children: runtime.nowPlaying.uploader
					})]
				}),
				(0, preact_jsx_runtime.jsx)(PlayerControls, {
					variant: "minimal",
					playMode,
					runtime,
					audioOnlyState,
					progress,
					onToggleAudioOnly,
					onCyclePlayMode,
					onPrevious,
					onTogglePlayback,
					onNext,
					onToggleMute,
					onSetVolume
				}),
				interactionPromptVisible && (0, preact_jsx_runtime.jsx)("button", {
					class: `minimal-interaction-prompt ${interactionPromptPlacement}`,
					type: "button",
					"aria-label": "点击继续播放",
					onClick: onTogglePlayback,
					children: "点击继续播放"
				}),
				(0, preact_jsx_runtime.jsx)("button", {
					class: "icon-button minimal-action-button",
					type: "button",
					title: "展开完整播放器",
					"aria-label": "展开完整播放器",
					onClick: onExpand,
					children: (0, preact_jsx_runtime.jsx)(Maximize2, {
						size: 18,
						"aria-hidden": "true"
					})
				}),
				(0, preact_jsx_runtime.jsx)("button", {
					class: "icon-button close-panel-button minimal-action-button",
					type: "button",
					title: "收起播放器",
					"aria-label": "收起播放器",
					onClick: onClose,
					children: (0, preact_jsx_runtime.jsx)(X, {
						size: 18,
						"aria-hidden": "true"
					})
				})
			]
		});
	}
	var PLAY_MODES$1 = [
		"sequence",
		"list-loop",
		"single-loop",
		"shuffle"
	];
	var layoutRepository = new LayoutRepository();
	var settingsRepository = new SettingsRepository();
	function App({ store, engine, audioOnly }) {
		const [displayMode, setDisplayMode] = (0, preact_hooks.useState)("launcher");
		const [creatingPlaylist, setCreatingPlaylist] = (0, preact_hooks.useState)(false);
		const [newPlaylistName, setNewPlaylistName] = (0, preact_hooks.useState)("");
		const [renamingPlaylistId, setRenamingPlaylistId] = (0, preact_hooks.useState)();
		const [playlistNameDraft, setPlaylistNameDraft] = (0, preact_hooks.useState)("");
		const renameInput = (0, preact_hooks.useRef)(null);
		const [editorTrack, setEditorTrack] = (0, preact_hooks.useState)();
		const [importOpen, setImportOpen] = (0, preact_hooks.useState)(false);
		const [backupOpen, setBackupOpen] = (0, preact_hooks.useState)(false);
		const [openMode, setOpenMode] = (0, preact_hooks.useState)(() => settingsRepository.load().openMode);
		const [settingsOrigin, setSettingsOrigin] = (0, preact_hooks.useState)();
		const [exportResult, setExportResult] = (0, preact_hooks.useState)({});
		const [playlistPendingDeletion, setPlaylistPendingDeletion] = (0, preact_hooks.useState)();
		const [trackPendingDeletion, setTrackPendingDeletion] = (0, preact_hooks.useState)();
		const [selection, setSelection] = (0, preact_hooks.useState)(emptyTrackSelection);
		const [batchPendingDeletion, setBatchPendingDeletion] = (0, preact_hooks.useState)();
		const launcherDrag = useDraggablePosition("launcher");
		const panelDrag = useDraggablePosition("panel", { pinDefaultAnchor: true });
		const reorder = useTrackReorder({
			onMove: (trackId, toIndex) => store.moveTrack(trackId, toIndex),
			describePosition: (index) => `已移动到第 ${index + 1} 首`
		});
		const data = store.data.value;
		const session = store.session.value;
		const runtime = engine.state.value;
		const audioOnlyState = audioOnly.state.value;
		const activePlaylist = data.playlists.find((playlist) => playlist.id === session.activePlaylistId) ?? data.playlists[0];
		const nowPlaying = runtime.nowPlaying;
		(0, preact_hooks.useEffect)(() => {
			setSelection((current) => pruneTrackSelection(current, activePlaylist.tracks));
		}, [activePlaylist.id, activePlaylist.tracks]);
		(0, preact_hooks.useEffect)(() => {
			if (renamingPlaylistId === void 0) return;
			const input = renameInput.current;
			if (!input) return;
			input.focus();
			input.select();
		}, [renamingPlaylistId]);
		(0, preact_hooks.useEffect)(() => {
			if (renamingPlaylistId === void 0) return;
			if (activePlaylist.id !== renamingPlaylistId) {
				setRenamingPlaylistId(void 0);
				setPlaylistNameDraft("");
			}
		}, [activePlaylist.id, renamingPlaylistId]);
		const selectedTrackIds = resolveSelectedTrackIds(selection, activePlaylist.tracks);
		const selectedTrackCount = countSelectedTracks(selection, activePlaylist.tracks);
		const allTracksSelected = areAllTracksSelected(selection, activePlaylist.tracks);
		const progressMinimum = nowPlaying.startTime;
		const progressMaximum = nowPlaying.endTime ?? (runtime.duration > 0 ? runtime.duration : nowPlaying.storedDuration);
		const audioFallbackNotice = audioOnlyState.status === "fallback" ? `纯音频模式未生效，已回退正常视频：${audioOnlyReasonLabel(audioOnlyState.reason)}` : void 0;
		const primaryNotice = runtime.message ?? audioFallbackNotice;
		const noticeActionable = Boolean(runtime.message && runtime.requiresInteraction);
		const noticeFallback = !runtime.message && Boolean(audioFallbackNotice);
		const createPlaylist = (event) => {
			event.preventDefault();
			store.createPlaylist(newPlaylistName);
			setNewPlaylistName("");
			setCreatingPlaylist(false);
		};
		const savePlaylistRename = (event) => {
			event.preventDefault();
			if (!playlistNameDraft.trim()) return;
			store.renamePlaylist(activePlaylist.id, playlistNameDraft);
			setRenamingPlaylistId(void 0);
			setPlaylistNameDraft("");
		};
		const cancelPlaylistRename = () => {
			setRenamingPlaylistId(void 0);
			setPlaylistNameDraft("");
		};
		const startPlaylistRename = () => {
			setCreatingPlaylist(false);
			setPlaylistNameDraft(activePlaylist.name);
			setRenamingPlaylistId(activePlaylist.id);
		};
		const toggleCreatePlaylist = () => {
			cancelPlaylistRename();
			setCreatingPlaylist((value) => !value);
		};
		const cyclePlayMode = () => {
			const currentIndex = PLAY_MODES$1.indexOf(session.playMode);
			engine.setPlayMode(PLAY_MODES$1[(currentIndex + 1) % PLAY_MODES$1.length]);
		};
		const restoreLibrary = (playlists) => {
			if (runtime.playbackContext === "playlist") {
				engine.currentMedia?.pause();
				engine.exitPlaylistPlayback();
			}
			store.replaceLibrary(playlists);
		};
		const showPanel = (mode) => {
			if (displayMode !== "launcher" && displayMode !== mode) panelDrag.saveCurrentPosition();
			layoutRepository.saveLastOpenMode(mode);
			setDisplayMode(mode);
		};
		const openSettings = () => {
			panelDrag.saveCurrentPosition();
			setSettingsOrigin(displayMode === "minimal" ? "minimal" : "full");
			setExportResult({});
			setDisplayMode("settings");
		};
		const selectOpenMode = (mode) => {
			settingsRepository.saveOpenMode(mode);
			setOpenMode(mode);
		};
		const exportLibrary = () => {
			try {
				const text = serializePlaylistBackup(createPlaylistBackup({ playlists: data.playlists }, version));
				downloadTextFile(backupFileName(), text);
				setExportResult({ status: "已开始下载备份文件" });
			} catch (error) {
				setExportResult({ error: error instanceof Error && error.message ? error.message : "导出失败，请重试" });
			}
		};
		const openImportBackup = () => {
			setExportResult({});
			setBackupOpen(true);
		};
		const overlays = (0, preact_jsx_runtime.jsxs)(preact_jsx_runtime.Fragment, { children: [
			importOpen && (0, preact_jsx_runtime.jsx)(ImportFavModal, {
				store,
				onClose: () => setImportOpen(false)
			}),
			backupOpen && (0, preact_jsx_runtime.jsx)(BackupModal, {
				store,
				onRestore: restoreLibrary,
				onClose: () => setBackupOpen(false)
			}),
			playlistPendingDeletion && (0, preact_jsx_runtime.jsx)(ConfirmModal, {
				title: "删除歌单",
				message: `确定删除歌单“${playlistPendingDeletion.name}”？`,
				warning: "删除后无法恢复，歌单里的歌曲会一并移除",
				onCancel: () => setPlaylistPendingDeletion(void 0),
				onConfirm: () => {
					store.removePlaylist(playlistPendingDeletion.id);
					setPlaylistPendingDeletion(void 0);
				}
			}),
			trackPendingDeletion && (0, preact_jsx_runtime.jsx)(ConfirmModal, {
				title: "删除歌曲",
				message: `确定删除歌曲“${trackPendingDeletion.title}”？`,
				warning: "删除后无法恢复。",
				onCancel: () => setTrackPendingDeletion(void 0),
				onConfirm: () => {
					store.removeTrack(trackPendingDeletion.id);
					setTrackPendingDeletion(void 0);
				}
			}),
			batchPendingDeletion && (0, preact_jsx_runtime.jsx)(ConfirmModal, {
				title: "批量删除歌曲",
				message: `确定删除“${batchPendingDeletion.playlistName}”中的 ${batchPendingDeletion.trackIds.length} 首歌曲？`,
				warning: "删除后无法恢复。",
				onCancel: () => setBatchPendingDeletion(void 0),
				onConfirm: () => {
					store.removeTracks(batchPendingDeletion.trackIds);
					setSelection(emptyTrackSelection());
					setBatchPendingDeletion(void 0);
				}
			})
		] });
		if (displayMode === "launcher") return (0, preact_jsx_runtime.jsx)("button", {
			ref: launcherDrag.ref,
			class: "floating-button",
			type: "button",
			style: launcherDrag.style,
			title: "打开 Bilibili 音乐播放器",
			"aria-label": "打开 Bilibili 音乐播放器",
			onPointerDown: launcherDrag.onPointerDown,
			onPointerMove: launcherDrag.onPointerMove,
			onPointerUp: launcherDrag.onPointerUp,
			onPointerCancel: launcherDrag.onPointerCancel,
			onClick: (event) => {
				if (launcherDrag.consumeSuppressedClick()) {
					event.preventDefault();
					return;
				}
				if (isFavlistPage()) {
					setDisplayMode("full");
					setImportOpen(true);
					return;
				}
				showPanel(resolveOpenMode(openMode, layoutRepository.load().lastOpenMode));
			},
			children: (0, preact_jsx_runtime.jsx)(Music2, {
				size: 22,
				"aria-hidden": "true"
			})
		});
		if (displayMode === "settings") return (0, preact_jsx_runtime.jsx)(SettingsPanel, {
			openMode,
			librarySummary: summarizeLibrary(data.playlists),
			drag: panelDrag,
			exportStatus: exportResult.status,
			exportError: exportResult.error,
			onSelectOpenMode: selectOpenMode,
			onResetPositions: () => {
				launcherDrag.resetPosition();
				panelDrag.resetPosition();
			},
			onExportBackup: exportLibrary,
			onImportBackup: openImportBackup,
			onBack: () => setDisplayMode(settingsOrigin ?? "full"),
			onClose: () => setDisplayMode("launcher"),
			children: overlays
		});
		if (displayMode === "minimal") return (0, preact_jsx_runtime.jsx)(MinimalPlayer, {
			playMode: session.playMode,
			runtime,
			audioOnlyState,
			drag: panelDrag,
			onToggleAudioOnly: () => audioOnly.toggle(engine.currentMedia?.currentTime ?? runtime.currentTime),
			onCyclePlayMode: cyclePlayMode,
			onPrevious: () => engine.previous(),
			onTogglePlayback: () => void engine.togglePlayback(),
			onNext: () => engine.next(),
			onToggleMute: () => engine.toggleMute(),
			onSetVolume: (volume) => engine.setVolume(volume),
			onExpand: () => showPanel("full"),
			onClose: () => setDisplayMode("launcher")
		});
		return (0, preact_jsx_runtime.jsxs)("section", {
			ref: panelDrag.ref,
			class: "player-panel",
			style: panelDrag.style,
			"aria-label": "Bilibili 音乐播放器",
			children: [
				(0, preact_jsx_runtime.jsxs)("header", {
					class: "panel-header",
					onPointerDown: (event) => {
						if (event.target instanceof Element && event.target.closest("button, input, select, textarea, a")) return;
						panelDrag.onPointerDown(event);
					},
					onPointerMove: panelDrag.onPointerMove,
					onPointerUp: panelDrag.onPointerUp,
					onPointerCancel: panelDrag.onPointerCancel,
					children: [(0, preact_jsx_runtime.jsxs)("div", {
						class: "brand",
						children: [
							(0, preact_jsx_runtime.jsx)(BrandLogo, {
								class: "brand-logo",
								size: 26,
								"aria-hidden": "true"
							}),
							(0, preact_jsx_runtime.jsx)("strong", { children: "Bilibili 音乐播放器" }),
							(0, preact_jsx_runtime.jsx)("span", {
								class: "version",
								children: version
							})
						]
					}), (0, preact_jsx_runtime.jsxs)("div", {
						class: "header-actions",
						children: [
							(0, preact_jsx_runtime.jsx)("button", {
								class: "icon-button",
								type: "button",
								title: "批量导入",
								"aria-label": "批量导入",
								onClick: () => setImportOpen(true),
								children: (0, preact_jsx_runtime.jsx)(StarPlus, {
									size: 18,
									"aria-hidden": "true"
								})
							}),
							(0, preact_jsx_runtime.jsx)("button", {
								class: "icon-button",
								type: "button",
								title: "极简模式",
								"aria-label": "极简模式",
								onClick: () => showPanel("minimal"),
								children: (0, preact_jsx_runtime.jsx)(Minimize2, {
									size: 18,
									"aria-hidden": "true"
								})
							}),
							(0, preact_jsx_runtime.jsx)("button", {
								class: "icon-button",
								type: "button",
								title: "设置",
								"aria-label": "设置",
								onClick: openSettings,
								children: (0, preact_jsx_runtime.jsx)(Settings, {
									size: 18,
									"aria-hidden": "true"
								})
							}),
							(0, preact_jsx_runtime.jsx)("button", {
								class: "icon-button close-panel-button",
								type: "button",
								title: "收起播放器",
								"aria-label": "收起播放器",
								onClick: () => setDisplayMode("launcher"),
								children: (0, preact_jsx_runtime.jsx)(X, {
									size: 18,
									"aria-hidden": "true"
								})
							})
						]
					})]
				}),
				(0, preact_jsx_runtime.jsxs)("div", {
					class: "now-playing",
					children: [(0, preact_jsx_runtime.jsx)("div", {
						class: "cover",
						children: nowPlaying.cover ? (0, preact_jsx_runtime.jsx)("img", {
							src: nowPlaying.cover,
							alt: ""
						}) : (0, preact_jsx_runtime.jsx)(Music2, {
							size: 28,
							"aria-hidden": "true"
						})
					}), (0, preact_jsx_runtime.jsxs)("div", {
						class: "now-playing-copy",
						children: [
							(0, preact_jsx_runtime.jsx)("strong", {
								title: nowPlaying.title,
								children: nowPlaying.title
							}),
							(0, preact_jsx_runtime.jsx)("span", { children: nowPlaying.uploader ?? (runtime.mediaReady ? "当前 Bilibili 视频" : "等待播放器") }),
							runtime.playbackContext === "playlist" && (0, preact_jsx_runtime.jsx)("button", {
								class: "playlist-context-chip",
								type: "button",
								title: "退出歌单播放并继续播放完整视频",
								"aria-label": "退出歌单播放并继续播放完整视频",
								onClick: () => engine.exitPlaylistPlayback(),
								children: "播放完整视频"
							})
						]
					})]
				}),
				(0, preact_jsx_runtime.jsxs)("div", {
					class: "progress-area",
					children: [(0, preact_jsx_runtime.jsx)("input", {
						class: "range progress-range",
						type: "range",
						min: progressMinimum,
						max: Math.max(progressMaximum, progressMinimum + 1),
						step: "0.1",
						value: Math.min(Math.max(runtime.currentTime, progressMinimum), Math.max(progressMaximum, progressMinimum + 1)),
						"aria-label": "播放进度",
						disabled: !runtime.mediaReady,
						onInput: (event) => engine.seek(Number(event.currentTarget.value))
					}), (0, preact_jsx_runtime.jsxs)("div", {
						class: "time-row",
						children: [(0, preact_jsx_runtime.jsx)("span", { children: formatTime(runtime.currentTime) }), (0, preact_jsx_runtime.jsx)("span", { children: formatTime(progressMaximum) })]
					})]
				}),
				(0, preact_jsx_runtime.jsx)(PlayerControls, {
					variant: "full",
					playMode: session.playMode,
					runtime,
					audioOnlyState,
					onToggleAudioOnly: () => audioOnly.toggle(engine.currentMedia?.currentTime ?? runtime.currentTime),
					onCyclePlayMode: cyclePlayMode,
					onPrevious: () => engine.previous(),
					onTogglePlayback: () => void engine.togglePlayback(),
					onNext: () => engine.next(),
					onToggleMute: () => engine.toggleMute(),
					onSetVolume: (volume) => engine.setVolume(volume)
				}),
				primaryNotice && (noticeActionable ? (0, preact_jsx_runtime.jsx)("button", {
					class: "status-message actionable",
					type: "button",
					title: primaryNotice,
					onClick: () => void engine.togglePlayback(),
					children: primaryNotice
				}) : (0, preact_jsx_runtime.jsx)("div", {
					class: `status-message ${noticeFallback ? "fallback" : ""}`,
					role: "status",
					title: primaryNotice,
					children: primaryNotice
				})),
				renamingPlaylistId === void 0 ? (0, preact_jsx_runtime.jsxs)("div", {
					class: "playlist-toolbar",
					children: [
						(0, preact_jsx_runtime.jsx)("select", {
							value: activePlaylist.id,
							"aria-label": "当前歌单",
							onChange: (event) => store.selectPlaylist(event.currentTarget.value),
							children: data.playlists.map((playlist) => (0, preact_jsx_runtime.jsx)("option", {
								value: playlist.id,
								children: playlist.name
							}, playlist.id))
						}),
						(0, preact_jsx_runtime.jsx)("button", {
							class: "icon-button",
							type: "button",
							title: "新建歌单",
							"aria-label": "新建歌单",
							onClick: toggleCreatePlaylist,
							children: (0, preact_jsx_runtime.jsx)(Plus, {
								size: 18,
								"aria-hidden": "true"
							})
						}),
						(0, preact_jsx_runtime.jsx)("button", {
							class: "icon-button",
							type: "button",
							title: "重命名当前歌单",
							"aria-label": "重命名当前歌单",
							onClick: startPlaylistRename,
							children: (0, preact_jsx_runtime.jsx)(Pencil, {
								size: 15,
								"aria-hidden": "true"
							})
						}),
						(0, preact_jsx_runtime.jsx)("button", {
							class: "icon-button danger",
							type: "button",
							title: "删除当前歌单",
							"aria-label": "删除当前歌单",
							disabled: data.playlists.length <= 1,
							onClick: () => setPlaylistPendingDeletion(activePlaylist),
							children: (0, preact_jsx_runtime.jsx)(Trash2, {
								size: 17,
								"aria-hidden": "true"
							})
						})
					]
				}) : (0, preact_jsx_runtime.jsxs)("form", {
					class: "playlist-toolbar",
					onSubmit: savePlaylistRename,
					children: [
						(0, preact_jsx_runtime.jsx)("input", {
							ref: renameInput,
							value: playlistNameDraft,
							placeholder: "歌单名称",
							"aria-label": "重命名歌单",
							onInput: (event) => setPlaylistNameDraft(event.currentTarget.value),
							onKeyDown: (event) => {
								if (event.key === "Escape") {
									event.preventDefault();
									cancelPlaylistRename();
								}
							}
						}),
						(0, preact_jsx_runtime.jsx)("button", {
							class: "icon-button accent",
							type: "submit",
							title: "保存歌单名称",
							"aria-label": "保存歌单名称",
							disabled: !playlistNameDraft.trim(),
							children: (0, preact_jsx_runtime.jsx)(Save, {
								size: 17,
								"aria-hidden": "true"
							})
						}),
						(0, preact_jsx_runtime.jsx)("button", {
							class: "icon-button",
							type: "button",
							title: "取消重命名",
							"aria-label": "取消重命名",
							onClick: cancelPlaylistRename,
							children: (0, preact_jsx_runtime.jsx)(X, {
								size: 16,
								"aria-hidden": "true"
							})
						})
					]
				}),
				creatingPlaylist && (0, preact_jsx_runtime.jsxs)("form", {
					class: "inline-form",
					onSubmit: createPlaylist,
					children: [(0, preact_jsx_runtime.jsx)("input", {
						value: newPlaylistName,
						placeholder: "歌单名称",
						"aria-label": "歌单名称",
						autoFocus: true,
						onInput: (event) => setNewPlaylistName(event.currentTarget.value)
					}), (0, preact_jsx_runtime.jsx)("button", {
						class: "icon-button accent",
						type: "submit",
						title: "保存歌单",
						children: (0, preact_jsx_runtime.jsx)(Save, {
							size: 17,
							"aria-hidden": "true"
						})
					})]
				}),
				(0, preact_jsx_runtime.jsxs)("button", {
					class: "add-current-button",
					type: "button",
					disabled: !engine.currentMedia,
					onClick: () => setEditorTrack("new"),
					children: [(0, preact_jsx_runtime.jsx)(Plus, {
						size: 17,
						"aria-hidden": "true"
					}), "将当前视频添加到歌单"]
				}),
				editorTrack && (0, preact_jsx_runtime.jsx)(TrackEditor, {
					media: engine.currentMedia,
					track: editorTrack === "new" ? void 0 : editorTrack,
					onCancel: () => setEditorTrack(void 0),
					onSave: (track) => {
						if (editorTrack === "new") store.addTrack(track);
						else store.updateTrack(track);
						setEditorTrack(void 0);
					}
				}, editorTrack === "new" ? "new" : editorTrack.id),
				(0, preact_jsx_runtime.jsx)("div", {
					class: `track-list ${reorder.draggingTrackId ? "reordering" : ""}`,
					role: "list",
					"aria-label": "歌曲列表",
					ref: reorder.containerRef,
					children: activePlaylist.tracks.length === 0 ? (0, preact_jsx_runtime.jsxs)("div", {
						class: "empty-state",
						children: [(0, preact_jsx_runtime.jsx)(ListMusic, {
							size: 26,
							"aria-hidden": "true"
						}), (0, preact_jsx_runtime.jsx)("span", { children: "歌单还是空的" })]
					}) : activePlaylist.tracks.map((track, index) => (0, preact_jsx_runtime.jsx)(TrackRow, {
						track,
						index,
						active: track.id === nowPlaying.trackId,
						selected: selection.has(track.id),
						dropIndex: reorder.dropIndex,
						trackCount: activePlaylist.tracks.length,
						row: reorder.bindRow(track.id),
						onPlay: () => engine.playTrack(track),
						onEdit: () => setEditorTrack(track),
						onDelete: () => setTrackPendingDeletion(track),
						onToggleSelect: () => setSelection((current) => toggleTrackSelection(current, track.id))
					}, track.id))
				}),
				selectedTrackCount > 0 && (0, preact_jsx_runtime.jsxs)("div", {
					class: "batch-bar",
					role: "group",
					"aria-label": "批量操作",
					children: [(0, preact_jsx_runtime.jsxs)("span", {
						class: "batch-count",
						children: [
							"已选 ",
							selectedTrackCount,
							" 首"
						]
					}), (0, preact_jsx_runtime.jsxs)("div", {
						class: "batch-actions",
						children: [
							(0, preact_jsx_runtime.jsx)("button", {
								class: "batch-button",
								type: "button",
								disabled: allTracksSelected,
								onClick: () => setSelection(selectAllTracks(selection, activePlaylist.tracks)),
								children: "全选"
							}),
							(0, preact_jsx_runtime.jsx)("button", {
								class: "batch-button",
								type: "button",
								onClick: () => setSelection(emptyTrackSelection()),
								children: "取消"
							}),
							(0, preact_jsx_runtime.jsxs)("button", {
								class: "batch-button danger",
								type: "button",
								onClick: () => setBatchPendingDeletion({
									playlistName: activePlaylist.name,
									trackIds: selectedTrackIds
								}),
								children: [(0, preact_jsx_runtime.jsx)(Trash2, {
									size: 14,
									"aria-hidden": "true"
								}), "删除"]
							})
						]
					})]
				}),
				overlays
			]
		});
	}
	function TrackRow({ track, index, active, selected, dropIndex, trackCount, row, onPlay, onEdit, onDelete, onToggleSelect }) {
		const showTail = dropIndex === trackCount && index === trackCount - 1;
		return (0, preact_jsx_runtime.jsxs)("div", {
			...row,
			role: "listitem",
			"data-track-id": track.id,
			class: `${row.class} ${active ? "active" : ""} ${selected ? "selected" : ""}`.trim(),
			children: [
				(dropIndex === index || showTail) && (0, preact_jsx_runtime.jsx)("span", {
					class: `track-drop-indicator ${dropIndex === index ? "" : "tail"}`.trim(),
					"aria-hidden": "true"
				}),
				(0, preact_jsx_runtime.jsxs)("label", {
					class: "row-select",
					children: [(0, preact_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: selected,
						"aria-label": `选择 ${track.title}`,
						onChange: onToggleSelect
					}), (0, preact_jsx_runtime.jsx)("span", {
						class: "row-select-box",
						"aria-hidden": "true",
						children: (0, preact_jsx_runtime.jsx)(Check, { size: 12 })
					})]
				}),
				(0, preact_jsx_runtime.jsxs)("button", {
					class: "track-main",
					type: "button",
					title: `播放 ${track.title}`,
					onClick: onPlay,
					children: [(0, preact_jsx_runtime.jsxs)("span", {
						class: "track-copy",
						children: [(0, preact_jsx_runtime.jsx)("strong", { children: track.title }), (0, preact_jsx_runtime.jsxs)("span", { children: [track.uploader ?? track.bvid, ` · ${formatTime(track.startTime)}–${formatTime(track.endTime ?? track.duration)}`] })]
					}), (0, preact_jsx_runtime.jsx)("span", {
						class: "track-duration",
						children: formatTime((track.endTime ?? track.duration) - track.startTime)
					})]
				}),
				(0, preact_jsx_runtime.jsx)("button", {
					class: "row-action",
					type: "button",
					title: "编辑歌曲",
					"aria-label": `编辑 ${track.title}`,
					onClick: onEdit,
					children: (0, preact_jsx_runtime.jsx)(Pencil, {
						size: 15,
						"aria-hidden": "true"
					})
				}),
				(0, preact_jsx_runtime.jsx)("button", {
					class: "row-action danger",
					type: "button",
					title: "删除歌曲",
					"aria-label": `删除 ${track.title}`,
					onClick: onDelete,
					children: (0, preact_jsx_runtime.jsx)(Trash2, {
						size: 15,
						"aria-hidden": "true"
					})
				})
			]
		});
	}
	function TrackEditor({ media, track, onCancel, onSave }) {
		const metadata = readCurrentVideoMetadata();
		const [title, setTitle] = (0, preact_hooks.useState)(track?.title ?? metadata?.title ?? "");
		const [startTime, setStartTime] = (0, preact_hooks.useState)(String(toStartSecond(track?.startTime ?? 0)));
		const [endTime, setEndTime] = (0, preact_hooks.useState)(track?.endTime === void 0 ? "" : String(toEndSecond(track.endTime)));
		const [error, setError] = (0, preact_hooks.useState)("");
		const [chapters, setChapters] = (0, preact_hooks.useState)([]);
		const [resolvedCid, setResolvedCid] = (0, preact_hooks.useState)(track?.cid);
		const [chapterMenuOpen, setChapterMenuOpen] = (0, preact_hooks.useState)(false);
		const [activeChapterIndex, setActiveChapterIndex] = (0, preact_hooks.useState)(-1);
		const chapterCombobox = (0, preact_hooks.useRef)(null);
		const titleInput = (0, preact_hooks.useRef)(null);
		const chapterSourceBvid = track?.bvid ?? metadata?.bvid;
		const chapterSourcePage = track?.page ?? metadata?.page;
		const chapterSourceCid = track?.cid;
		(0, preact_hooks.useEffect)(() => {
			const controller = new AbortController();
			let cancelled = false;
			setChapters([]);
			setResolvedCid(chapterSourceCid);
			setChapterMenuOpen(false);
			setActiveChapterIndex(-1);
			if (chapterSourceBvid) fetchVideoChapters({
				bvid: chapterSourceBvid,
				page: chapterSourcePage,
				cid: chapterSourceCid
			}, { signal: controller.signal }).then((result) => {
				if (cancelled) return;
				setChapters(result.chapters);
				setResolvedCid(result.cid);
				setActiveChapterIndex(-1);
			});
			return () => {
				cancelled = true;
				controller.abort();
			};
		}, [
			chapterSourceBvid,
			chapterSourceCid,
			chapterSourcePage
		]);
		(0, preact_hooks.useEffect)(() => {
			if (!chapterMenuOpen) return;
			const closeOnOutsidePointer = (event) => {
				const combobox = chapterCombobox.current;
				if (combobox && !event.composedPath().includes(combobox)) {
					setChapterMenuOpen(false);
					setActiveChapterIndex(-1);
				}
			};
			document.addEventListener("pointerdown", closeOnOutsidePointer);
			return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
		}, [chapterMenuOpen]);
		(0, preact_hooks.useEffect)(() => {
			setError("");
		}, [startTime, endTime]);
		const save = (event) => {
			event.preventDefault();
			const start = Number(startTime);
			const end = endTime.trim() ? Number(endTime) : void 0;
			if (!Number.isFinite(start) || start < 0) {
				setError("开始时间无效");
				return;
			}
			if (!Number.isInteger(start)) {
				setError("开始时间必须是整数秒");
				return;
			}
			if (end !== void 0 && !Number.isFinite(end)) {
				setError("结束时间无效");
				return;
			}
			if (end !== void 0 && !Number.isInteger(end)) {
				setError("结束时间必须是整数秒");
				return;
			}
			if (end !== void 0 && end <= start) {
				setError("结束时间必须晚于开始时间");
				return;
			}
			if (track) {
				onSave({
					...track,
					...resolvedCid !== void 0 ? { cid: resolvedCid } : {},
					title: title.trim() || track.title,
					startTime: start,
					endTime: end
				});
				return;
			}
			if (!media) {
				setError("尚未找到 Bilibili 播放器");
				return;
			}
			const nextTrack = createTrackFromCurrentPage(media, title, start, end, resolvedCid);
			if (!nextTrack) {
				setError("无法读取当前视频信息");
				return;
			}
			onSave(nextTrack);
		};
		const selectChapter = (chapter) => {
			setTitle(chapter.title);
			setStartTime(String(chapter.startTime));
			setEndTime(String(chapter.endTime));
			setChapterMenuOpen(false);
			setActiveChapterIndex(-1);
			titleInput.current?.focus();
		};
		const moveActiveChapter = (direction) => {
			if (chapters.length === 0) {
				setChapterMenuOpen(true);
				setActiveChapterIndex(-1);
				return;
			}
			setChapterMenuOpen(true);
			setActiveChapterIndex((current) => {
				if (current < 0) return direction === 1 ? 0 : chapters.length - 1;
				return (current + direction + chapters.length) % chapters.length;
			});
		};
		return (0, preact_jsx_runtime.jsxs)("form", {
			class: "track-editor",
			onSubmit: save,
			children: [
				(0, preact_jsx_runtime.jsxs)("div", {
					class: "editor-heading",
					children: [(0, preact_jsx_runtime.jsx)("strong", { children: track ? "编辑歌曲" : "添加歌曲" }), (0, preact_jsx_runtime.jsx)("button", {
						class: "icon-button",
						type: "button",
						title: "关闭编辑器",
						"aria-label": "关闭编辑器",
						onClick: onCancel,
						children: (0, preact_jsx_runtime.jsx)(X, {
							size: 16,
							"aria-hidden": "true"
						})
					})]
				}),
				(0, preact_jsx_runtime.jsxs)("div", {
					class: "editor-field",
					children: [(0, preact_jsx_runtime.jsx)("label", {
						for: "bilibili-music-track-title",
						children: "标题"
					}), (0, preact_jsx_runtime.jsxs)("div", {
						class: "chapter-combobox",
						ref: chapterCombobox,
						children: [
							(0, preact_jsx_runtime.jsx)("input", {
								id: "bilibili-music-track-title",
								ref: titleInput,
								value: title,
								required: true,
								role: "combobox",
								"aria-autocomplete": "none",
								"aria-expanded": chapterMenuOpen,
								"aria-controls": "bilibili-music-chapter-options",
								"aria-activedescendant": chapterMenuOpen && activeChapterIndex >= 0 ? `bilibili-music-chapter-${activeChapterIndex}` : void 0,
								onInput: (event) => {
									setTitle(event.currentTarget.value);
									setActiveChapterIndex(-1);
								},
								onKeyDown: (event) => {
									if (event.key === "ArrowDown") {
										event.preventDefault();
										moveActiveChapter(1);
									} else if (event.key === "ArrowUp") {
										event.preventDefault();
										moveActiveChapter(-1);
									} else if (event.key === "Enter" && chapterMenuOpen && activeChapterIndex >= 0) {
										event.preventDefault();
										selectChapter(chapters[activeChapterIndex]);
									} else if (event.key === "Escape" && chapterMenuOpen) {
										event.preventDefault();
										setChapterMenuOpen(false);
										setActiveChapterIndex(-1);
									}
								}
							}),
							(0, preact_jsx_runtime.jsx)("button", {
								class: `chapter-toggle ${chapterMenuOpen ? "open" : ""}`,
								type: "button",
								title: chapterMenuOpen ? "收起视频章节" : "展开视频章节",
								"aria-label": chapterMenuOpen ? "收起视频章节" : "展开视频章节",
								"aria-expanded": chapterMenuOpen,
								"aria-controls": "bilibili-music-chapter-options",
								onClick: () => {
									setChapterMenuOpen((open) => {
										const nextOpen = !open;
										setActiveChapterIndex(nextOpen && chapters.length > 0 ? 0 : -1);
										return nextOpen;
									});
									titleInput.current?.focus();
								},
								children: (0, preact_jsx_runtime.jsx)(ChevronDown, {
									size: 17,
									"aria-hidden": "true"
								})
							}),
							chapterMenuOpen && (0, preact_jsx_runtime.jsx)("div", {
								class: "chapter-options",
								id: "bilibili-music-chapter-options",
								role: "listbox",
								"aria-label": "视频章节",
								children: chapters.map((chapter, index) => (0, preact_jsx_runtime.jsxs)("button", {
									class: `chapter-option ${index === activeChapterIndex ? "active" : ""}`,
									id: `bilibili-music-chapter-${index}`,
									type: "button",
									role: "option",
									"aria-selected": index === activeChapterIndex,
									tabIndex: -1,
									onPointerEnter: () => setActiveChapterIndex(index),
									onClick: () => selectChapter(chapter),
									children: [(0, preact_jsx_runtime.jsx)("span", { children: chapter.title }), (0, preact_jsx_runtime.jsxs)("span", { children: [
										formatTime(chapter.startTime),
										"–",
										formatTime(chapter.endTime)
									] })]
								}, `${chapter.startTime}-${chapter.endTime}-${chapter.title}`))
							})
						]
					})]
				}),
				(0, preact_jsx_runtime.jsxs)("div", {
					class: "time-fields",
					children: [(0, preact_jsx_runtime.jsxs)("label", { children: [(0, preact_jsx_runtime.jsx)("span", { children: "开始时间（秒）" }), (0, preact_jsx_runtime.jsx)("input", {
						type: "number",
						min: "0",
						step: "1",
						value: startTime,
						onInput: (event) => setStartTime(event.currentTarget.value),
						onInvalid: (event) => {
							if (event.currentTarget.validity.stepMismatch) {
								event.preventDefault();
								setError("开始时间必须是整数秒");
							}
						}
					})] }), (0, preact_jsx_runtime.jsxs)("button", {
						class: "current-time-button",
						type: "button",
						disabled: !media,
						onClick: () => setStartTime(String(toStartSecond(media?.currentTime ?? 0))),
						children: [(0, preact_jsx_runtime.jsx)(Clock3, {
							size: 15,
							"aria-hidden": "true"
						}), "当前"]
					})]
				}),
				(0, preact_jsx_runtime.jsxs)("div", {
					class: "time-fields",
					children: [(0, preact_jsx_runtime.jsxs)("label", { children: [(0, preact_jsx_runtime.jsx)("span", { children: "结束时间（秒）" }), (0, preact_jsx_runtime.jsx)("input", {
						type: "number",
						min: "0",
						step: "1",
						value: endTime,
						onInput: (event) => setEndTime(event.currentTarget.value),
						onInvalid: (event) => {
							if (event.currentTarget.validity.stepMismatch) {
								event.preventDefault();
								setError("结束时间必须是整数秒");
							}
						}
					})] }), (0, preact_jsx_runtime.jsxs)("button", {
						class: "current-time-button",
						type: "button",
						disabled: !media,
						onClick: () => setEndTime(media ? String(toEndSecond(media.currentTime)) : ""),
						children: [(0, preact_jsx_runtime.jsx)(Clock3, {
							size: 15,
							"aria-hidden": "true"
						}), "当前"]
					})]
				}),
				error && (0, preact_jsx_runtime.jsx)("div", {
					class: "editor-error",
					children: error
				}),
				(0, preact_jsx_runtime.jsxs)("button", {
					class: "save-track-button",
					type: "submit",
					children: [(0, preact_jsx_runtime.jsx)(Save, {
						size: 16,
						"aria-hidden": "true"
					}), "保存"]
				})
			]
		});
	}
	function selectAdjacentTrack(playlist, currentTrackId, mode, options) {
		const tracks = playlist?.tracks ?? [];
		if (tracks.length === 0) return;
		const currentIndex = tracks.findIndex((track) => track.id === currentTrackId);
		if (currentIndex === -1) return options.direction === 1 ? tracks[0] : tracks[tracks.length - 1];
		if (mode === "single-loop" && options.automatic) return tracks[currentIndex];
		if (mode === "shuffle" && tracks.length > 1) {
			const random = options.random ?? Math.random;
			return tracks[(currentIndex + (1 + Math.floor(random() * (tracks.length - 1)))) % tracks.length];
		}
		const nextIndex = currentIndex + options.direction;
		if (nextIndex >= 0 && nextIndex < tracks.length) return tracks[nextIndex];
		if (mode === "list-loop" || mode === "single-loop") return tracks[(nextIndex + tracks.length) % tracks.length];
	}
	function createShuffleBag(playlist, random = Math.random) {
		return {
			playlistId: playlist.id,
			pendingTrackIds: shuffleTrackIds(playlist, random),
			consumedTrackIds: []
		};
	}
	function reconcileShuffleBag(bag, playlist, random = Math.random) {
		if (!bag || bag.playlistId !== playlist.id) return;
		const playlistIds = uniqueTrackIds(playlist);
		const validIds = new Set(playlistIds);
		const consumedTrackIds = uniqueIds(bag.consumedTrackIds).filter((id) => validIds.has(id));
		const consumedIds = new Set(consumedTrackIds);
		const pendingTrackIds = uniqueIds(bag.pendingTrackIds).filter((id) => validIds.has(id) && !consumedIds.has(id));
		const knownIds = new Set([...consumedTrackIds, ...pendingTrackIds]);
		for (const id of playlistIds) {
			if (knownIds.has(id)) continue;
			const insertionIndex = randomIndex(pendingTrackIds.length + 1, random);
			pendingTrackIds.splice(insertionIndex, 0, id);
			knownIds.add(id);
		}
		if (sameIds(consumedTrackIds, bag.consumedTrackIds) && sameIds(pendingTrackIds, bag.pendingTrackIds)) return bag;
		return {
			...bag,
			consumedTrackIds,
			pendingTrackIds
		};
	}
	function consumeShuffleTrack(bag, trackId) {
		if (!bag.pendingTrackIds.includes(trackId)) return bag;
		return {
			...bag,
			pendingTrackIds: bag.pendingTrackIds.filter((id) => id !== trackId),
			consumedTrackIds: [...bag.consumedTrackIds, trackId]
		};
	}
	function takeNextShuffleTrack(playlist, bag, previousTrackId, random = Math.random) {
		if (uniqueTrackIds(playlist).length === 0) return { bag: {
			playlistId: playlist.id,
			pendingTrackIds: [],
			consumedTrackIds: []
		} };
		let nextBag = reconcileShuffleBag(bag, playlist, random);
		if (!nextBag) nextBag = createShuffleBag(playlist, random);
		if (nextBag.pendingTrackIds.length === 0) nextBag = {
			playlistId: playlist.id,
			pendingTrackIds: shuffleTrackIds(playlist, random, previousTrackId),
			consumedTrackIds: []
		};
		const trackId = nextBag.pendingTrackIds[0];
		if (!trackId) return { bag: nextBag };
		const track = playlist.tracks.find((item) => item.id === trackId);
		return {
			bag: consumeShuffleTrack(nextBag, trackId),
			track
		};
	}
	function shuffleTrackIds(playlist, random, avoidFirstId) {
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
	function uniqueTrackIds(playlist) {
		return [...new Set(playlist.tracks.map((track) => track.id))];
	}
	function uniqueIds(ids) {
		return [...new Set(ids)];
	}
	function randomIndex(length, random) {
		return Math.min(length - 1, Math.max(0, Math.floor(random() * length)));
	}
	function sameIds(left, right) {
		return left.length === right.length && left.every((id, index) => id === right[index]);
	}
	var PLAYBACK_SESSION_KEY = "bilibili-music-player:playback-session";
	var PLAY_MODES = [
		"sequence",
		"list-loop",
		"single-loop",
		"shuffle"
	];
	function createPlaybackSession(data, now = Date.now()) {
		const activePlaylistId = resolvePlaylistId(data, data.activePlaylistId);
		return {
			activePlaylistId,
			playMode: isPlayMode(data.playMode) ? data.playMode : "list-loop",
			playback: createPlaybackSnapshot(activePlaylistId, now)
		};
	}
	function migratePlaybackSession(raw, data, now = Date.now()) {
		if (!raw || typeof raw !== "object") return createPlaybackSession(data, now);
		const candidate = raw;
		const activePlaylistId = resolvePlaylistId(data, candidate.activePlaylistId);
		const playlist = data.playlists.find((item) => item.id === activePlaylistId);
		const playback = migratePlaybackSnapshot(candidate.playback, playlist, now);
		const shuffleBag = migrateShuffleBag(candidate.shuffleBag, playlist);
		return {
			activePlaylistId,
			playMode: isPlayMode(candidate.playMode) ? candidate.playMode : "list-loop",
			playback,
			...shuffleBag ? { shuffleBag } : {}
		};
	}
	var PlaybackSessionRepository = class {
		memory;
		load(data) {
			try {
				const raw = sessionStorage.getItem(PLAYBACK_SESSION_KEY);
				const session = migratePlaybackSession(raw === null ? void 0 : JSON.parse(raw), data);
				this.memory = session;
				return session;
			} catch {
				const session = this.memory ?? createPlaybackSession(data);
				this.memory = session;
				return session;
			}
		}
		save(session) {
			this.memory = session;
			try {
				sessionStorage.setItem(PLAYBACK_SESSION_KEY, JSON.stringify(session));
			} catch {}
		}
	};
	function resolvePlaylistId(data, candidate) {
		if (typeof candidate === "string" && data.playlists.some((playlist) => playlist.id === candidate)) return candidate;
		if (data.playlists.some((playlist) => playlist.id === data.activePlaylistId)) return data.activePlaylistId;
		return data.playlists[0].id;
	}
	function migratePlaybackSnapshot(raw, playlist, now) {
		const candidate = raw;
		const currentTime = candidate?.currentTime;
		const updatedAt = candidate?.updatedAt;
		const trackId = typeof candidate?.trackId === "string" && playlist.tracks.some((track) => track.id === candidate.trackId) ? candidate.trackId : void 0;
		if (!trackId) return createPlaybackSnapshot(playlist.id, now);
		return {
			playlistId: playlist.id,
			trackId,
			currentTime: typeof currentTime === "number" && Number.isFinite(currentTime) ? Math.max(0, currentTime) : 0,
			resumeRequested: candidate?.resumeRequested === true,
			updatedAt: typeof updatedAt === "number" ? updatedAt : now
		};
	}
	function migrateShuffleBag(raw, playlist) {
		if (!raw || typeof raw !== "object") return;
		const candidate = raw;
		if (candidate.playlistId !== playlist.id || !Array.isArray(candidate.pendingTrackIds) || !Array.isArray(candidate.consumedTrackIds) || !candidate.pendingTrackIds.every((id) => typeof id === "string") || !candidate.consumedTrackIds.every((id) => typeof id === "string")) return;
		return reconcileShuffleBag(candidate, playlist);
	}
	function createPlaybackSnapshot(playlistId, now) {
		return {
			playlistId,
			currentTime: 0,
			resumeRequested: false,
			updatedAt: now
		};
	}
	function isPlayMode(value) {
		return typeof value === "string" && PLAY_MODES.includes(value);
	}
	var AppRepository = class {
		load() {
			return migrateAppData(_GM_getValue(STORAGE_KEY$1));
		}
		save(data) {
			_GM_setValue(STORAGE_KEY$1, data);
		}
		subscribe(listener) {
			const listenerId = _GM_addValueChangeListener(STORAGE_KEY$1, (_key, _oldValue, newValue, remote) => {
				if (remote) listener(migrateAppData(newValue));
			});
			return () => _GM_removeValueChangeListener(listenerId);
		}
	};
	var AppStore = class {
		data = (0, _preact_signals.signal)(createDefaultData());
		session = (0, _preact_signals.signal)(createPlaybackSession(this.data.peek()));
		repository = new AppRepository();
		sessionRepository = new PlaybackSessionRepository();
		unsubscribe;
		start() {
			const data = this.repository.load();
			this.data.value = data;
			this.session.value = this.sessionRepository.load(data);
			this.unsubscribe = this.repository.subscribe((data) => {
				this.data.value = data;
				this.reconcileSession(data);
			});
		}
		stop() {
			this.unsubscribe?.();
			this.unsubscribe = void 0;
		}
		get activePlaylist() {
			const data = this.data.peek();
			const { activePlaylistId } = this.session.peek();
			return data.playlists.find((playlist) => playlist.id === activePlaylistId) ?? data.playlists[0];
		}
		findTrack(trackId) {
			if (!trackId) return;
			return this.data.peek().playlists.flatMap((playlist) => playlist.tracks).find((track) => track.id === trackId);
		}
		createPlaylist(name) {
			const normalizedName = name.trim();
			if (!normalizedName) return;
			const now = Date.now();
			const playlist = {
				id: createId("playlist"),
				name: normalizedName,
				tracks: [],
				createdAt: now,
				updatedAt: now
			};
			this.commitLibrary((data) => this.applyActivePlaylist({
				...data,
				playlists: [...data.playlists, playlist]
			}, playlist.id));
			this.resetSessionPlaylist(playlist.id);
		}
		renamePlaylist(playlistId, name) {
			const normalizedName = name.trim();
			if (!normalizedName) return;
			const playlist = this.data.peek().playlists.find((item) => item.id === playlistId);
			if (!playlist || playlist.name === normalizedName) return;
			this.commitLibrary((data) => ({
				...data,
				playlists: data.playlists.map((item) => item.id === playlistId ? {
					...item,
					name: normalizedName,
					updatedAt: Date.now()
				} : item)
			}));
		}
		importPlaylist(playlist) {
			const exists = this.data.peek().playlists.some((item) => item.id === playlist.id);
			this.commitLibrary((data) => this.applyActivePlaylist({
				...data,
				playlists: exists ? data.playlists.map((item) => item.id === playlist.id ? playlist : item) : [...data.playlists, playlist]
			}, playlist.id));
			this.resetSessionPlaylist(playlist.id);
		}
		replaceLibrary(playlists) {
			if (playlists.length === 0) return;
			const current = this.data.peek();
			const now = Date.now();
			const activePlaylistId = playlists[0].id;
			const next = {
				...current,
				playlists,
				activePlaylistId,
				playback: {
					playlistId: activePlaylistId,
					currentTime: 0,
					resumeRequested: false,
					updatedAt: now
				}
			};
			this.data.value = next;
			this.repository.save(next);
			this.commitSession((session) => ({
				...session,
				activePlaylistId,
				shuffleBag: void 0,
				playback: {
					playlistId: activePlaylistId,
					currentTime: 0,
					resumeRequested: false,
					updatedAt: now
				}
			}));
		}
		removePlaylist(playlistId) {
			if (this.data.peek().playlists.length <= 1) return;
			this.commitLibrary((data) => {
				const playlists = data.playlists.filter((playlist) => playlist.id !== playlistId);
				const activePlaylistId = playlists.some((playlist) => playlist.id === data.activePlaylistId) ? data.activePlaylistId : playlists[0].id;
				return {
					...data,
					playlists,
					activePlaylistId
				};
			});
		}
		selectPlaylist(playlistId) {
			const data = this.data.peek();
			if (!data.playlists.some((item) => item.id === playlistId)) return;
			if (data.activePlaylistId !== playlistId) this.commitLibrary((current) => this.applyActivePlaylist(current, playlistId));
			this.resetSessionPlaylist(playlistId);
		}
		addTrack(track) {
			const { activePlaylistId } = this.session.peek();
			this.commitLibrary((data) => ({
				...data,
				playlists: data.playlists.map((playlist) => playlist.id === activePlaylistId ? {
					...playlist,
					tracks: [...playlist.tracks, track],
					updatedAt: Date.now()
				} : playlist)
			}));
		}
		updateTrack(track) {
			const { activePlaylistId } = this.session.peek();
			this.commitLibrary((data) => ({
				...data,
				playlists: data.playlists.map((playlist) => playlist.id === activePlaylistId ? {
					...playlist,
					tracks: playlist.tracks.map((item) => item.id === track.id ? track : item),
					updatedAt: Date.now()
				} : playlist)
			}));
		}
		removeTrack(trackId) {
			this.removeTracks([trackId]);
		}
		removeTracks(trackIds) {
			const removing = new Set(trackIds);
			if (removing.size === 0) return;
			const { activePlaylistId } = this.session.peek();
			const playlist = this.data.peek().playlists.find((item) => item.id === activePlaylistId);
			if (!playlist) return;
			const tracks = playlist.tracks.filter((track) => !removing.has(track.id));
			if (tracks.length === playlist.tracks.length) return;
			this.commitLibrary((data) => ({
				...data,
				playlists: data.playlists.map((item) => item.id === activePlaylistId ? {
					...item,
					tracks,
					updatedAt: Date.now()
				} : item)
			}));
		}
		moveTrack(trackId, toIndex) {
			const { activePlaylistId } = this.session.peek();
			const playlist = this.data.peek().playlists.find((item) => item.id === activePlaylistId);
			if (!playlist) return;
			const moved = moveTrackToIndex(playlist.tracks, trackId, toIndex);
			if (!moved) return;
			this.commitLibrary((data) => ({
				...data,
				playlists: data.playlists.map((item) => item.id === activePlaylistId ? {
					...item,
					tracks: moved.tracks,
					updatedAt: Date.now()
				} : item)
			}));
		}
		setPlayMode(playMode) {
			const playlist = this.activePlaylist;
			this.commitSession((session) => {
				if (playMode !== "shuffle") return {
					...session,
					playMode
				};
				let shuffleBag = reconcileShuffleBag(session.shuffleBag, playlist) ?? createShuffleBag(playlist);
				if (session.playback.playlistId === playlist.id && session.playback.trackId) shuffleBag = consumeShuffleTrack(shuffleBag, session.playback.trackId);
				return {
					...session,
					playMode,
					shuffleBag
				};
			});
		}
		takeNextShuffleTrack() {
			const session = this.session.peek();
			const playlist = this.data.peek().playlists.find((item) => item.id === session.activePlaylistId);
			if (!playlist) return;
			let shuffleBag = reconcileShuffleBag(session.shuffleBag, playlist);
			if (!shuffleBag) shuffleBag = createShuffleBag(playlist);
			if (session.playback.playlistId === playlist.id && session.playback.trackId) shuffleBag = consumeShuffleTrack(shuffleBag, session.playback.trackId);
			const selection = takeNextShuffleTrack(playlist, shuffleBag, session.playback.trackId);
			this.commitSession((current) => ({
				...current,
				shuffleBag: selection.bag
			}));
			return selection.track;
		}
		consumeShuffleTrack(trackId) {
			const session = this.session.peek();
			if (session.playMode !== "shuffle") return;
			const playlist = this.data.peek().playlists.find((item) => item.id === session.activePlaylistId);
			if (!playlist?.tracks.some((track) => track.id === trackId)) return;
			const nextShuffleBag = consumeShuffleTrack(reconcileShuffleBag(session.shuffleBag, playlist) ?? createShuffleBag(playlist), trackId);
			if (nextShuffleBag !== session.shuffleBag) this.commitSession((current) => ({
				...current,
				shuffleBag: nextShuffleBag
			}));
		}
		requestTrack(track, currentTime = track.startTime) {
			const { activePlaylistId } = this.session.peek();
			this.commitSession((session) => ({
				...session,
				playback: {
					playlistId: activePlaylistId,
					trackId: track.id,
					currentTime,
					resumeRequested: true,
					updatedAt: Date.now()
				}
			}));
		}
		consumeResumeRequest() {
			this.commitSession((session) => ({
				...session,
				playback: {
					...session.playback,
					resumeRequested: false,
					updatedAt: Date.now()
				}
			}));
		}
		savePosition(currentTime) {
			if (!this.session.peek().playback.trackId) return;
			this.commitSession((session) => ({
				...session,
				playback: {
					...session.playback,
					currentTime,
					updatedAt: Date.now()
				}
			}));
		}
		applyActivePlaylist(data, playlistId) {
			if (data.activePlaylistId === playlistId) return data;
			return {
				...data,
				activePlaylistId: playlistId
			};
		}
		resetSessionPlaylist(playlistId) {
			this.commitSession((session) => ({
				...session,
				activePlaylistId: playlistId,
				shuffleBag: void 0,
				playback: {
					playlistId,
					currentTime: 0,
					resumeRequested: false,
					updatedAt: Date.now()
				}
			}));
		}
		commitLibrary(updater) {
			const next = updater(this.data.peek());
			this.data.value = next;
			this.reconcileSession(next);
			this.repository.save(next);
		}
		commitSession(updater) {
			const next = updater(this.session.peek());
			this.session.value = next;
			this.sessionRepository.save(next);
		}
		reconcileSession(data) {
			const session = this.session.peek();
			const activePlaylist = data.playlists.find((playlist) => playlist.id === session.activePlaylistId) ?? data.playlists[0];
			const trackStillExists = session.playback.trackId ? activePlaylist.tracks.some((track) => track.id === session.playback.trackId) : true;
			const activePlaylistChanged = activePlaylist.id !== session.activePlaylistId;
			const playbackNeedsReset = activePlaylistChanged || !trackStillExists;
			const shuffleBag = activePlaylistChanged ? void 0 : reconcileShuffleBag(session.shuffleBag, activePlaylist);
			const shuffleBagChanged = shuffleBag !== session.shuffleBag;
			if (!playbackNeedsReset && session.playback.playlistId === activePlaylist.id && !shuffleBagChanged) return;
			const now = Date.now();
			this.commitSession((current) => ({
				...current,
				activePlaylistId: activePlaylist.id,
				shuffleBag,
				playback: playbackNeedsReset ? {
					playlistId: activePlaylist.id,
					currentTime: 0,
					resumeRequested: false,
					updatedAt: now
				} : {
					...current.playback,
					playlistId: activePlaylist.id
				}
			}));
		}
	};
	var appStore = new AppStore();
	var PLAYURL_PATH = /^\/x\/player\/(?:wbi\/)?playurl\/?$/;
	function isPlayurlUrl(url) {
		if (typeof url !== "string" || !url) return false;
		try {
			return PLAYURL_PATH.test(new URL(url, "https://www.bilibili.com").pathname);
		} catch {
			return false;
		}
	}
	function rewritePlayurlText(url, text) {
		if (!isPlayurlUrl(url)) return {
			value: text,
			changed: false,
			supported: false,
			reason: "not-playurl"
		};
		try {
			const result = rewritePlayurlPayload(JSON.parse(text));
			return {
				...result,
				value: result.changed ? JSON.stringify(result.value) : text
			};
		} catch {
			return {
				value: text,
				changed: false,
				supported: false,
				reason: "invalid-json"
			};
		}
	}
	function rewritePlayurlPayload(payload) {
		if (!isRecord(payload)) return unchanged(payload, "invalid-payload");
		const dashPaths = [
			["data", "dash"],
			["result", "dash"],
			[
				"data",
				"video_info",
				"dash"
			]
		];
		if (dashPaths.map((path) => getPath(payload, path)).filter(isRecord).length === 0) return unchanged(payload, containsDurl(payload) ? "durl-only" : "missing-dash");
		let hasAudio = false;
		let alreadyAudioOnly = false;
		const clone = cloneValue(payload);
		let changed = false;
		for (const path of dashPaths) {
			const sourceDash = getPath(payload, path);
			const targetDash = getPath(clone, path);
			if (!isRecord(sourceDash) || !isRecord(targetDash)) continue;
			if (!Array.isArray(sourceDash.audio) || sourceDash.audio.length === 0) continue;
			hasAudio = true;
			if (!Array.isArray(sourceDash.video)) continue;
			if (sourceDash.video.length === 0) {
				alreadyAudioOnly = true;
				continue;
			}
			targetDash.video = [];
			changed = true;
		}
		if (changed) return {
			value: clone,
			changed: true,
			supported: true,
			reason: "rewritten"
		};
		if (alreadyAudioOnly) return {
			value: payload,
			changed: false,
			supported: true,
			reason: "already-audio-only"
		};
		return unchanged(payload, hasAudio ? "missing-dash" : "missing-audio");
	}
	function unchanged(value, reason) {
		return {
			value,
			changed: false,
			supported: false,
			reason
		};
	}
	function containsDurl(payload) {
		return [
			["data", "durl"],
			["result", "durl"],
			[
				"data",
				"video_info",
				"durl"
			]
		].some((path) => Array.isArray(getPath(payload, path)));
	}
	function getPath(value, path) {
		let current = value;
		for (const key of path) {
			if (!isRecord(current)) return;
			current = current[key];
		}
		return current;
	}
	function isRecord(value) {
		return Boolean(value) && typeof value === "object" && !Array.isArray(value);
	}
	function cloneValue(value, seen = new WeakMap()) {
		if (!value || typeof value !== "object") return value;
		const cached = seen.get(value);
		if (cached) return cached;
		if (Array.isArray(value)) {
			const clone = [];
			seen.set(value, clone);
			for (const item of value) clone.push(cloneValue(item, seen));
			return clone;
		}
		const clone = {};
		seen.set(value, clone);
		for (const [key, item] of Object.entries(value)) clone[key] = cloneValue(item, seen);
		return clone;
	}
	var INSTALL_KEY = Symbol.for("bilibili-music-player:audio-only-interceptors");
	function installAudioOnlyInterceptors(pageWindow, onOutcome) {
		const installTarget = pageWindow;
		if (installTarget[INSTALL_KEY]) return;
		Object.defineProperty(installTarget, INSTALL_KEY, {
			configurable: false,
			value: true
		});
		installPlayinfoInterceptor(pageWindow, onOutcome);
		installFetchInterceptor(pageWindow, onOutcome);
		installXhrInterceptor(pageWindow, onOutcome);
	}
	function installPlayinfoInterceptor(pageWindow, onOutcome) {
		try {
			const descriptor = Object.getOwnPropertyDescriptor(pageWindow, "__playinfo__");
			if (descriptor && !descriptor.configurable) {
				onOutcome({
					supported: false,
					reason: "playinfo-nonconfigurable"
				});
				return;
			}
			let playinfo = descriptor?.get ? descriptor.get.call(pageWindow) : descriptor?.value;
			if (playinfo !== void 0) {
				const result = rewritePlayurlPayload(playinfo);
				playinfo = result.value;
				reportRewriteResult(result, onOutcome);
			}
			Object.defineProperty(pageWindow, "__playinfo__", {
				configurable: true,
				enumerable: descriptor?.enumerable ?? true,
				get: () => playinfo,
				set: (value) => {
					try {
						const result = rewritePlayurlPayload(value);
						playinfo = result.value;
						reportRewriteResult(result, onOutcome);
					} catch {
						playinfo = value;
						onOutcome({
							supported: false,
							reason: "playinfo-rewrite-failed"
						});
					}
				}
			});
		} catch {
			onOutcome({
				supported: false,
				reason: "playinfo-rewrite-failed"
			});
		}
	}
	function installFetchInterceptor(pageWindow, onOutcome) {
		const rawFetch = pageWindow.fetch;
		if (typeof rawFetch !== "function") return;
		pageWindow.fetch = async function(input, init) {
			const url = requestUrl(pageWindow, input);
			const response = await Reflect.apply(rawFetch, this, [input, init]);
			if (!isPlayurlUrl(url)) return response;
			try {
				const result = rewritePlayurlText(url, await response.clone().text());
				reportRewriteResult(result, onOutcome);
				if (!result.changed) return response;
				return createRewrittenResponse(pageWindow, response, result.value);
			} catch {
				onOutcome({
					supported: false,
					reason: "fetch-rewrite-failed"
				});
				return response;
			}
		};
	}
	function installXhrInterceptor(pageWindow, onOutcome) {
		const XHR = pageWindow.XMLHttpRequest;
		if (!XHR) return;
		const prototype = XHR.prototype;
		const responseDescriptor = Object.getOwnPropertyDescriptor(prototype, "response");
		const responseTextDescriptor = Object.getOwnPropertyDescriptor(prototype, "responseText");
		if (!responseDescriptor?.configurable || !responseDescriptor.get || !responseTextDescriptor?.configurable || !responseTextDescriptor.get) {
			onOutcome({
				supported: false,
				reason: "xhr-rewrite-failed"
			});
			return;
		}
		const states = new WeakMap();
		const rawOpen = prototype.open;
		const rawResponseGet = responseDescriptor.get;
		const rawResponseTextGet = responseTextDescriptor.get;
		try {
			Object.defineProperty(prototype, "response", {
				...responseDescriptor,
				get() {
					const original = rawResponseGet.call(this);
					return rewriteXhrValue(pageWindow, this, original, states, onOutcome, "response");
				}
			});
			Object.defineProperty(prototype, "responseText", {
				...responseTextDescriptor,
				get() {
					const original = rawResponseTextGet.call(this);
					return rewriteXhrValue(pageWindow, this, original, states, onOutcome, "text");
				}
			});
			prototype.open = function(method, url, ...rest) {
				states.set(this, {
					url: String(url),
					processed: false
				});
				return Reflect.apply(rawOpen, this, [
					method,
					url,
					...rest
				]);
			};
		} catch {
			onOutcome({
				supported: false,
				reason: "xhr-rewrite-failed"
			});
		}
	}
	function rewriteXhrValue(pageWindow, xhr, original, states, onOutcome, requestedValue) {
		const state = states.get(xhr);
		if (!state || xhr.readyState !== pageWindow.XMLHttpRequest.DONE || !isPlayurlUrl(state.url)) return original;
		if (!state.processed) {
			state.processed = true;
			try {
				switch (xhr.responseType) {
					case "":
					case "text": {
						const text = String(original ?? "");
						const result = rewritePlayurlText(state.url, text);
						reportRewriteResult(result, onOutcome);
						state.text = result.value;
						state.response = result.value;
						break;
					}
					case "json": {
						const result = rewritePlayurlPayload(original);
						reportRewriteResult(result, onOutcome);
						state.response = result.value;
						break;
					}
					case "arraybuffer": {
						if (!(original instanceof pageWindow.ArrayBuffer)) {
							state.response = original;
							onOutcome({
								supported: false,
								reason: "xhr-rewrite-failed"
							});
							break;
						}
						const text = new pageWindow.TextDecoder("utf-8").decode(original);
						const result = rewritePlayurlText(state.url, text);
						reportRewriteResult(result, onOutcome);
						state.response = result.changed ? new pageWindow.TextEncoder().encode(result.value).buffer : original;
						break;
					}
					default:
						state.response = original;
						onOutcome({
							supported: false,
							reason: "unsupported-response-type"
						});
				}
			} catch {
				state.response = original;
				onOutcome({
					supported: false,
					reason: "xhr-rewrite-failed"
				});
			}
		}
		return requestedValue === "text" ? state.text : state.response;
	}
	function requestUrl(pageWindow, input) {
		if (typeof input === "string") return input;
		if (input instanceof pageWindow.URL) return input.href;
		return input.url;
	}
	function createRewrittenResponse(pageWindow, original, text) {
		const headers = new pageWindow.Headers(original.headers);
		headers.delete("content-encoding");
		headers.delete("content-length");
		const rewritten = new pageWindow.Response(text, {
			status: original.status,
			statusText: original.statusText,
			headers
		});
		for (const property of [
			"url",
			"redirected",
			"type"
		]) try {
			Object.defineProperty(rewritten, property, {
				configurable: true,
				value: original[property]
			});
		} catch {}
		return rewritten;
	}
	function reportRewriteResult(result, onOutcome) {
		onOutcome({
			supported: result.supported,
			reason: result.reason
		});
	}
	var STORAGE_KEY = "bilibili-music-player:audio-only";
	var STYLE_ID = "bilibili-music-player-audio-only-style";
	var ROOT_ATTRIBUTE = "data-bmp-audio-only";
	var PAGE_STYLE = `
html[${ROOT_ATTRIBUTE}="active"] .bpx-player-video-wrap video,
html[${ROOT_ATTRIBUTE}="active"] #bilibili-player video,
html[${ROOT_ATTRIBUTE}="active"] .bilibili-player-video video,
html[${ROOT_ATTRIBUTE}="active"] video.bpx-player-video {
  visibility: hidden !important;
}
`;
	var AudioOnlyController = class {
		state = (0, _preact_signals.signal)(createInitialState());
		started = false;
		diagnosticLogged = false;
		start() {
			if (this.started) return;
			this.started = true;
			if (!this.state.peek().requested) return;
			installAudioOnlyInterceptors(_unsafeWindow, (outcome) => this.handleOutcome(outcome));
		}
		toggle(currentTime = 0) {
			this.setEnabled(!this.state.peek().requested, currentTime);
		}
		setEnabled(enabled, currentTime = 0) {
			_GM_setValue(STORAGE_KEY, enabled);
			this.state.value = {
				requested: enabled,
				status: enabled ? "detecting" : "off"
			};
			this.applyPagePresentation(false);
			const url = new URL(location.href);
			const resumeTime = Number.isFinite(currentTime) ? Math.max(0, Math.floor(currentTime)) : 0;
			if (resumeTime > 0) url.searchParams.set("t", String(resumeTime));
			else url.searchParams.delete("t");
			location.replace(url.href);
		}
		handleOutcome(outcome) {
			if (outcome.reason === "not-playurl") return;
			const active = outcome.supported;
			this.state.value = {
				requested: true,
				status: active ? "active" : "fallback",
				reason: outcome.reason
			};
			this.applyPagePresentation(active);
			if (!this.diagnosticLogged) {
				this.diagnosticLogged = true;
				console.info("[Bilibili Music Player] audio-only", {
					status: active ? "active" : "fallback",
					reason: outcome.reason
				});
			}
		}
		applyPagePresentation(active) {
			const root = document.documentElement;
			if (!root) {
				document.addEventListener("readystatechange", () => this.applyPagePresentation(this.state.peek().status === "active"), { once: true });
				return;
			}
			if (active) {
				ensurePageStyle(root);
				root.setAttribute(ROOT_ATTRIBUTE, "active");
			} else root.removeAttribute(ROOT_ATTRIBUTE);
		}
	};
	function createInitialState() {
		const stored = _GM_getValue(STORAGE_KEY, false);
		const requested = stored === true || stored === 1 || stored === "1";
		return {
			requested,
			status: requested ? "detecting" : "off"
		};
	}
	function ensurePageStyle(root) {
		if (document.getElementById(STYLE_ID)) return;
		const style = document.createElement("style");
		style.id = STYLE_ID;
		style.textContent = PAGE_STYLE;
		(document.head ?? root).append(style);
	}
	var audioOnlyController = new AudioOnlyController();
	var MediaLocator = class {
		listener;
		current = null;
		currentUrl = location.href;
		mutationObserver;
		scanTimer;
		routeTimer;
		scanQueued = false;
		constructor(listener) {
			this.listener = listener;
		}
		start() {
			this.scan();
			this.mutationObserver = new MutationObserver(() => this.queueScan());
			this.mutationObserver.observe(document.documentElement, {
				childList: true,
				subtree: true
			});
			this.scanTimer = window.setInterval(() => this.scan(), 1e3);
			this.routeTimer = window.setInterval(() => {
				if (location.href === this.currentUrl) return;
				this.currentUrl = location.href;
				this.listener(this.current, "route");
				this.queueScan();
			}, 300);
		}
		stop() {
			this.mutationObserver?.disconnect();
			window.clearInterval(this.scanTimer);
			window.clearInterval(this.routeTimer);
		}
		queueScan() {
			if (this.scanQueued) return;
			this.scanQueued = true;
			window.setTimeout(() => {
				this.scanQueued = false;
				this.scan();
			}, 100);
		}
		scan() {
			const candidate = findActiveMedia();
			if (candidate === this.current) return;
			this.current = candidate;
			this.listener(candidate, "media");
		}
	};
	function findActiveMedia() {
		return [...document.querySelectorAll("video, audio")].filter((media) => media.isConnected && !media.closest("#bilibili-music-player-host") && media.getAttribute("aria-hidden") !== "true").sort((left, right) => mediaScore(right) - mediaScore(left))[0] ?? null;
	}
	function mediaScore(media) {
		const area = media.clientWidth * media.clientHeight;
		const ready = media.readyState > 0 ? 1e6 : 0;
		const hasDuration = Number.isFinite(media.duration) ? 1e5 : 0;
		return (media.paused ? 0 : 1e7) + ready + hasDuration + area;
	}
	function resolveNowPlaying({ track, metadata, pageCover }) {
		return {
			trackId: track?.id,
			title: track?.title ?? metadata?.title ?? "Bilibili 音乐播放器",
			uploader: metadata?.uploader ?? track?.uploader,
			cover: pageCover ?? metadata?.cover ?? track?.cover,
			startTime: track?.startTime ?? 0,
			endTime: track?.endTime,
			storedDuration: track?.duration ?? 0
		};
	}
	function nowPlayingEquals(left, right) {
		return left.trackId === right.trackId && left.title === right.title && left.uploader === right.uploader && left.cover === right.cover && left.startTime === right.startTime && left.endTime === right.endTime && left.storedDuration === right.storedDuration;
	}
	var INITIAL_RUNTIME_STATE = {
		mediaReady: false,
		playing: false,
		currentTime: 0,
		duration: 0,
		volume: 1,
		muted: false,
		playbackContext: "page",
		nowPlaying: {
			title: "未连接到 Bilibili 播放器",
			startTime: 0,
			storedDuration: 0
		},
		requiresInteraction: false
	};
	var PlayerEngine = class {
		store;
		state = (0, _preact_signals.signal)(INITIAL_RUNTIME_STATE);
		media = null;
		mediaEvents;
		positionSavedAt = 0;
		segmentAdvancing = false;
		previousSession;
		stopStoreObservation;
		metadataTimer;
		coverRequestedFor;
		coverAbort;
		covers = new VideoCoverCache();
		locator;
		constructor(store) {
			this.store = store;
			this.locator = new MediaLocator((media, reason) => this.handleMediaChange(media, reason));
		}
		start() {
			this.store.start();
			this.syncPlaylistContext();
			this.previousSession = this.store.session.peek();
			this.stopStoreObservation = (0, _preact_signals.effect)(() => {
				const data = this.store.data.value;
				const session = this.store.session.value;
				const previousSession = this.previousSession;
				this.previousSession = session;
				if (!previousSession || !this.isPlaylistContext()) return;
				const activePlaylistChanged = previousSession.activePlaylistId !== session.activePlaylistId;
				const previousTrackId = previousSession.playback.trackId;
				const currentTrackRemoved = Boolean(previousTrackId && !data.playlists.some((playlist) => playlist.tracks.some((track) => track.id === previousTrackId)));
				if (activePlaylistChanged || currentTrackRemoved) this.exitPlaylistPlayback();
			});
			this.locator.start();
			this.reconcilePage();
			this.metadataTimer = window.setInterval(() => this.reconcilePage(), 1e3);
			this.installMediaSessionHandlers();
			window.addEventListener("pagehide", this.savePosition);
			window.addEventListener("pageshow", this.handlePageShow);
		}
		stop() {
			this.savePosition();
			if (this.metadataTimer !== void 0) {
				window.clearInterval(this.metadataTimer);
				this.metadataTimer = void 0;
			}
			window.removeEventListener("pageshow", this.handlePageShow);
			this.coverAbort?.abort();
			this.coverAbort = void 0;
			this.coverRequestedFor = void 0;
			this.stopStoreObservation?.();
			this.stopStoreObservation = void 0;
			this.previousSession = void 0;
			this.mediaEvents?.abort();
			this.locator.stop();
			this.store.stop();
			window.removeEventListener("pagehide", this.savePosition);
		}
		get currentMedia() {
			return this.media;
		}
		async togglePlayback() {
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
			if (this.isPlaylistContext() && session.playback.resumeRequested && track && !this.isCurrentPage(track)) {
				this.playTrack(track);
				return;
			}
			await this.tryPlay();
		}
		seek(time) {
			if (!this.media || !Number.isFinite(this.media.duration)) return;
			this.media.currentTime = clamp(time, 0, this.media.duration);
			this.syncRuntime();
		}
		setVolume(volume) {
			const normalized = clamp(volume, 0, 1);
			if (!this.media) {
				this.state.value = {
					...this.state.peek(),
					volume: normalized
				};
				return;
			}
			this.media.volume = normalized;
			this.syncRuntime();
		}
		toggleMute() {
			if (this.media) {
				this.media.muted = !this.media.muted;
				return;
			}
			this.state.value = {
				...this.state.peek(),
				muted: !this.state.peek().muted
			};
		}
		setPlayMode(mode) {
			this.store.setPlayMode(mode);
		}
		exitPlaylistPlayback() {
			if (this.store.session.peek().playback.resumeRequested) this.store.consumeResumeRequest();
			this.exitPlaylistContext();
		}
		playTrack(track) {
			this.store.consumeShuffleTrack(track.id);
			this.store.requestTrack(track);
			this.setPlaybackContext("playlist");
			if (!this.isCurrentPage(track)) {
				location.assign(buildTrackUrl(track));
				return;
			}
			this.setPlaylistRouteMarker(true);
			this.refreshNowPlaying();
			this.resumeRequestedTrack();
		}
		next(automatic = false) {
			const data = this.store.data.peek();
			const session = this.store.session.peek();
			const playlist = data.playlists.find((item) => item.id === session.playback.playlistId);
			const track = session.playMode === "shuffle" ? this.store.takeNextShuffleTrack() : selectAdjacentTrack(playlist, session.playback.trackId, session.playMode, {
				direction: 1,
				automatic
			});
			if (!track) {
				if (automatic) {
					this.media?.pause();
					this.exitPlaylistContext();
				}
				return;
			}
			this.playTrack(track);
		}
		previous() {
			const data = this.store.data.peek();
			const session = this.store.session.peek();
			const track = selectAdjacentTrack(data.playlists.find((item) => item.id === session.playback.playlistId), session.playback.trackId, session.playMode, { direction: -1 });
			if (track) this.playTrack(track);
		}
		handleMediaChange(media, reason) {
			if (!isPlaybackPage()) {
				if (this.media) this.bindMedia(null);
				if (reason === "route") this.reconcilePage();
				return;
			}
			if (media !== this.media) this.bindMedia(media);
			if (reason === "route") this.reconcilePage();
			if (media && this.isPlaylistContext() && this.store.session.peek().playback.resumeRequested) this.resumeRequestedTrack();
		}
		bindMedia(media) {
			this.mediaEvents?.abort();
			this.mediaEvents = void 0;
			this.media = media;
			if (!media) {
				const playbackContext = this.state.peek().playbackContext;
				this.state.value = {
					...INITIAL_RUNTIME_STATE,
					playbackContext
				};
				return;
			}
			const controller = new AbortController();
			const options = { signal: controller.signal };
			this.mediaEvents = controller;
			media.addEventListener("play", this.handlePlay, options);
			media.addEventListener("pause", this.syncRuntime, options);
			media.addEventListener("timeupdate", this.handleTimeUpdate, options);
			media.addEventListener("durationchange", this.handleDurationChange, options);
			media.addEventListener("loadedmetadata", this.handleLoadedMetadata, options);
			media.addEventListener("volumechange", this.syncRuntime, options);
			media.addEventListener("ended", this.handleEnded, options);
			this.refreshNowPlaying();
			this.syncRuntime();
		}
		handlePlay = () => {
			this.refreshNowPlaying();
			this.state.value = {
				...this.state.peek(),
				playing: true,
				requiresInteraction: false,
				message: void 0
			};
			this.updateMediaSession();
		};
		handleTimeUpdate = () => {
			this.syncRuntime();
			const track = this.getActiveTrack();
			if (track?.endTime !== void 0 && this.media && this.media.currentTime >= track.endTime - .15 && !this.segmentAdvancing) {
				this.segmentAdvancing = true;
				this.next(true);
				window.setTimeout(() => {
					this.segmentAdvancing = false;
				}, 500);
				return;
			}
			if (this.media && Date.now() - this.positionSavedAt >= 1e4 && track) {
				this.positionSavedAt = Date.now();
				this.store.savePosition(this.media.currentTime);
			}
		};
		handleLoadedMetadata = () => {
			this.syncRuntime();
			this.refreshNowPlaying();
			if (this.isPlaylistContext() && this.store.session.peek().playback.resumeRequested) this.resumeRequestedTrack();
		};
		handleDurationChange = () => {
			this.syncRuntime();
			this.refreshNowPlaying();
		};
		handlePageShow = (event) => {
			if (event.persisted) this.reconcilePage();
		};
		handleEnded = () => {
			if (this.getActiveTrack()) this.next(true);
		};
		syncRuntime = () => {
			if (!this.media) return;
			this.state.value = {
				...this.state.peek(),
				mediaReady: this.media.readyState > 0,
				playing: !this.media.paused,
				currentTime: this.media.currentTime || 0,
				duration: Number.isFinite(this.media.duration) ? this.media.duration : 0,
				volume: this.media.volume,
				muted: this.media.muted
			};
			this.updateMediaPosition();
		};
		async resumeRequestedTrack() {
			const media = this.media;
			const session = this.store.session.peek();
			const track = this.store.findTrack(session.playback.trackId);
			if (!this.isPlaylistContext() || !media || !track || !this.isCurrentPage(track)) return;
			if (media.readyState === 0) return;
			const resumeTime = session.playback.currentTime >= track.startTime && (track.endTime === void 0 || session.playback.currentTime < track.endTime) ? session.playback.currentTime : track.startTime;
			media.currentTime = clamp(resumeTime, 0, Number.isFinite(media.duration) ? media.duration : resumeTime);
			this.refreshNowPlaying();
			this.store.consumeResumeRequest();
			await this.tryPlay();
		}
		async tryPlay() {
			if (!this.media) return;
			try {
				await this.media.play();
				this.state.value = {
					...this.state.peek(),
					requiresInteraction: false,
					message: void 0
				};
			} catch {
				this.state.value = {
					...this.state.peek(),
					requiresInteraction: true,
					message: "浏览器阻止了自动播放，请点击播放按钮继续"
				};
			}
		}
		reconcilePage() {
			this.syncPlaylistContext();
			this.refreshNowPlaying();
		}
		syncPlaylistContext() {
			const inPlaylistContext = this.shouldUsePlaylistContext();
			this.setPlaybackContext(inPlaylistContext ? "playlist" : "page");
			if (inPlaylistContext) this.setPlaylistRouteMarker(true);
		}
		refreshNowPlaying() {
			const metadata = readCurrentVideoMetadata();
			this.ensurePageCover(metadata?.bvid);
			const next = resolveNowPlaying({
				track: this.getActiveTrack(),
				metadata,
				pageCover: metadata ? this.covers.peek(metadata.bvid) : void 0
			});
			if (nowPlayingEquals(this.state.peek().nowPlaying, next)) return;
			this.state.value = {
				...this.state.peek(),
				nowPlaying: next
			};
			this.updateMediaSession();
		}
		ensurePageCover(bvid) {
			if (!bvid || bvid === this.coverRequestedFor || this.covers.peek(bvid) !== void 0) return;
			this.coverRequestedFor = bvid;
			this.coverAbort?.abort();
			const controller = new AbortController();
			this.coverAbort = controller;
			this.covers.resolve(bvid, controller.signal).then((cover) => {
				if (cover && getBvid() === bvid) this.refreshNowPlaying();
			}).finally(() => {
				if (this.coverRequestedFor === bvid) this.coverRequestedFor = void 0;
			});
		}
		getActiveTrack() {
			if (!this.isPlaylistContext()) return;
			const track = this.store.findTrack(this.store.session.peek().playback.trackId);
			return track && this.isCurrentPage(track) ? track : void 0;
		}
		isPlaylistContext() {
			return this.state.peek().playbackContext === "playlist";
		}
		shouldUsePlaylistContext() {
			const track = this.store.findTrack(this.store.session.peek().playback.trackId);
			if (!track || !this.isCurrentPage(track)) return false;
			if (this.isPlaylistContext()) return true;
			if (hasPlaylistRouteMarker()) return true;
			return this.store.session.peek().playback.resumeRequested;
		}
		setPlaybackContext(playbackContext) {
			if (this.state.peek().playbackContext === playbackContext) return;
			this.state.value = {
				...this.state.peek(),
				playbackContext
			};
		}
		exitPlaylistContext() {
			this.setPlaybackContext("page");
			this.setPlaylistRouteMarker(false);
			this.refreshNowPlaying();
		}
		setPlaylistRouteMarker(enabled) {
			const url = new URL(location.href);
			if (enabled) url.searchParams.set("bili_music", "1");
			else url.searchParams.delete("bili_music");
			if (url.href !== location.href) history.replaceState(history.state, "", url);
		}
		isCurrentPage(track) {
			return getBvid()?.toLowerCase() === track.bvid.toLowerCase() && (track.page ?? 1) === (getPageNumber() ?? 1);
		}
		setMessage(message) {
			this.state.value = {
				...this.state.peek(),
				message
			};
		}
		savePosition = () => {
			if (this.media && this.getActiveTrack()) this.store.savePosition(this.media.currentTime);
		};
		installMediaSessionHandlers() {
			if (!("mediaSession" in navigator)) return;
			const handlers = {
				play: () => void this.togglePlayback(),
				pause: () => this.media?.pause(),
				previoustrack: () => this.previous(),
				nexttrack: () => this.next(),
				seekto: (details) => {
					if (details.seekTime !== void 0) this.seek(details.seekTime);
				},
				seekbackward: (details) => this.seek((this.media?.currentTime ?? 0) - (details.seekOffset ?? 10)),
				seekforward: (details) => this.seek((this.media?.currentTime ?? 0) + (details.seekOffset ?? 10))
			};
			for (const [action, handler] of Object.entries(handlers)) try {
				navigator.mediaSession.setActionHandler(action, handler ?? null);
			} catch {}
		}
		updateMediaSession() {
			if (!("mediaSession" in navigator)) return;
			const { nowPlaying } = this.state.peek();
			navigator.mediaSession.metadata = new MediaMetadata({
				title: nowPlaying.title,
				artist: nowPlaying.uploader ?? "Bilibili",
				album: "Bilibili Music Player",
				artwork: nowPlaying.cover ? [{
					src: nowPlaying.cover,
					sizes: "512x512",
					type: "image/jpeg"
				}] : []
			});
		}
		updateMediaPosition() {
			if (!("mediaSession" in navigator) || !this.media || !Number.isFinite(this.media.duration) || this.media.duration <= 0) return;
			try {
				navigator.mediaSession.setPositionState({
					duration: this.media.duration,
					playbackRate: this.media.playbackRate,
					position: clamp(this.media.currentTime, 0, this.media.duration)
				});
			} catch {}
		}
	};
	function buildTrackUrl(track) {
		const url = new URL(`/video/${track.bvid}/`, location.origin);
		if (track.page && track.page > 1) url.searchParams.set("p", String(track.page));
		url.searchParams.set("bili_music", "1");
		return url.href;
	}
	function hasPlaylistRouteMarker(url = location.href) {
		return new URL(url).searchParams.get("bili_music") === "1";
	}
	var HOST_ID = "bilibili-music-player-host";
	var BILIBILI_PLAYER_SELECTOR = ".bpx-player-container";
	var BILIBILI_WEB_FULLSCREEN_SELECTOR = `${BILIBILI_PLAYER_SELECTOR}[data-screen="web"]`;
	var ROUTE_POLL_INTERVAL = 300;
	if (isPlaybackPage()) audioOnlyController.start();
	function containsBilibiliPlayer(node) {
		return node instanceof Element && (node.matches(BILIBILI_PLAYER_SELECTOR) || node.querySelector(BILIBILI_PLAYER_SELECTOR) !== null);
	}
	function observeWebFullscreen(host) {
		const syncVisibility = () => {
			host.toggleAttribute("data-web-fullscreen", document.querySelector(BILIBILI_WEB_FULLSCREEN_SELECTOR) !== null);
		};
		const observer = new MutationObserver((mutations) => {
			if (mutations.some((mutation) => mutation.type === "attributes" || [...mutation.addedNodes, ...mutation.removedNodes].some(containsBilibiliPlayer))) syncVisibility();
		});
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["data-screen"],
			childList: true,
			subtree: true
		});
		syncVisibility();
		return () => observer.disconnect();
	}
	function isolateKeyboardEvents(mountPoint) {
		const stopPropagation = (event) => {
			event.stopPropagation();
		};
		mountPoint.addEventListener("keydown", stopPropagation);
		mountPoint.addEventListener("keyup", stopPropagation);
		return () => {
			mountPoint.removeEventListener("keydown", stopPropagation);
			mountPoint.removeEventListener("keyup", stopPropagation);
		};
	}
	var mounted = false;
	function mount() {
		if (mounted) return;
		if (document.getElementById(HOST_ID)) {
			mounted = true;
			return;
		}
		const host = document.createElement("div");
		host.id = HOST_ID;
		const shadowRoot = host.attachShadow({ mode: "open" });
		const mountPoint = document.createElement("div");
		mountPoint.id = "bilibili-music-player-root";
		shadowRoot.append(styles_css_default, mountPoint);
		document.documentElement.append(host);
		const stopObservingWebFullscreen = observeWebFullscreen(host);
		const stopIsolatingKeyboardEvents = isolateKeyboardEvents(mountPoint);
		const engine = new PlayerEngine(appStore);
		engine.start();
		(0, preact.render)((0, preact_jsx_runtime.jsx)(App, {
			store: appStore,
			engine,
			audioOnly: audioOnlyController
		}), mountPoint);
		mounted = true;
		syncRouteVisibility(host);
		let currentHref = location.href;
		const routeWatcher = window.setInterval(() => {
			if (location.href === currentHref) return;
			currentHref = location.href;
			syncRouteVisibility(host);
		}, ROUTE_POLL_INTERVAL);
		window.addEventListener("pagehide", (event) => {
			if (event.persisted) return;
			window.clearInterval(routeWatcher);
			stopObservingWebFullscreen();
			stopIsolatingKeyboardEvents();
			engine.stop();
			(0, preact.render)(null, mountPoint);
		}, { once: true });
	}
	function syncRouteVisibility(host) {
		host.toggleAttribute("data-outside-route", !supportsPlayerUi());
	}
	function start() {
		if (supportsPlayerUi()) {
			mount();
			return;
		}
		let currentHref = location.href;
		const pendingRouteWatcher = window.setInterval(() => {
			if (location.href === currentHref) return;
			currentHref = location.href;
			if (!supportsPlayerUi()) return;
			window.clearInterval(pendingRouteWatcher);
			mount();
		}, ROUTE_POLL_INTERVAL);
	}
	if (document.documentElement) start();
	else document.addEventListener("readystatechange", start, { once: true });
})(preact, preactHooks, jsxRuntime, preactSignals);
