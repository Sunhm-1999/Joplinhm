---
name: joplins-ui
description: Use when designing, implementing, restyling, or reviewing any screen, component, icon, illustration, or visual token in the Joplins desktop app, including the sidebar tree, Home, Cloud drive, read-only cloud preview, and note reading/editing modes.
---

# Joplins UI

## 先读

1. `docs/design/joplins-visual-system.md`：方向、palette、type/radius/spacing、图标与插画规则、已确认的产品决策。
2. `readme/dev/spec/desktop_styling.md`：RSCSS、SCSS、禁止 inline style 的项目约定。
3. `readme/dev/coding_style.md`。
4. 目标页面、相邻组件和主题 token（`packages/lib/themes/light.ts`、`dark.ts`、`packages/lib/theme.ts`、`packages/app-desktop/gui/styles/joplins.scss`）；先读再改。

## 硬规则

- 用 `--joplin-*` 主题变量表达颜色；不要在页面 SCSS/TSX 里硬编码颜色。共享尺寸使用 `--joplins-*` token。需要新的语义值先加 token，再加到各处。
- 例外：`gui/joplinsIllustrations.tsx` 的品牌插画调色板固定且已在设计文档记录；不要把其中的 hex 复制到页面里，新增插画色前先更新设计文档。
- 主导航、树和对象图标使用 `gui/joplinsIcons.tsx` 的 Joplins 自绘图标；Font Awesome 只用于通用命令、菜单和工具动作。不要为这些主图标再混入 FA 字形。
- 界面标题只用统一标题系统：全部页面级标题使用 `--joplins-font-title`、`--joplins-type-title` 和 `--joplins-title-weight`（24px/700）；分区标题使用同一字体和 `--joplins-type-section`（16px/600）。不要给新页面单独指定标题字体或字号；侧栏组标签可用同一标题字族 12px/600。笔记正文的 Markdown 标题属于文档内容，不套用这套 UI 标题 token。
- 优先复用 `Button`、现有列表/树组件和样式；不要每页重做一套按钮、输入框、卡片。不要为视觉改动引入新依赖或 UI 库。
- 所有新界面同时通过浅色和深色主题推导；保持其他内置主题可用。
- 所有可点击元素至少 24×24；图标按钮要有 `aria-label` 和 tooltip；键盘可到达；焦点使用全局 focus ring。
- 所有异步区域要有 loading / empty / error / no-data 四态，错误给出可执行的恢复动作；超过 300ms 的操作用 busy 状态。
- 平面、安静、紧凑。插画只用于真实空态；不要用渐变、发光、玻璃拟态、卡片墙或图标底块做装饰；不要使用全大写 eyebrow、中点元信息或 monospace 小标签。
- 文案进入 `_()`，新增可见字符串同时补 `packages/lib/locales/zh_CN.json`（项目当前做法）。
- 遵守“一个页面只花一次大胆”：通常是内容或空态插画，其他区域保持安静。

## 已确认的产品决策

- 侧栏树替代独立 note list；笔记以标题形式出现在目录下。
- 同一个文件允许同时以云盘文件和本地笔记出现；这是有意设计，不是 bug。用图标语义区分（本地笔记 `JoplinsNoteIcon`，云盘文件 `JoplinsCloudFileIcon`）。
- 打开的笔记默认进入编辑模式；预览是显式的只读模式，用户选择后会被记住。
- 云盘只读预览保留独立窗口，但内容必须复用主笔记阅读器的渲染/排版设置（Joplin `MarkupToHtml`/`noteStyle`、viewer 字体、主题、custom CSS），不要另建阅读样式。
- Home 和 Cloud drive 的空态使用 `gui/joplinsIllustrations.tsx` 中的原创插画；不引入外部插画资产。

## 工作流

1. 读设计和目标实现，写清：层级 / 布局 / token / 状态 / 文案。
2. 实现时先复用，再扩展现有组件；新增组件优先放到 `gui/Sidebar`、`gui/HomePage` 等所属 feature，跨页资产放 `gui` 根。
3. 验证：
   - `corepack yarn workspace @joplin/app-desktop tsc --noEmit`
   - `corepack yarn workspace @joplin/lib tsc --noEmit`
   - 逻辑有变化时补/跑相关 Jest 测试。
   - 新增 `.ts`/`.tsx` 后先删掉生成的 `.js`，在根目录运行 `corepack yarn updateIgnored`；改动文件跑 ESLint 和相关 cSpell。
   - 视觉改动要构建并在独立 profile 的实例里看浅色、深色和关键状态截图；不要只看代码。
4. 交付说明写清：改了什么、方案理由、验证结果、未覆盖项；有任何违反规则的例外都写出原因。

## 只读审查模式

不修改代码，不运行 App、不格式化。默认审本次 diff 或用户指定的路径，输出：

- 审查范围、排除项、已运行命令；
- P0/P1/P2 问题表：`file:line`、规则、建议；
- 逐项检查：token、布局与层级、命中/键盘、状态、对比度与缩放、文案、动效、模板感、验收记录；
- 结论与未验证项。每个问题必须能落到真实行号；不编造。
