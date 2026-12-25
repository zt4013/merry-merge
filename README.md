<div align="center">

<img src="./icons/icon.svg" alt="Merry Merge Icon" width="110" />

# 🎄 合成大圣诞树 · Merry Merge!

**一款 100% 本地离线、零遥测、不设排行榜、中英双语的开源全平台圣诞物理合成单机小游戏！**  
*A cozy, bouncy, 100% offline & zero-telemetry open-source Christmas physics merge game for Web, PWA, Desktop & Android (EN / 中文).*

[![Play Online](https://img.shields.io/badge/🎮_在线秒玩_Play_Now-GitHub_Pages-2ea44f?style=for-the-badge)](https://zt4013.github.io/merry-merge/)
[![Download Releases](https://img.shields.io/github/v/release/zt4013/merry-merge?label=📦_全平台单机下载_Downloads&color=e63946&style=for-the-badge)](https://github.com/zt4013/merry-merge/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-ffd166?style=for-the-badge)](./LICENSE)
[![Zero Telemetry](https://img.shields.io/badge/100%25_Local-Zero_Telemetry-3a86ff?style=for-the-badge)](#)

<br />

<img src="./docs/preview-card.jpg" alt="Merry Merge Score Card Preview" width="760" />

</div>

---

## ✨ 游戏特色 / Features

- **10 级手绘萌系圣诞角色**：雪团团 → 拐杖糖糖 → 冬青红莓 → 姜饼小人 → 金叮当铃 → 惊喜礼盒 → 胖胖雪人 → 红鼻驯鹿 → 圣诞爷爷 → 超级圣诞树！
- **丝滑 Q 弹手感**：8 子步高精度防穿模物理、真实滚转、果冻弹簧形变，每个小可爱自带随机眨眼与开心/惊慌/晕乎/紧张实时表情。
- **纯单机断点续玩**：自动保存当前桌面局面、历史最高分、累计大树数与最高连击，全存本地，不联网、不设排行榜。
- **纯 Web Audio 圣诞音效 & 5 首可切换圣诞配乐**：零外部音频文件、零版权风险（全部为公有领域百年圣诞经典），内置 5 首不同乐器音色与和声伴奏的圣诞曲目（《铃儿响叮当》《祝你圣诞快乐》《平安夜》《装点大厅》《圣诞树圆舞曲》），网页/PWA/单文件/桌面/安卓全版本同步内置，顶栏一键切歌。
- **欢乐道具 & 彩蛋**：内置「🎁 摇一摇」与「🪄 魔法棒」（每满 1,200 分自动充能）；两棵超级圣诞树相遇触发 **✨ 圣诞奇迹大爆发 (+2026 分)**！
- **一键生成 16:9 战绩海报**：随时保存高清 PNG 战绩卡片，支持中/英双语一键切换。

## 📦 全平台离线游玩与安装 / Play & Install Everywhere

👉 **在线秒玩 / PWA 安装**：https://zt4013.github.io/merry-merge/  
👉 **全平台单机安装包下载**：https://github.com/zt4013/merry-merge/releases/latest

| 平台 Platform | 推荐方式 Recommended | 说明 Notes |
|---|---|---|
| **万能单文件 (全平台)** | 下载 [Releases](https://github.com/zt4013/merry-merge/releases/latest) 中的 `MerryMerge-Offline.html` | 仅 ~127KB，断网双击直接开玩，零依赖 |
| **iOS / iPadOS (苹果)** | Safari 打开 [在线网页版](https://zt4013.github.io/merry-merge/) → 分享 → **添加到主屏幕** | 免 \$99 开发者签名、永不过期、独立全屏、完全离线运行 |
| **Android (安卓)** | Chrome 安装 PWA **或** 下载 [Releases](https://github.com/zt4013/merry-merge/releases/latest) 中的 `MerryMerge-Android.apk` | PWA 零弹窗免签名；`.apk` 为开源自签名版，允许未知来源即可离线安装 |
| **Windows** | 下载 `MerryMerge-Windows-x64-Portable.exe` 或 `Setup.exe` | 纯本地单机桌面窗口，屏蔽一切外网请求 |
| **macOS** | 下载 `.dmg`（Apple Silicon 选 `arm64`，Intel 选 `x64`） | 开源未公证应用，首次运行请**右键图标 → 打开** |
| **Linux** | 下载 `MerryMerge-Linux-x86_64.AppImage` | `chmod +x MerryMerge-*.AppImage` 后双击运行 |

## 🎮 操作方式 / Controls

- **鼠标 / 触屏**：移动或拖动瞄准，点击或松手落下
- **键盘**：`←` / `→` 或 `A` / `D` 移动，`Space` 投下，`Esc` 取消魔法棒

## 🛠️ 本地开发与构建 / Build Locally

```bash
# 1. 本地启动网页版试玩（无需安装任何依赖）
python -m http.server 8080

# 2. 一键打包单文件离线版（输出至 dist/MerryMerge-Offline.html）
node scripts/build-standalone.mjs

# 3. 本地重新生成圣诞树 PNG / ICO 应用图标
python scripts/generate-icons.py

# 4. 本地打包桌面单机安装包（需 Node.js）
npm install
npm run desktop:win    # 或 desktop:mac / desktop:linux
```

## 📄 开源协议 / License

MIT License — Merry Christmas & Happy Playing! 🎅✨
