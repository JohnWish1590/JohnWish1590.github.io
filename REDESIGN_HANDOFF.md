# 网站重设计交接文档 · johnwish1590.github.io

> 用途：交给设计师做整站视觉重设计的交接底稿。
> 编写日期：2026-08-22 ｜ 当前站点形态：手写静态 HTML + GitHub Pages（原 Publii 博客已降级为子页）
> 注意：本文档描述的是「现状」与「约束」，不是设计稿。设计师可推翻视觉，但请先读「技术约束」与「不可动的红线」。

---

## 0. 一句话定位

一个**独立开发者（indie maker）的个人作品站**：首页展示作者自己天天在用的 3 个桌面/网页小工具，并保留一个「成长记录」博客作为子页。调性是**技术、克制、实用**，不是营销官网。

作者署名（全站统一）：**JohnWish1590** ｜ GitHub：https://github.com/JohnWish1590

---

## 1. 页面清单（当前共 6 个页面 + 1 个外链子站）

| 路径 | 类型 | 说明 | 重设计优先级 |
|---|---|---|---|
| `index.html` | 自写静态页 | **主站首页**：产品展示 + 最近记录 | ★★★ 核心，必重做 |
| `blog.html` | Publii 生成（旧站） | 「成长记录」博客列表页（子页） | ★★ 需与新首页风格统一 |
| `yurun-kaifa-fupan.html` | 自写静态页 | 语润 Yurun 开发长文（约 11.8k 字） | ★★ 文章阅读页，需统一风格 |
| `wei-liao-...-mouse4-kai-fa-fu-pan.html` | Publii 生成 | Mouse4 开发复盘旧文 | ★ 旧文，跟着 blog 风格走即可 |
| `wo-ru-he-...-peng-bo-zhong-duan.html` | Publii 生成 | 「48 小时个人彭博终端」旧文 | ★ 同上 |
| `404.html` | Publii 生成 | 404 页 | ★ 顺手统一 |
| `https://johnwish1590.github.io/renamerx/` | **外部独立子站** | RenamerX 工具的独立部署（独立仓库 `JohnWish1590/renamerx`） | — 不在本仓，外链跳转，本次不重做 |

> 关键事实：首页里 RenamerX 的「在线使用」按钮跳转到 `/renamerx/` 这个**独立子站**（有自己的一套设计）。设计师无需重做 RenamerX，但首页里它的**预览卡片/图标**要和新首页协调。

---

## 2. 当前设计系统（现状，供设计师参考/推翻）

### 2.1 设计令牌（CSS 变量，写在各页 `<style>` 里，未抽公共文件）

```
--bg:#f7f7f5        /* 页面底色：暖灰白 */
--surface:#ffffff   /* 卡片/表面：白 */
--ink:#1f2937       /* 主文字：深灰蓝 */
--muted:#6b7280     /* 次要文字 */
--line:#e7e5e1      /* 描边/分隔线：浅暖灰 */
--accent:#16a34a    /* 主强调色：绿（品牌色，favicon 同色） */
--accent-ink:#15803d/* 强调文字/深绿 */
```

- 三个产品各自的强调色（仅用于首页预览卡）：`--mouse:#0f172a`（近黑）、`--yurun:#7c3aed`（紫）、`--rename:#16a34a`（绿）。
- **整体气质**：亮色（light）、编辑风、大量留白、圆角（10–18px）、细描边、无重投影。

### 2.2 字体

- 正文字族：`-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`（系统字体栈，无外部字体请求）。
- 代码/等宽：`ui-monospace, SFMono-Regular, Menlo, monospace`。
- 字号梯度（首页）：H1 42px / H2 22px / 正文 17px / 次要 13.5–15px。文章页 H1 32px。
- **建议**：保持系统字体栈（零加载、快），设计师可调整字重/字距/行高，但不要引入需联网的 webfont（见约束）。

### 2.3 布局与组件

