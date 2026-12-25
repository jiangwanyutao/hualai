<h2 align="center">hualai（话来）：会看项目的 Claude Code 提示词增强插件</h2>

<p align="center">
  <a href="./README_en.md">English</a> | <b>中文</b>
</p>

<p align="center">
  <a href="https://github.com/jiangwanyutao/hualai"><img src="https://img.shields.io/badge/Project%20Page-GitHub-blue" alt="Project Page"></a>
  <a href="https://docs.claude.com/en/docs/claude-code/skills"><img src="https://img.shields.io/badge/Claude%20Code-Skill-D97757" alt="Claude Code Skill"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-green" alt="License"></a>
  <a href="https://github.com/jiangwanyutao/hualai/stargazers"><img src="https://img.shields.io/github/stars/jiangwanyutao/hualai?style=flat" alt="Stars"></a>
</p>

hualai 是一个 **Claude Code 插件**：你随手写一句草稿，它先**只读探查当前项目**（技术栈、相关文件、全局样式覆盖、共用引用），再把草稿改写成**清晰、具体、可执行**的提示词。它只输出改写结果，不执行任务、不改文件，确认无误后再由你发送。

名字取自「话来」——就像「牛来」一样，一句话招来一个好提示词。

### ✨ 核心特性

- 🔍 **项目感知** — 自动识别技术栈，定位草稿提到的页面、组件、接口，把真实文件路径和行号写进提示词
- 🧭 **索引加速** — 项目有 [codegraph](https://www.npmjs.com/package/@colbymchenry/codegraph) 索引时优先使用，没有则退回 Grep，也可手动指定
- ⚡ **清楚草稿跳过探查** — 草稿已写明文件与改动、或与代码无关（如写周报）时直接改写，约 12 秒
- 🛡️ **防编造** — 只引用真实看到的路径；「没用到 / 不受影响」这类否定结论必须有 Grep 结果，否则标注「未确认」
- 📖 **术语补全** — 草稿里的团队黑话、内部模块名，用探查结果补一行定义；查不到标注「需确认含义」
- ✂️ **多目标拆分** — 一句话混了几个目标时，拆成带各自完成标准的编号子任务，逐个完成验证
- 🎨 **两种风格** — 简洁模式（约 800 字）适合日常；创意模式充分展开需求、边界与验收标准
- 🌐 **保持原语言** — 中文草稿输出中文，代码、路径、报错原文逐字保留
- 🧪 **写完就验证** — `/hualai:ceshi` 按这次改动、一句功能描述或一份进度文档生成前后端验证提示词：接口真实调用、页面真实操作并截图
- 🗂️ **需求画成原型** — `/hualai:page-prd` 把业务需求画成单个 HTML 文件：左边是可点击的后台页面（HeroUI 样式），右边是可在线编辑的需求说明，还能一键导出给 Claude Code / Codex 的实现提示词
- 🤖 **自动增强（可选）** — 发 `hualai on` 后，每条消息先经 hualai 改写再执行，不用再手敲命令；默认关闭。短回复、后台任务通知以及可识别的 Claude / Codex 无人值守会话不改写
- 🧩 **支持 Codex** — 同一个插件可装进 Codex：`$hualai 草稿` 手动增强，信任 hook 后也能自动增强
- 🚀 **支持 Antigravity（agy）** — 根目录提供原生 `plugin.json` 与 `PreInvocation` hook（`hooks.json` + `hooks/agy-auto.js`），与 Claude Code / Codex 隔离共存

### 最新动态

* **[2026.12]** 默认模式只补充指代和背景，不增加用户没有提出的任务、限制和交付物（0.5.3）
* **[2026.11]** Codex 自动增强跳过可识别的子代理和非交互会话；来源未知时安全跳过（0.5.2）
* **[2026.11]** 修正改写时的意图与任务阶段约束，限制长会话读取，新增 `hualai status`；明确 Codex 无人值守识别的限制（0.5.1）
* **[2026.11]** 🧩 支持 Codex；自动增强跳过后台任务通知、`claude -p` 等无人值守会话和短回复（汉字、英文单词各算 1 个，不到 6 个不改写）；改写子进程不加载用户设置，实测 token 和费用约减半；修复 Windows 上子进程找不到 Git Bash、Read / Grep / Glob 被 hook 拦下的问题（0.5.0）
* **[2026.10]** 🗂️ 新增 `/hualai:page-prd`：把业务需求画成「左边页面、右边需求说明」的单文件 HTML 原型（0.4.0）
* **[2026.09]** 🐛 自动增强的子进程不再保存会话，会话历史里不会每条消息多出一个 `hualai:hualai` 碎片会话（0.3.1）
* **[2026.09]** 🧪 新增 `/hualai:ceshi`：写完功能后，按这次改动生成前后端验证提示词
* **[2026.09]** 💰 省额度：手动调用沿用会话模型并复用本会话已查过的结论；自动增强改用 Sonnet，并带上最近的对话作背景
* **[2026.09]** 🔥 改为 Claude Code 插件，新增自动增强开关（`hualai on` / `hualai off`，默认关）
* **[2026.09]** 🔥 清楚的草稿自动跳过项目探查，纯改写场景提速约 3 倍
* **[2026.09]** 🎉 新增术语定义补全与多目标拆分规则
* **[2026.09]** 🎉 首次发布：项目探查 + codegraph 索引 + 三种扫描方式

---

## 目录

- [快速开始](#-快速开始)
  - [安装](#安装)
  - [升级](#升级)
  - [使用](#使用)
  - [自动增强](#自动增强)
  - [写完功能后验证](#写完功能后验证hualaiceshi)
  - [画需求原型](#画需求原型hualaipage-prd)
- [参数说明](#%EF%B8%8F-参数说明)
- [工作原理](#-工作原理)
- [实测数据](#-实测数据)
- [相关项目](#-相关项目)
- [局限性](#%EF%B8%8F-局限性)
- [许可证](#-许可证)
- [致谢](#-致谢)

---

## 🚀 快速开始

### 安装

**让 Claude 帮你装（推荐，连 codegraph 依赖一起装好）**，在 Claude Code 里发一句：

```text
安装 hualai，按 https://raw.githubusercontent.com/jiangwanyutao/hualai/main/AGENTS.md 操作
```

**手动装（Claude Code 插件）：**

```bash
claude plugin marketplace add jiangwanyutao/hualai
claude plugin install hualai@hualai
```

> 从旧版（`git clone` 到 `~/.claude/skills/hualai`）升级：先删掉那个目录再按上面装，否则两份同名会冲突。
>
> **环境要求：** [Claude Code](https://docs.claude.com/en/docs/claude-code) + Node.js（自动增强的 hook 用）。安装后重启 Claude Code，输入 `/hualai:hualai` 即可看到。可选安装 codegraph 并在项目中建立索引以启用索引加速（没装时 hualai 会在结果末尾提示安装方法）：
>
> ```bash
> npm i -g @colbymchenry/codegraph   # 1. 装 CLI
> codegraph install --target claude --location global --yes   # 2. 接入 Claude Code，之后重启
> codegraph init --index             # 3. 在项目根目录建索引
> ```

### 升级

```bash
claude plugin marketplace update hualai
claude plugin update hualai@hualai
```

然后重启 Claude Code，或在 Claude Code 里输入 `/reload-plugins`。也可以在 Claude Code 里用 `/plugin` 界面操作：在 Marketplaces 里更新 `hualai`，再到 Installed 里把插件更新到最新版。

`claude plugin list` 里 hualai 的 `Version` 与仓库 [`plugin.json`](.claude-plugin/plugin.json) 一致，就是最新版。

### 在 Codex 里使用

Codex 能直接读取本仓库的 Claude 插件格式（`.claude-plugin/`、`skills/`、`hooks/hooks.json`）：

```bash
codex plugin marketplace add jiangwanyutao/hualai
codex plugin add hualai@hualai
```

- 手动增强：在 Codex 里输入 `$hualai 改下登录页的登录按钮，颜色太淡了`。`--creative`、`--grep`、`--no-scan` 写在草稿前面，用法相同。
- 自动增强：Codex 要求先审核并信任插件的 hook。安装后在 Codex 里打开 `/hooks`，信任 hualai 的 `UserPromptSubmit` hook，再发 `hualai on`。开关文件和 Claude Code 共用。Codex 无法获取可识别的会话来源时会跳过增强；以交互 CLI 来源运行的监控可在启动该进程时设置 `HUALAI_AUTO_SKIP=1`，或使用 `--disable hooks`，不会改变其他会话的开关。
- Codex 下改写由 `codex exec` 子进程完成（只读沙箱、不保存会话、关闭 hook 和插件，所以不会再触发 hualai），使用你在 Codex 里配置的模型。

### 在 Antigravity 里使用

本仓库根目录提供了 Antigravity 原生插件清单（`plugin.json`）与独立的 `PreInvocation` hook（`hooks.json` + `hooks/agy-auto.js`），与 Claude Code / Codex 的 `.claude-plugin/`、`hooks/hooks.json`、`hooks/auto.js` 完全隔离，互不干扰：

```bash
agy plugin install /path/to/hualai   # 本地目录安装（或通过插件源安装）
agy plugin list                      # 确认显示 hualai：3 skills, 1 hook
```

- 自动增强：与 Claude Code / Codex 共用开关文件 `~/.claude/hualai-auto-on`，在会话里直接发 `hualai on` / `hualai off` / `hualai status` 即可切换或查看状态（通过 `terminationBehavior: "terminate"` 拦截，不发给模型）。安装或更新后需新开会话或重启 Antigravity 生效。
- 触发与防重复：仅在每轮首次调用（`invocationNum === 0`）且为显式人类输入（`USER_EXPLICIT`）时触发，自动跳过子代理、后台任务唤醒轮、已处理的 `step_index`、短回复（不到 6 个单位）以及改写子进程本身。
- 改写子进程：默认以只读隔离模式调用 `agy --no-server --mode plan --disable-slash-commands --effort low -p ...`；可通过环境变量调整：
  - `HUALAI_AGY_BACKEND`：改写后端，默认 `agy`，可切换为 `codex` 或 `claude`
  - `HUALAI_AGY_EFFORT`：推理强度，默认 `low`（设为 `default` 则沿用默认配置）
  - `HUALAI_AGY_MODEL`：可选指定改写模型
  - `HUALAI_AGY_USE_SERVER=1`：复用共享 `agy server`（默认加 `--no-server`）
  - `HUALAI_AGY_BIN`：自定义 `agy` 可执行文件路径；`HUALAI_AUTO_SKIP=1` 可在单个进程中跳过自动增强
- 改写失败时自动安全降级，提示失败原因并按原话继续执行。

### 使用

```text
/hualai:hualai 改下登录页的登录按钮，颜色太淡了
/hualai:hualai --creative 做一个番茄钟网页
/hualai:hualai --grep 优化下模型推理接口的超时处理
/hualai:hualai --no-scan 帮我写个周报
```

#### 🗣️ 输出示例

草稿：`改下登录页的登录按钮，颜色太淡了`

```text
把登录页「登录」按钮颜色调深，更醒目。

项目上下文：
- 前端 web/（Vue 3 + TypeScript + Element Plus）
- 按钮：src/views/login/LoginForm.vue:106，class 为 login-btn
- 颜色实际来自全局 src/styles/login.scss:311 的 !important 渐变
- login-btn 还用于 MobileLogin.vue:36，改全局样式会一起生效

要求：
1. 先确认"淡"的原因再改……
```

### 自动增强

默认关闭。在 Claude Code 里直接发（不带斜杠）：

```text
hualai on    # 开启：之后每条消息先经 hualai 改写，改写结果显示给你并注入当前会话，再按它执行
hualai off   # 关闭
hualai status # 查看开关状态
```

- 开关对所有会话生效，状态存在 `~/.claude/hualai-auto-on`（文件在 = 开）。这两句本身会被拦下，不会发给模型。
- 不改写：不到 6 个字的短回复（每个汉字、每个英文单词各算 1 个，如「好」「继续」「continue」）、`/` 开头的命令、「照上面的提示词执行」、后台任务完成通知。
- Claude 的 `claude -p`、Agent SDK 和 hualai 自己的子进程会跳过。Codex 根据 transcript 的会话来源跳过 `exec` 和子代理；来源缺失或无法识别时也跳过，可能导致部分交互会话不增强。transcript 格式不是稳定接口。
- Windows 上会给子进程指定 Git Bash 的位置（`CLAUDE_CODE_GIT_BASH_PATH`，已设置则沿用），避免子进程找不到 Git Bash、改用 PowerShell 运行 hook 而把 Read、Grep、Glob 拦下。
- 改写由一个独立的 `claude -p` 子进程（Sonnet）完成。子进程不加载用户设置（其他插件、hook），直接从插件目录加载 hualai，MCP 只保留 codegraph，`apiKeyHelper` 照常带上；实测每次改写的 token 和费用比加载全部用户设置时少一半左右。每条消息多等 20–30 秒、多一次调用费用；失败时按原话执行并提示原因。子进程不保存会话（`--no-session-persistence`），不会出现在会话历史里；0.3.0 及更早版本会留下首条消息为 `hualai:hualai` 的碎片会话，升级后可手动删除。
- 子进程会带上当前会话最近约 6000 字的对话（只取文字，不含工具调用），用来理解「这个」「再试试」这类指代；请避免在对话中输入不希望发送给模型的敏感信息。为限制长会话开销，仅扫描 transcript 末尾 1 MiB，超大单行或更早内容可能被省略。
- 在已经聊了很多的会话里，手动 `/hualai:hualai` 更省：它就在当前会话里跑，直接复用已有上下文。
- 增强后的提示词与你的原话冲突时，以原话为准。

### 写完功能后验证（/hualai:ceshi）

功能写完后敲一下，把要测的东西写在同一行：这次的改动、一个提交范围、一句功能描述，或一份进度文档都行。hualai 只读找出涉及的接口和页面，输出一段验证提示词，让 Claude 照着真实验证前后端：

```text
/hualai:ceshi                       # 未提交的改动；工作区干净时取最近一次提交
/hualai:ceshi HEAD~3                # 最近 3 次提交
/hualai:ceshi a1b2c3 只测前端        # 指定提交，后面可加补充说明
/hualai:ceshi 训练任务列表的状态筛选   # 一句功能描述：不看 git，直接在代码里找这个功能
/hualai:ceshi docs/进度.md          # 进度文档：只挑标了完成的项（[x] / ✅ / 已完成），逐项出验证步骤，最多 5 项
```

生成的提示词包含：

- **接口**：每个接口的方法、路径、代码位置，一个正常输入和至少一个异常输入；要求真实调用，贴状态码和返回内容
- **页面**：每个页面的路由、代码位置，触发这次改动的操作步骤和一个边界情况；要求用浏览器真实操作、截图，检查控制台报错和请求是否成功
- **怎么启动**：项目里真实存在的启动与测试命令
- **结果表**：每项「通过 / 失败 / 没测」加证据，跳过不算通过，失败先报告不顺手改

`/hualai:ceshi` 自己只读、只出提示词，不调接口、不开浏览器。只改了文档时，它会直接告诉你没有需要运行验证的内容。

### 画需求原型（/hualai:page-prd）

把业务需求画成一个双击就能打开的 HTML 文件：左边是可点击的后台页面原型，右边是这个菜单的需求说明（页面概述、权限表、每个功能点的交互、字段表和业务规则），可以在浏览器里直接改。同一个系统的所有菜单都在同一个文件里，后续需求默认在这份文件上追加。

```text
/hualai:page-prd 给 CRM 系统做个客户管理的原型：列表、录入、编辑、详情
/hualai:page-prd 给原型加个订单管理菜单
/hualai:page-prd prototypes/crm/CRM-原型-20261022-153000.html   # 把在浏览器里改过并导出的说明合并回原型
/hualai:page-prd 原型里客户列表的权限表补上销售经理
/hualai:page-prd 把原型的需求说明导出成 Markdown
```

- 原型放在当前目录的 `prototypes/<系统名>/index.html`，没有这个目录时会先问放哪
- 只画需求里提到的功能；权限、数据口径、状态流转这类需求没写的内容，说明里留空等你填
- 页面用 HeroUI 官方样式和 lucide 图标；需要联网加载 HeroUI、Tailwind、Vue（图标断网也能显示）
- 浏览器里改过的说明点「导出 HTML」，再把导出文件交给 `/hualai:page-prd` 合并回原型
- 原型右下工具条的「导出给 AI」生成实现提示词：只做说明里写到的、留空项标「未提供，需确认」，复制或下载 `.md` 交给 Claude Code / Codex
- 合并、改说明、导出 Markdown 由 skill 自带的 Node 脚本完成，需要本机有 Node.js

不敲命令也行：直接说「帮我画个 XX 的原型」「把我改的说明合并回去」，Claude 会自动用上它。只做页面视觉设计、美化已有界面、做官网或落地页时不会用它。

---

## ⚙️ 参数说明

参数可叠加，写在草稿前面，顺序不限。

| 参数 | 作用 |
|---|---|
| （默认） | **简洁模式**，约 800 字 + 项目上下文 |
| `--creative` | **创意模式**，充分展开需求、边界与验收标准 |
| （默认扫描 `auto`） | 草稿清楚时跳过探查；否则有 codegraph 索引就用，没有就退回 Grep |
| `--grep` | 强制用 Grep / Glob / Read 查项目（清楚的草稿也查） |
| `--no-scan` | 不查项目，纯改写，最快（与 `--grep` 同时给时以 `--grep` 为准） |

---

## 📖 工作原理

```text
草稿 ─→ 解析参数 ─→ 判断是否清楚
                      ├─ 清楚 ─────────────────────────────┐
                      └─ 模糊 ─→ codegraph_status           │
                                  ├─ 有索引 → codegraph_context
                                  └─ 无索引 → Grep / Glob    │
                                        ↓                    │
                              全项目 Grep 类名/标识符          │
                              （全局覆盖 + 共用引用）          │
                                        ↓                    ↓
                              改写：项目上下文 + 术语定义 + 子任务拆分 + 完成标准
```

- 探查只用只读工具（Claude Code 里是 Read / Glob / Grep / codegraph，Codex 里是 codegraph 和 `rg`、`cat` 这类只读命令），约 6 次调用内结束；本会话已经查过的文件直接复用，不重复探查。
- 保持草稿的原意图与任务阶段：不会把「实现」改成「只做计划」，也不会把「先分析」变成「直接改」。

---

## 📊 实测数据

<details>
<summary><b>扫描方式耗时与工具调用（点击展开）</b></summary>

测试环境：Vue 3 + Spring Boot 中大型项目（约 9800 文件），Claude Code 无头模式 `claude -p`。

| 草稿 | 扫描方式 | 工具调用 | 耗时 |
|---|---|---|---|
| 帮我写一份本周工作周报 | auto（判定清楚，跳过） | 0 | 16s |
| 把 login.scss 第 312 行的 #3b82f6 改成 #2563eb，其他都不动 | auto（判定清楚，跳过） | 0 | 12s |
| 改下登录页的登录按钮，颜色太淡了 | auto（codegraph） | 10 | 41s |
| 改下登录页的登录按钮，颜色太淡了 | `--grep` | 9 | 42s |
| 改下登录页的登录按钮，颜色太淡了 | `--no-scan` | 0 | 15s |

</details>

<details>
<summary><b>防编造规则的由来（点击展开）</b></summary>

| 问题 | 修复 |
|---|---|
| 只看组件内样式，漏掉全局 `!important` 覆盖 | 找到目标后必须全项目 Grep 其类名 / 标识符 |
| 未经查证就断言「某文件没用到这个类」 | 否定结论必须来自真实 Grep 结果，否则写「未确认」 |
| 「有索引就用 codegraph」被模型跳过 | 改为硬性步骤：第一个 codegraph 调用必须是 `codegraph_status` |

</details>

---

## 🌟 相关项目

| 项目 | 说明 |
|---|---|
| [**zcode-plus**](https://github.com/Llliao1113/zcode-plus) | ZCode 桌面版一键提示词增强（CDP 注入），本项目改写模板的来源 |
| [**claude-code-prompt-improver**](https://github.com/severity1/claude-code-prompt-improver) | Hook + Skill，自动判断提示词清晰度，模糊时调研并提问 |
| [**prompt-improver**](https://github.com/ndpvt-web/prompt-improver) | 改写前通过提问澄清前提，含第一性原理模式 |
| [**flowkit**](https://github.com/FrizzleFur/flowkit) | AI 工作流编排工具集，其 prompt 模块启发了术语定义与多目标拆分规则 |
| [**codegraph**](https://www.npmjs.com/package/@colbymchenry/codegraph) | 代码知识图谱 MCP，本项目的可选索引后端 |

---

## ⚠️ 局限性

- 模型输出存在波动，同一草稿多次运行结果可能略有不同，发送前请过目。
- 探查需要 30–50 秒；只想润色文字请用 `--no-scan`。
- 对 CSS 类名、样式覆盖这类需求，codegraph 并不比 Grep 快，其优势在后端调用链查询。
- 改写结果不用手动复制：直接回复「照上面的提示词执行」即可。想先改几句再发，仍需复制。
- 自动增强支持 Claude Code、Codex（均使用 UserPromptSubmit hook）和 Antigravity（使用根目录 `hooks.json` 的 PreInvocation hook），其他编程工具未适配。Codex 与 Antigravity 的会话判断依赖非稳定的 transcript 格式；子代理和后台唤醒的跳过逻辑已按本机会话样本与单元测试验证，尚未覆盖所有运行环境。以交互 CLI 来源运行的监控无法自动区分，应显式跳过。macOS 未实机验证。
- Claude Code 的改写子进程不加载用户设置，所以你在用户设置里配的 hook（例如防止读取密钥文件的守卫）不会在子进程里运行。
- 「只读」在 Claude Code 里靠提示词约束：`allowed-tools` 只是免确认放行，并不禁用其他工具，在跳过权限确认的模式下尤其要留意。Codex 的自动增强子进程跑在只读沙箱里。

---

## 📄 许可证

本项目基于 [MIT](LICENSE) 协议发布。改写模板部分移植自 zcode-plus（MIT，Copyright (c) 2026 Llliao1113）。

## 🙏 致谢

- [zcode-plus](https://github.com/Llliao1113/zcode-plus) 提供了简洁 / 创意两套增强模板
- [flowkit](https://github.com/FrizzleFur/flowkit) 的 prompt 模块提供了术语补全与单任务拆分的思路
- [codegraph](https://www.npmjs.com/package/@colbymchenry/codegraph) 提供代码索引能力

## ⭐ Star 历史

[![Star History Chart](https://api.star-history.com/svg?repos=jiangwanyutao/hualai&type=Date)](https://star-history.com/#jiangwanyutao/hualai&Date)
