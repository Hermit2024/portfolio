# DSH GitHub Publish

> 在 DeepSeek Harness 的 Web 界面里，一键把工作区项目发布到 GitHub：环境检查、设备码授权、提交推送、创建仓库、开启 GitHub Pages。

[在线介绍页](https://tianqiqwq.github.io/dsh-github-publish/) · [快速开始](#快速开始) · [agent 工具](#agent-工具) · [配置](#配置)

![platform](https://img.shields.io/badge/platform-Windows-1f6feb)
![harness](https://img.shields.io/badge/DeepSeek%20Harness-plugin-2ea043)
![runtime](https://img.shields.io/badge/runtime-Node%20%2B%20React-339933)

**这个仓库本身就是用它自己发布的**：面板负责推送与 Pages，介绍页和这份 README 由 agent 在对话里按项目编写。

---

## 它能做什么

- **一键发布**：侧边栏「GitHub 发布」面板里选项目、点发布，自动完成 `git add -A`、提交、建仓、推送。
- **按需授权**：复用 GitHub CLI 的系统凭据；只有 gh 明确报告未登录时才发起设备码授权，联网波动不会误弹授权页。
- **自动托管**：检测到根目录 `index.html` 或 `docs/index.html` 时，发布后自动开启/更新 GitHub Pages，并把仓库 Website 字段写成 Pages 地址。
- **发布前检查**：大文件、敏感文件名、缺 `.gitignore`、非当前账号远端、同名仓库等都会先提示，确认后才继续。
- **agent 也能用**：`github_publish` 工具与面板共用同一发布引擎；工具发布前会走 Harness 的 approval。
- **不碰你的 token**：授权与 push 全部交给 gh 的系统凭据，插件不保存 token；代理只通过环境变量和逐命令参数传入。

## 快速开始

前置条件：

- DeepSeek Harness（桌面版或 Web 版，带 Plugins / Connection）
- GitHub CLI `gh`（2.103+ 测试通过）与 `git`
- 如果直连 GitHub 超时，需要一个可用的 HTTP 代理

安装：

```bash
# 1. 把仓库放到你的 DSH 工作区（任意目录）
git clone https://github.com/tianqiQWQ/dsh-github-publish.git

# 2. 在 Harness 的 Plugins → Add plugin → 本地目录 选择该目录
#    也可以让 agent 用 plugin_manager install_bundle 安装
```

安装后侧边栏会出现 GitHub 图标；打开面板即可看到环境状态与项目列表。

如果便携版 gh/git 不在 PATH 中，编辑本仓库的 `cordis.patch.yml`：

```yaml
- insert:
    - id: github-publish
      name: '@local/dsh-github-publish'
      config:
        ghPath: 'C:/path/to/gh.exe'
        gitPath: 'C:/path/to/git/cmd/git.exe'
        proxy: 'http://127.0.0.1:7897'
        defaultVisibility: public
        defaultPages: true
```

也可以在自己的 profile `cordis.patch.yml` 中按 id `github-publish` 覆盖同样的字段。

## 使用

1. 点侧边栏的 GitHub 图标，打开「GitHub 发布」面板。
2. 选择项目（默认选中工作区里最近修改的项目，可浏览其他目录）。
3. 确认仓库名、可见性、描述、提交信息；按需勾选「发布后启用 GitHub Pages」。
4. 点「发布到 GitHub」：
   - 需要授权时浏览器自动打开，验证码复制到剪贴板并显示在面板里；
   - 完成后自动继续提交、建仓、推送、开启 Pages；
   - 运行中可以随时取消。
5. 成功后面板显示仓库链接和 Pages 链接。

已有远端仓库的项目会直接提交并推送；远端不存在时自动创建；同名仓库已存在时可选择“推送到已有仓库”或改名。

### 介绍页与 README

插件**不会自动编写**项目内容。需要“量身定制”的介绍页时，先让 agent 读取项目并写好 `README.md`、`index.html` 等文件，确认后再点发布。这样内容质量和项目匹配度都由模型保证，插件只做可靠的机械动作。

## GitHub Pages

- 源自动检测：根目录 `index.html` → `main:/`；否则 `docs/index.html` → `main:/docs`。
- 发布成功后调用 Pages API 开启或更新站点；仓库 Website 字段为空或已指向该站点时才写入，不会覆盖自定义主页。
- 地址格式：`https://<账号>.github.io/<仓库>/`（`<账号>.github.io` 仓库为根地址）。
- Pages 步骤失败不会回滚已经成功的推送：面板显示失败原因，代码仍已发布。
- 私有仓库的 Pages 需要 GitHub 付费套餐；免费账号会收到明确失败提示。

## Agent 工具

```text
github_publish
  action: status | inspect | publish | cancel
  path?: string
  repoName?: string
  visibility?: 'public' | 'private'
  description?: string
  commitMessage?: string
  branch?: string
  useExisting?: boolean
  pages?: boolean
  confirmWarnings?: boolean
  confirmForeignRemote?: boolean
```

示例说法：

- “看看 GitHub 发布环境是否正常”
- “检查一下 `five-stage-gen` 发布前有没有问题”
- “把 `five-stage-gen` 发布到 GitHub，并开 Pages”
- “取消当前发布”

`publish` 会在执行前调用 Harness 的 approval 服务；审批不可用时工具拒绝发布。

## 配置

| 键 | 默认 | 说明 |
|---|---|---|
| `ghPath` | 作者机器的便携版路径 | gh 可执行文件；为空则尝试 PATH |
| `gitPath` | 作者机器的便携版路径 | git 可执行文件；为空则尝试 PATH |
| `proxy` | `http://127.0.0.1:7897` | 注入 gh/git 的代理；为空时使用环境变量 |
| `defaultVisibility` | `public` | 新仓库默认可见性 |
| `defaultPages` | `true` | 默认开启 GitHub Pages |
| `defaultBranch` | `main` | 新仓库默认分支 |
| `allowedRoots` | `[]` | 工作区之外额外允许发布的根目录 |
| `ghAuthScopes` | `repo,read:org,gist,workflow` | 授权时请求的 scopes |
| `warnFileBytes` | 50 MB | 单文件警告阈值 |
| `blockFileBytes` | 95 MB | 单文件强提醒阈值（GitHub 上限 100 MB） |
| `warnTotalBytes` | 250 MB | 提交总体积警告阈值 |
| `warnFileCount` | 5000 | 改动文件数警告阈值 |
| `scanLimit` | 40 | 面板列出的项目数上限 |
| `logLimit` | 200 | 任务日志保留行数 |
| `identityName` / `identityEmail` | 空 | 缺少提交身份时的兜底值；为空时用 gh 账号生成 noreply 地址 |

## 安全与边界

- 浏览器请求全部走 Harness Connection 的认证 Fetch 路由（同源 cookie + Host/Origin 校验），不额外开放 Web 端口。
- 只允许发布已注册工作区内的目录；位于其他 Git 仓库内部的目录会被拒绝。
- 推送前检查远端 owner：非当前账号的远端需要显式确认；非 GitHub 远端直接拒绝。
- 代理通过环境变量和 `git -c http.proxy=...` 逐命令传入，不写入 `.git/config`；缺少提交身份时才写 repo-local `user.name`/`user.email`。
- 不做 `force push`、不删除仓库、不处理 Git LFS。
- 插件不读取、不记录、不返回 GitHub token。

## 原理

```text
Client（侧边栏图标 + 发布面板）
   │  same-origin fetch（Cookie 认证）
   ▼
Host：Connection 精确 Fetch 路由
   ├─ /api/github-publish/state
   ├─ /api/github-publish/inspect
   ├─ /api/github-publish/start
   ├─ /api/github-publish/authorize
   └─ /api/github-publish/cancel
   ▼
Publisher 状态机（lib/publisher.js）
   ├─ 环境探测 / 项目扫描 / 风险检查
   ├─ gh auth login / refresh（设备码）
   ├─ git init / add / commit / push
   ├─ gh repo create
   └─ GitHub Pages API
```

- Host 插件：`index.js` + `lib/commands.js` + `lib/publisher.js`
- Client 插件：`client.js`（React，无构建步骤，注册 `sidebar.panellist` 与 `main` 槽位）
- 一个发布任务同一时刻只运行一个；页面刷新后仍能继续查看宿主内存里的任务状态。
- 仓库创建优先走 REST（`POST /user/repos`），失败回退 `gh repo create`（GraphQL），避免单一端点故障阻断发布。

## 开发

```bash
# 语法检查（需要 Node 20+）
node --check index.js
node --check client.js
node --check lib/commands.js
node --check lib/publisher.js

# 只读自检：真实探测 gh/git、扫描工作区、检查一个项目
node tools/selftest.mjs "C:/path/to/project"
```

`tools/selftest.mjs` 用 Node 的 `child_process` 和一个 stub 的 Cordis subprocess 服务运行发布引擎，不会修改项目或推送。

目录：

| 文件 | 作用 |
|---|---|
| `index.js` | Host 插件：Connection Fetch 路由、`github_publish` 工具、approval |
| `lib/publisher.js` | 发布状态机：扫描、检查、授权、提交、建仓、推送、Pages、取消 |
| `lib/commands.js` | 可执行文件探测、gh/git 调用、输出解析、代理、授权命令 |
| `client.js` | 侧边栏入口与发布面板 |
| `locale/*.json`、`icon.svg` | 插件管理页的标题、描述与图标 |
| `tools/selftest.mjs` | 只读本地自检 |

## 已知限制

- 默认配置面向作者的 Windows + 便携版 gh/git；其他平台把 `ghPath`/`gitPath` 留空并确保在 PATH 即可。
- 一个 Host 同时只运行一个发布任务。
- 全新仓库创建、Pages 首次构建需要 GitHub 侧异步完成，通常一分钟内可访问。
- 私有仓库 Pages 受 GitHub 套餐限制。
- SSH 远端只做一次性 HTTPS 推送，不会改写 `origin`。
- 本仓库用于个人工作流，暂未指定开源许可证。