- 容器最大宽：`index.html` 960px；文章页 720–760px（阅读宽度）。
- 顶部导航：sticky 吸顶，半透明毛玻璃（`backdrop-filter: blur(10px)`），左侧 brand「JohnWish1590」，右侧 nav：产品 / 记录 / GitHub。
- Hero：kicker 小标签（药丸）+ 大标题「我做的小工具」+ 一句副文案。
- 产品区：每个产品 = 一行卡片（左侧**纯 CSS 手绘预览窗**，右侧文字：标题/一句话定位/3 条要点/标签 chips/两个按钮）。三产品竖向排列，hover 轻微上浮。
- 「最近记录」：时间线式列表（日期 + 标题链接）+ 「查看全部成长记录 →」入口。
- 底部 footer：左「© 2026 JohnWish1590 · 独立开发者」，右「GitHub ↗」。
- 响应式断点：`max-width:720px`（手机：产品卡竖排、预览卡占满宽、H1 缩到 32px）。

### 2.4 现有「纯 CSS 预览窗」做法（设计师重点）

首页三个产品预览**不是截图，是手写的 CSS 图形**（无图片资源）：
- Mouse4：深色窗 + 蓝色虚线选区 + 底部三色工具条。
- Yurun：白窗 + 输入框占位 + 紫色「正在录音·润色中」药丸（带呼吸动画）。
- RenamerX：白卡 + 等宽字体的「旧名 → 新名」逐行 + 标签 chips。

> 设计师若重做，可保留「CSS 手绘预览」思路（轻量、零资源），或换成真实截图/插画，但注意约束 3。

---

## 3. 技术约束与红线（必须告诉设计师）

1. **纯静态、零构建**：所有页面是手写 HTML + 内联 `<style>`，没有框架、没有打包器、没有 Node 构建步骤。设计师交付的也应该是「能直接丢进仓库的静态文件」。
2. **GitHub Pages 部署**：仓库 `JohnWish1590/johnwish1590.github.io`（注意大小写，remote 会提示 "moved" 但 push 仍成功），分支 `main`，push 即上线。无 CI。
3. **资源策略**：当前**无任何外部字体/图片/CDN 依赖**（favicon 是内联 SVG data-URI）。设计师若要用图片/字体，**优先内联或放 `assets/` 本地目录**，避免引入会拖慢首屏或失效的外链。
4. **不要动 `/renamerx/`**：那是独立子站，不在本仓库。
5. **保留 `blog.html` 及其资源路径**：blog 页依赖 `assets/css/style.css`、`assets/js/*.js`、`media/posts/` 图片。重设计时若改 blog 页，这些引用路径**别断**。同理 `authors/`、`tags/`、`feed.xml`、`sitemap.xml` 是 Publii 产物，可保留不动。
6. **署名一致性**：顶部 brand 与底部版权都写 **JohnWish1590**（不要写成 JohnWish 或别的）。
7. **链接别断**：首页「最近记录」指向三篇旧文（见 §4），「记录」nav 指向 `blog.html`，产品按钮指向对应 GitHub/Release/在线地址（见 §4）。
8. **语言**：全站中文为主，可中英混排（如 kicker「独立开发者 · Indie Maker」）。

---

## 4. 内容清单（重设计时照着填，别漏）

### 4.1 三个产品（首页核心）

| 产品 | 一句话定位 | 3 条要点（现有文案） | 技术标签 | 按钮 |
|---|---|---|---|---|
| **Mouse4** | 鼠标增强 + 跨屏高清截图 | ①资源管理器空白处双击返回上一级 ②Ctrl+1 跨屏截图，混合 DPI 物理像素级清晰+标注 ③右键空白处一键存剪贴板图片 | Python / PyQt6 / PyInstaller / Windows | 「GitHub 仓库 →」+「下载 Release」 |
| **语润 Yurun** | 全局语音转写 + AI 润色输入 | ①按住反引号说话，松手自动转写并润色 ②润色后文字直接填进任意软件输入框 ③云端火山/本地 Whisper 双轨，悬浮药丸不打断工作 | Python / Windows / AI 润色 / 语音识别 | 「GitHub 仓库 →」 |
| **RenamerX** | 纯网页批量重命名 · 零依赖 · 不上传 | ①改一个文件名其余自动套用 ②标签自动编号/引用父目录/随机串 ③整页存本地双击打开，断网也能用 | HTML / JavaScript / 纯前端 / 隐私优先 | 「在线使用 →」+「GitHub 仓库」 |

