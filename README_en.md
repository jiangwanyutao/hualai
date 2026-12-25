<h2 align="center">hualai: A Project-Aware Prompt Enhancer Plugin for Claude Code</h2>

<p align="center">
  <b>English</b> | <a href="./README.md">中文</a>
</p>

<p align="center">
  <a href="https://github.com/jiangwanyutao/hualai"><img src="https://img.shields.io/badge/Project%20Page-GitHub-blue" alt="Project Page"></a>
  <a href="https://docs.claude.com/en/docs/claude-code/skills"><img src="https://img.shields.io/badge/Claude%20Code-Skill-D97757" alt="Claude Code Skill"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-green" alt="License"></a>
  <a href="https://github.com/jiangwanyutao/hualai/stargazers"><img src="https://img.shields.io/github/stars/jiangwanyutao/hualai?style=flat" alt="Stars"></a>
</p>

hualai is a **Claude Code plugin**: jot down a rough draft, and it first **explores your current project read-only** (tech stack, relevant files, global style overrides, shared usages), then rewrites the draft into a **clear, specific, actionable** prompt. It only outputs the rewritten prompt — it never executes the task or edits files. You review it and send it yourself.

The name comes from the Chinese「话来」(*huà lái*, "here come the words") — one sentence in, a solid prompt out.

### ✨ Key Features

