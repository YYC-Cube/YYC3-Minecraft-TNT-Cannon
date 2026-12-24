# Orbital TNT Cannon — YYC3-Minecraft-TNT-Cannon

![YYC³ Family Banner](public/yyc3-family.png)

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

**中文** | [English](#english)

[![CI](https://github.com/YYC-Cube/YYC3-Minecraft-TNT-Cannon/actions/workflows/ci.yml/badge.svg)](https://github.com/YYC-Cube/YYC3-Minecraft-TNT-Cannon/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-green.svg)](package.json)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)](https://vite.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tested with Vitest](https://img.shields.io/badge/tested_with-Vitest_5-729b1b?logo=vitest&logoColor=white)](tests/smoke.test.ts)
[![Contributing](https://img.shields.io/badge/contributions-welcome-orange)](CONTRIBUTING.md)
[![Code of Conduct](https://img.shields.io/badge/code_of_conduct-required-red)](CODE_OF_CONDUCT.md)
[![Security Policy](https://img.shields.io/badge/security-policy-blueviolet)](SECURITY.md)
[![Coverage](https://img.shields.io/badge/coverage-90%25-brightgreen)](./vitest.config.ts) <!-- yyc3:coverage-badge -->

Orbital TNT Cannon 是一段 120 秒的 Minecraft 风格程序化 SVG 动画叙事短片：三玩家对决（Vale / Rune / Ash）从夜径遭遇战推进到轨道 TNT 空袭与弹坑余波，含 8 章节时间轴、对白字幕、逐块等距渲染与第一人称插页。React 19 + Vite 8 + Tailwind CSS 4，零图片资源、零网络请求。Developed by **YYC³ Team** · YYC³ (YanYuCloudCube™).

## 🌍 设计语言 · Design Language

**双语全局全维度覆盖 / Bilingual global coverage in all dimensions**

- 当前语种 / Current language：**中文 / Chinese**（默认显示 / default display）
- 副语种 / Secondary language：English
- 可安装 YYC³ 自研语言包 / Installable YYC³ self-developed i18n package：

```bash
npm i @yyc3/i18n-core
```

> @yyc3/i18n-core 是 YYC³（YanYuCloudCube）智能应用链中的国际化基础设施层，为整个生态提供多语言、AI翻译、MCP协议集成能力。它不仅是一个独立的 i18n 框架，更是 YYC³ 生态「五高五标五化五维」核心理念在国际化领域的具体落地。
>
> @yyc3/i18n-core is the i18n infrastructure layer of the YYC³ (YanYuCloudCube) intelligent application chain, providing multilingual support, AI translation and MCP protocol integration. It is not only an independent i18n framework, but also a concrete implementation of the YYC³ "Five-High, Five-Standard, Five-Transformation, Five-Dimension" core philosophy in the internationalization domain.

## 特性

- **120 秒章节化叙事**（`src/App.tsx`）：8 个章节（approach/ambush/river/gate/rematch/look up/orbital strike/aftermath）驱动场景、HUD 状态标签与进度。
- **程序化等距方块世界**：`Block` 组件按投影函数渲染顶/侧/前面三色立方体，TNT 方块带白色标带与 skewY 文字；`cells()` 生成 31×38 景观网格并按深度排序。
- **轨道 TNT 空袭**：三波 TNT 从天而降的抛物线轨迹、余烬粒子、冲击波环与 40 粒碎屑飞溅，配合暗转遮罩。
- **字幕系统**：16 组时间区间字幕，随播放时间自动切换。
- **播放器控制**：播放/暂停、重置、倍速、全屏展开，`requestAnimationFrame` 驱动；尊重 `prefers-reduced-motion`（降低粒子密度）。
- **第一人称插页**（`FirstPerson`）：特定章节切换视点，含准星与 HUD。

## 快速开始

```bash
pnpm install
pnpm run dev
pnpm exec tsc --noEmit
pnpm run test
pnpm run build
```

## 架构

```mermaid
flowchart LR
    A["index.html #root → src/main.tsx"] --> B["src/App.tsx 播放器状态"]
    B --> C["Scene：等距方块世界 + 粒子"]
    B --> D["Player：三角色位置与动画"]
    B --> E["FirstPerson 插页"]
    B --> F["chapters/subtitles 时间轴"]
```

| 模块 | 职责 |
| --- | --- |
| `index.html` | 挂载点（`#root`），标题 Orbital TNT Cannon — Block/Orbit |
| `src/main.tsx` | React 19 StrictMode 入口 |
| `src/App.tsx` | 时间轴、章节、字幕、场景渲染、播放控制与全屏 |
| `src/index.css` | Tailwind CSS 4 样式与主题变量 |
| `tests/smoke.test.ts` | 基线冒烟测试（挂载点与包名校验） |

## 安全与隐私

- 完全离线的纯前端动画：无账号、无后端、无网络请求、无追踪。
- 所有视觉均由程序化 SVG 生成（含星空、粒子、方块），无外部资源。
- 尊重系统 `prefers-reduced-motion` 设置，降低动画强度。

## 文档

<!-- yyc3:dev-docs -->
> 📘 开发者文档：[目录索引](./docs/yyc3-minecraft-tnt-cannon/README.md) · [架构说明](./docs/yyc3-minecraft-tnt-cannon/yyc3-minecraft-tnt-cannon-架构说明.md) · [快速开始与构建测试](./docs/yyc3-minecraft-tnt-cannon/yyc3-minecraft-tnt-cannon-快速开始-构建测试.md) · [发布运维与 FAQ](./docs/yyc3-minecraft-tnt-cannon/yyc3-minecraft-tnt-cannon-发布运维-FAQ.md) · [文档总索引](./docs/README.md)


| 文档 | 说明 |
| --- | --- |
| [English](#english) | English README |
| [CONTRIBUTING.md](CONTRIBUTING.md) | 贡献指南 |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | 社区行为准则 |
| [SECURITY.md](SECURITY.md) | 安全政策 |
| [docs/logs](docs/logs) | 会话日志 |

## 许可证

MIT — 见 [LICENSE](LICENSE)。

---

## English

Orbital TNT Cannon is a 120-second Minecraft-style procedural SVG animated short: a three-player duel (Vale / Rune / Ash) escalates from a torchlit ambush to an orbital TNT strike and its cratered aftermath, with an 8-chapter timeline, dialogue subtitles, per-block isometric rendering, and first-person cutaways. React 19 + Vite 8 + Tailwind CSS 4 — zero image assets, zero network requests. Developed by **YYC³ Team** · YYC³ (YanYuCloudCube™).

### Features

- **120-second chaptered narrative** (`src/App.tsx`): 8 chapters (approach/ambush/river/gate/rematch/look up/orbital strike/aftermath) drive the scene, HUD status badges and progress.
- **Procedural isometric block world**: the `Block` component renders three-face cubes via projection functions; TNT blocks carry a white band and skewY text; `cells()` builds the 31×38 landscape grid, depth-sorted.
- **Orbital TNT strike**: three TNT waves fall on parabolic trails with ember particles, shockwave rings and 40 debris shards, plus a dimming overlay.
- **Subtitle system**: 16 time-ranged subtitles that switch automatically with playback.
- **Playback controls**: play/pause, reset, speed multiplier, fullscreen expand, driven by `requestAnimationFrame`; honors `prefers-reduced-motion` (reduced particle density).
- **First-person cutaways** (`FirstPerson`): viewpoint switches in selected chapters with crosshair and HUD.

### Quick Start

```bash
pnpm install
pnpm run dev
pnpm exec tsc --noEmit
pnpm run test
pnpm run build
```

### Architecture

```mermaid
flowchart LR
    A["index.html #root → src/main.tsx"] --> B["src/App.tsx player state"]
    B --> C["Scene: isometric block world + particles"]
    B --> D["Player: three actors, positions & animation"]
    B --> E["FirstPerson cutaways"]
    B --> F["chapters/subtitles timeline"]
```

### Security / Privacy

- Fully offline front-end animation: no accounts, no backend, no network requests, no tracking.
- Every visual is procedurally generated SVG (stars, particles, blocks) — no external assets.
- Respects the system `prefers-reduced-motion` setting and reduces animation intensity.

### License

MIT — see [LICENSE](LICENSE).

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