- Mouse4 仓库：https://github.com/JohnWish1590/Mouse4 ｜ Release：.../Mouse4/releases
- Yurun 仓库：https://github.com/JohnWish1590/Yurun
- RenamerX 在线：https://johnwish1590.github.io/renamerx/ ｜ 仓库：https://github.com/JohnWish1590/renamerx

### 4.2 最近记录（首页列表，3 条）

- 2026-01-21 ·《为了省下 0.5 秒，我大概花掉了 50 个小时：Mouse4 开发复盘》→ `wei-liao-...-mouse4-kai-fa-fu-pan.html`
- 2026-01-04 ·《我如何用 AI 在 48 小时内把 Python 脚本变成"个人彭博终端"》→ `wo-ru-he-...-peng-bo-zhong-duan.html`
- 2026-08-16 ·《语润 Yurun 开发记：致敬 Cindy 与 dash，以及一场和 5.3 秒的拉锯》→ `yurun-kaifa-fupan.html`
- 「查看全部成长记录 →」→ `blog.html`

### 4.3 博客子页（blog.html）

- 标题（旧站遗留）：「JohnWish就是约翰祈祷」 LOGO 已改为「JohnWish1590」。
- 内容：上述 3 篇 + 更多旧文，Publii 生成，配 `assets/` 资源与 `media/posts/` 图片。

---

## 5. 给设计师的重设计范围建议

**建议重做（视觉可大幅革新）：**
- `index.html` 整体视觉、信息层级、产品卡呈现方式（可保留也可替换 CSS 预览窗）。
- 顶部导航 / Hero / footer 的视觉语言。
- 配色体系（品牌绿 `--accent:#16a34a` 建议保留为锚点，其余可重新定义）。
- 字体排印细节（字重、字距、行高、层级）。

**建议统一但不必大改：**
- `yurun-kaifa-fupan.html` 文章页：与新首页用同一套设计语言（同 header/footer、同正文排印），但**正文内容、章节结构、对话块（`.dialog`）、引用块（`.blockquote`）样式别丢**。
- `blog.html` 列表页：尽量向新首页靠拢，但注意 §3.5 的资源路径红线。

**不必动：**
- `/renamerx/` 独立子站。
- `assets/`、`media/`、`authors/`、`tags/`、`feed.xml`、`sitemap.xml` 等 Publii 产物（除非明确要改 blog 页）。

**交付物建议：**
1. 设计稿（首页桌面 + 移动；文章页；blog 列表页）。
2. 落地为静态 HTML/CSS 的实现（可直接合并进仓库，保持零构建）。
3. 一份「设计令牌」说明（颜色、字体、间距、圆角、阴影），便于后续维护。

---

## 6. 上线流程（给设计师/接手者的备忘）

```bash
# 仓库已 clone 在本地（本会话工作区）：
# C:\Users\user\WorkBuddy\2026-08-16-10-44-23\johnwish1590.github.io
cd johnwish1590.github.io
git add -A
git commit -m " redesign: ..."
git push origin HEAD     # push 即 GitHub Pages 上线，几分钟生效
```

- remote 已含 token，直连可推；push 时若见 "repository moved" 提示属正常，无需处理。
- 改完务必本地打开 `index.html` 校验链接与移动端断点（720px）。

---

## 附：当前文件树（节选）

```
johnwish1590.github.io/
├── index.html                      # 主站首页（重设计核心）
├── blog.html                      # 成长记录列表（Publii 遗留）
├── yurun-kaifa-fupan.html         # 语润开发长文
├── wei-liao-...-mouse4-kai-fa-fu-pan.html   # Mouse4 复盘旧文
├── wo-ru-he-...-peng-bo-zhong-duan.html     # 彭博终端旧文
├── 404.html
├── assets/
│   ├── css/  (editor.css, main.css, style.css)   # blog 页样式，别断引用
│   ├── js/   (scripts.js, scripts.min.js, svg-fix.js, svg-map.js)
│   └── svg/  (svg-map.svg)
├── media/posts/                   # blog 配图
├── authors/johnwish1590/          # Publii 作者页
├── tags/                          # Publii 标签页
├── feed.xml / feed.json / sitemap.xml / robots.txt
└── （/renamerx/ 为独立子站，不在本仓）
```