- 🔍 **Project-aware** — Detects the tech stack, locates the pages / components / APIs the draft mentions, and puts real file paths and line numbers into the prompt
- 🧭 **Index acceleration** — Uses the [codegraph](https://www.npmjs.com/package/@colbymchenry/codegraph) index when the project has one, falls back to Grep otherwise, or lets you choose
- ⚡ **Skips exploration for clear drafts** — If the draft already names the files and the change, or has nothing to do with code (e.g. a weekly report), it rewrites directly in ~12s
- 🛡️ **Anti-hallucination** — Cites only paths it actually saw; negative claims like "not used" / "not affected" must come from a real Grep result, otherwise they are marked *unconfirmed*
- 📖 **Term definitions** — Team jargon and internal module names get a one-line definition from the exploration; unknown terms are marked *needs clarification*
- ✂️ **Multi-goal splitting** — A draft mixing several goals is split into numbered sub-tasks, each with its own completion check, done and verified one at a time
- 🎨 **Two styles** — Concise mode (~800 chars) for daily use; creative mode fully develops requirements, boundaries, and acceptance criteria
- 🌐 **Keeps your language** — Chinese in, Chinese out; code, paths, and error messages are preserved verbatim
- 🧪 **Verify after coding** — `/hualai:ceshi` turns the latest change, a feature description, or a progress doc into a backend + frontend verification prompt: real interface calls, real browser steps with screenshots
- 🗂️ **Requirements to prototype** — `/hualai:page-prd` turns business requirements into one HTML file: a clickable admin page on the left (HeroUI styles) and an editable requirement spec on the right, plus a one-click implementation prompt for Claude Code / Codex
- 🤖 **Auto-enhance (optional)** — After you send `hualai on`, every message is rewritten by hualai before it runs, no command needed; off by default. Short replies, background-task notifications, and recognized Claude and Codex unattended sessions are skipped
- 🧩 **Codex support** — The same plugin installs in Codex: `$hualai <draft>` for manual enhancement, and auto-enhance once you trust its hook
- 🚀 **Antigravity (`agy`) support** — Ships a native root `plugin.json` and `PreInvocation` hook (`hooks.json` + `hooks/agy-auto.js`), isolated from Claude Code and Codex

### News

* **[2026.12]** The default mode adds only resolved references and background, never tasks, restrictions, or deliverables the user did not ask for (0.5.3)
* **[2026.11]** Skip recognized Codex subagents and non-interactive sessions; skip safely when session source is unknown (0.5.2)
* **[2026.11]** Preserve task intent and stage, bound transcript reads, add `hualai status`, and clarify Codex unattended-session limitations (0.5.1)
* **[2026.11]** 🧩 Codex support; auto-enhance skips background-task notifications, headless sessions such as `claude -p`, and short replies (each CJK character and English word counts 1, under 6 is skipped); the rewrite child skips user settings, measured at about half the tokens and cost; fixed the Windows child failing to find Git Bash and getting Read / Grep / Glob blocked by hooks (0.5.0)
* **[2026.10]** 🗂️ New `/hualai:page-prd`: turns business requirements into a single-file HTML prototype with the page on the left and the requirement spec on the right (0.4.0)
* **[2026.09]** 🐛 The auto-enhance child no longer saves its session, so your session history no longer gets an extra `hualai:hualai` fragment per message (0.3.1)
* **[2026.09]** 🧪 New `/hualai:ceshi`: after coding, generates a backend + frontend verification prompt for the latest change
* **[2026.09]** 💰 Lower usage: manual calls keep the session model and reuse what this session already found; auto-enhance runs on Sonnet and sees the recent conversation
* **[2026.09]** 🔥 Now a Claude Code plugin, with an auto-enhance switch (`hualai on` / `hualai off`, off by default)
* **[2026.09]** 🔥 Clear drafts now skip project exploration — about 3× faster for pure rewrites
* **[2026.09]** 🎉 Added term-definition and multi-goal splitting rules
* **[2026.09]** 🎉 First release: project exploration + codegraph index + three scan modes

---

## Contents

- [Quick Start](#-quick-start)
  - [Installation](#installation)
  - [Upgrade](#upgrade)
  - [Usage](#usage)
  - [Auto-enhance](#auto-enhance)
  - [Verify after coding](#verify-after-coding-hualaiceshi)
  - [Requirement prototypes](#requirement-prototypes-hualaipage-prd)
- [Options](#%EF%B8%8F-options)
- [How It Works](#-how-it-works)
- [Benchmarks](#-benchmarks)
- [Related Projects](#-related-projects)
- [Limitations](#%EF%B8%8F-limitations)
- [License](#-license)
- [Acknowledgements](#-acknowledgements)

---

## 🚀 Quick Start

### Installation

**Let Claude install it (recommended, includes the codegraph dependency)**. Send this in Claude Code:

```text
Install hualai by following https://raw.githubusercontent.com/jiangwanyutao/hualai/main/AGENTS.md
```

**Manual install (Claude Code plugin):**

```bash
claude plugin marketplace add jiangwanyutao/hualai
claude plugin install hualai@hualai
```

> Upgrading from the old install (`git clone` into `~/.claude/skills/hualai`): delete that directory first, or the two copies clash on the same name.
>
> **Requirements:** [Claude Code](https://docs.claude.com/en/docs/claude-code) + Node.js (for the auto-enhance hook). Restart Claude Code after installing, then type `/hualai:hualai`. Optionally install codegraph and index your project to enable index acceleration (if it is missing, hualai adds an install tip at the end of its output):
>
> ```bash
> npm i -g @colbymchenry/codegraph   # 1. install the CLI
> codegraph install --target claude --location global --yes   # 2. wire it into Claude Code, then restart
> codegraph init --index             # 3. build the index in your project root
> ```

### Upgrade

```bash
claude plugin marketplace update hualai
claude plugin update hualai@hualai
```

Then restart Claude Code, or run `/reload-plugins` inside it. You can also use the `/plugin` screen in Claude Code: update the `hualai` marketplace under Marketplaces, then update the plugin under Installed.

If the hualai `Version` in `claude plugin list` matches the repo's [`plugin.json`](.claude-plugin/plugin.json), you are on the latest version.

### Using it in Codex

Codex reads this repo's Claude plugin layout (`.claude-plugin/`, `skills/`, `hooks/hooks.json`) directly:

```bash
codex plugin marketplace add jiangwanyutao/hualai
codex plugin add hualai@hualai
```

- Manual: type `$hualai fix the login button, the color is too pale` in Codex. `--creative`, `--grep` and `--no-scan` go before the draft, same as in Claude Code.
- Auto-enhance: Codex runs plugin hooks only after you review and trust them. After installing, open `/hooks` in Codex, trust hualai's `UserPromptSubmit` hook, then send `hualai on`. The switch file is shared with Claude Code.
- In Codex the rewrite runs in a `codex exec` child (read-only sandbox, no saved session, hooks and plugins off so it never re-triggers hualai) with the model you configured in Codex.

### Using it in Antigravity (`agy`)

The repo root ships a native Antigravity manifest (`plugin.json`) and a separate `PreInvocation` hook (`hooks.json` + `hooks/agy-auto.js`), completely isolated from Claude Code and Codex (`.claude-plugin/`, `hooks/hooks.json`, `hooks/auto.js` stay untouched):

```bash
agy plugin install /path/to/hualai   # install from local checkout (or plugin source)
agy plugin list                      # confirm hualai shows 3 skills, 1 hook
```

- Auto-enhance: shares `~/.claude/hualai-auto-on` with Claude Code and Codex. Send `hualai on`, `hualai off`, or `hualai status` as plain messages (intercepted via `terminationBehavior: "terminate"`, never sent to the model). Start a new session or restart Antigravity after installing.
- Triggering & deduplication: runs only at the start of a turn (`invocationNum === 0`) for explicit human inputs (`USER_EXPLICIT`), skipping subagents, background-task wakeups, already-processed `step_index` records, short replies (under 6 units), and its own rewrite child.
- Rewrite child: runs isolated read-only `agy --no-server --mode plan --disable-slash-commands --effort low -p ...` by default. Optional environment variables:
  - `HUALAI_AGY_BACKEND`: rewrite backend, `agy` (default), `codex`, or `claude`
  - `HUALAI_AGY_EFFORT`: reasoning effort, default `low` (`default` omits the flag)
  - `HUALAI_AGY_MODEL`: optional model override for rewrites
  - `HUALAI_AGY_USE_SERVER=1`: attach to shared `agy server` instead of `--no-server`
  - `HUALAI_AGY_BIN`: custom `agy` binary path; `HUALAI_AUTO_SKIP=1` skips auto-enhance in a specific process
- On failure it fails open, displays the error to you, and continues with your original message.

### Usage

```text
/hualai:hualai the login button on the login page looks too faint, fix it
/hualai:hualai --creative build a pomodoro timer web page
/hualai:hualai --grep improve timeout handling in the model inference API
/hualai:hualai --no-scan write my weekly report
```

#### 🗣️ Example Output

Draft: `the login button on the login page looks too faint, fix it`

```text
Make the "Login" button on the login page darker and more prominent.

Project context:
- Frontend web/ (Vue 3 + TypeScript + Element Plus)
- Button: src/views/login/LoginForm.vue:106, class login-btn
- The color actually comes from the global !important gradient in src/styles/login.scss:311
- login-btn is also used in MobileLogin.vue:36, so changing the global style affects it too

Requirements:
1. Confirm why it looks faint before changing anything...
```


### Auto-enhance

Off by default. Send these in Claude Code as plain messages (no slash):

```text
hualai on    # on: every message is first rewritten by hualai; the result is shown to you, injected into the session, then carried out
hualai off   # off
hualai status # show the switch state
```

- The switch applies to all sessions; its state is the file `~/.claude/hualai-auto-on` (present = on). These two messages are intercepted and never reach the model.
- Not rewritten: replies under 6 units, where each CJK character and each English word counts 1 ("ok", "go on", 「继续」), `/` commands, 「照上面的提示词执行」, and background-task notifications.
- Claude `claude -p`, Agent SDK and hualai's own child are skipped. Codex `exec` and subagents are skipped based on transcript session metadata. Missing or unknown metadata also skips enhancement, including in some interactive sessions; transcript format is not a stable API. For monitors using an interactive CLI source, set `HUALAI_AUTO_SKIP=1` or run with `--disable hooks` without changing the global switch.
- On Windows the child is pointed at Git Bash (`CLAUDE_CODE_GIT_BASH_PATH`, kept if you already set it), so it never falls back to running hooks in PowerShell, where bash-style hook commands fail and block Read, Grep and Glob.
- The rewrite runs in a separate `claude -p` child process (Sonnet). The child skips user settings (other plugins and hooks), loads hualai straight from the plugin directory, keeps only codegraph from MCP, and still passes your `apiKeyHelper`; measured, each rewrite costs about half the tokens and money of a child that loads all user settings. It adds 20–30s and one extra call per message; on failure the original message runs and you are told why. The child does not save its session (`--no-session-persistence`), so it never shows up in your session history; 0.3.0 and earlier left a fragment session starting with `hualai:hualai` per message, which you can delete after upgrading.
- The child receives up to ~6,000 characters of conversation text (no tool calls); do not include sensitive information you do not want sent to the model. Only the last 1 MiB of transcript is scanned, so oversized lines or older context may be omitted.
- In a long session, manual `/hualai:hualai` is cheaper: it runs inside the current session and reuses its context.
- If the enhanced prompt conflicts with your own words, your words win.

### Verify after coding (/hualai:ceshi)

Run it after finishing a feature, with what to test on the same line: the latest change, a commit range, a feature description, or a progress document. hualai finds the interfaces and pages involved (read-only) and outputs a verification prompt that makes Claude test the backend and frontend for real:

```text
/hualai:ceshi                       # uncommitted changes; the last commit if the tree is clean
/hualai:ceshi HEAD~3                # the last 3 commits
/hualai:ceshi a1b2c3 frontend only  # a specific commit, plus an optional note
/hualai:ceshi job list status filter  # a feature description: skips git and finds the feature in the code
/hualai:ceshi docs/progress.md      # a progress doc: only items marked done ([x] / ✅ / Done), one block each, up to 5
```

The generated prompt contains:

- **Interfaces**: method, path, and code location for each, with one normal input and at least one abnormal input; each must be called for real, with the status code and response body pasted
- **Pages**: route and code location for each, the user steps that exercise the change plus one edge case; each must be walked in a real browser with screenshots, console errors, and request results checked
- **How to run**: the project's actual start and test commands
- **Result table**: pass / fail / not tested with evidence for each item; a skipped check is not a pass, and failures are reported before anything is changed

`/hualai:ceshi` itself is read-only and only writes the prompt; it never calls an interface or opens a browser. If only docs changed, it tells you there is nothing to verify at runtime.

### Requirement prototypes (/hualai:page-prd)

Turns business requirements into one HTML file you can open by double-clicking: a clickable admin-page prototype on the left, and that menu's requirement spec on the right (overview, permission table, and for each feature its interaction, field table, and business rules), editable in the browser. All menus of one system live in the same file, and later requirements are added to it by default.

```text
/hualai:page-prd Build a customer-management prototype for the CRM: list, create, edit, detail
/hualai:page-prd Add an order-management menu to the prototype
/hualai:page-prd prototypes/crm/CRM-原型-20261022-153000.html   # merge the spec you edited and exported in the browser back into the prototype
/hualai:page-prd Fill in the sales manager role in the customer list permission table
/hualai:page-prd Export the prototype's requirement spec as Markdown
```

- Prototypes go to `prototypes/<system>/index.html` under the current directory; if that folder does not exist, it asks where to put them first
- Only features named in the requirements are drawn; anything the requirements leave out (permissions, data scope, status flow) stays blank in the spec for you to fill
- Pages use the official HeroUI styles and lucide icons; HeroUI, Tailwind, and Vue load from a CDN (icons work offline)
- After editing the spec in the browser, click "导出 HTML" and hand the exported file to `/hualai:page-prd` to merge it back
- The "导出给 AI" button on the prototype's toolbar writes an implementation prompt: only what the spec says, blanks marked as needing confirmation; copy it or download the `.md` for Claude Code / Codex
- Merging, editing the spec, and Markdown export run the skill's bundled Node scripts, so Node.js is required

You can also skip the command and just say "draw a prototype for XX" or "merge my edited spec back"; Claude picks the skill up automatically. It is not used for pure visual design, polishing an existing interface, or building a website or landing page.

---

## ⚙️ Options

Flags can be combined and placed before the draft in any order.

| Flag | Effect |
|---|---|
| (default) | **Concise mode**, ~800 chars + project context |
| `--creative` | **Creative mode**, fully develops requirements, boundaries, and acceptance criteria |
| (default scan `auto`) | Skips exploration for clear drafts; otherwise uses the codegraph index if present, else Grep |
| `--grep` | Force Grep / Glob / Read exploration (even for clear drafts) |
| `--no-scan` | No exploration, pure rewrite, fastest (`--grep` wins if both are given) |

---

## 📖 How It Works

```text
draft ─→ parse flags ─→ is it clear?
                         ├─ yes ────────────────────────────────┐
                         └─ no ─→ codegraph_status               │
                                   ├─ indexed → codegraph_context
                                   └─ no index → Grep / Glob     │
                                          ↓                      │
                          project-wide Grep of class / identifier │
                          (global overrides + shared usages)     │
                                          ↓                      ↓
                  rewrite: project context + term definitions + sub-tasks + completion checks
```

- Exploration uses read-only tools only (Read / Glob / Grep / codegraph in Claude Code; codegraph and read-only commands like `rg` and `cat` in Codex) and finishes within ~6 calls; files this session already looked at are reused, not re-explored.
- Keeps the draft's intent and task stage: it won't turn "implement" into "plan only", or "analyze first" into "just change it".

---

## 📊 Benchmarks

<details>
<summary><b>Time and tool calls by scan mode (click to expand)</b></summary>

Environment: a mid-to-large Vue 3 + Spring Boot project (~9,800 files), Claude Code headless mode `claude -p`.

| Draft | Scan mode | Tool calls | Time |
|---|---|---|---|
| Write this week's work report | auto (clear, skipped) | 0 | 16s |
| Change #3b82f6 to #2563eb on line 312 of login.scss, nothing else | auto (clear, skipped) | 0 | 12s |
| The login button on the login page looks too faint | auto (codegraph) | 10 | 41s |
| The login button on the login page looks too faint | `--grep` | 9 | 42s |
| The login button on the login page looks too faint | `--no-scan` | 0 | 15s |

</details>

<details>
<summary><b>Where the anti-hallucination rules came from (click to expand)</b></summary>

| Problem | Fix |
|---|---|
| Only checked component styles, missed a global `!important` override | After finding the target, Grep its class / identifier project-wide |
| Claimed "file X doesn't use this class" without checking | Negative claims must come from a real Grep result, otherwise marked *unconfirmed* |
| "Use codegraph if indexed" was skipped by the model | Made it a hard step: the first codegraph call must be `codegraph_status` |

</details>

---

## 🌟 Related Projects

| Project | Description |
|---|---|
| [**zcode-plus**](https://github.com/Llliao1113/zcode-plus) | One-click prompt enhancement for the ZCode desktop app (CDP injection); source of this project's rewrite templates |
| [**claude-code-prompt-improver**](https://github.com/severity1/claude-code-prompt-improver) | Hook + Skill that checks prompt clarity automatically, researching and asking questions when vague |
| [**prompt-improver**](https://github.com/ndpvt-web/prompt-improver) | Clarifies assumptions through questions before rewriting; includes a first-principles mode |
| [**flowkit**](https://github.com/FrizzleFur/flowkit) | AI workflow orchestration toolkit; its prompt module inspired the term-definition and multi-goal splitting rules |
| [**codegraph**](https://www.npmjs.com/package/@colbymchenry/codegraph) | Code knowledge graph MCP; the optional index backend for this project |

---

## ⚠️ Limitations

- Model output varies; the same draft may produce slightly different results across runs, so review before sending.
- Exploration takes 30–50 seconds; use `--no-scan` if you only want wording polished.
- For CSS class names and style overrides, codegraph is not faster than Grep; it shines on backend call-chain queries.
- No need to copy the result: just reply "run the prompt above". Copy it only if you want to edit it first.
- Auto-enhance works in Claude Code, Codex (both via `UserPromptSubmit`), and Antigravity (via root `hooks.json` `PreInvocation`); other coding tools are not supported. Codex and Antigravity session detection relies on unstable transcript formats. Subagent, `exec`, and wakeup skipping has been tested against local session samples and unit tests, not every runtime; monitors with an interactive CLI source need an explicit opt-out. macOS has not been tested on a real machine.
- The Claude Code rewrite child skips user settings, so hooks from your user settings (e.g. a guard that blocks reading secret files) do not run inside it.
- In Claude Code, read-only is enforced by the prompt: `allowed-tools` only pre-approves tools and does not block others, so take care in permission-bypass modes. Codex's auto-enhance child runs in a read-only sandbox.

---

## 📄 License

Released under the [MIT](LICENSE) License. Parts of the rewrite templates are ported from zcode-plus (MIT, Copyright (c) 2026 Llliao1113).

## 🙏 Acknowledgements

- [zcode-plus](https://github.com/Llliao1113/zcode-plus) for the concise / creative enhancement templates
- [flowkit](https://github.com/FrizzleFur/flowkit) whose prompt module inspired term completion and single-task splitting
- [codegraph](https://www.npmjs.com/package/@colbymchenry/codegraph) for code indexing

## ⭐ Star History

[![Star History Chart](https://api.star-history.com/svg?repos=jiangwanyutao/hualai&type=Date)](https://star-history.com/#jiangwanyutao/hualai&Date)
