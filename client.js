window.__ModuleLoader__.load({
  id: '@local/dsh-github-publish',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    let pluginCtx = null
    let activeT = (key) => key

    const ZH = {
      panelTitle: 'GitHub 发布',
      subtitle: '选择项目，一键提交、建仓并推送到 GitHub',
      refresh: '重新检测',
      envTitle: '环境',
      envGh: 'gh',
      envGit: 'git',
      envProxy: '代理',
      envAuth: 'GitHub 账号',
      envCredential: 'git 凭据',
      envNoProxy: '未配置代理',
      envAuthNeeded: '需要授权',
      envAuthScope: '缺少 repo scope',
      envAuthUnverified: '登录状态未验证',
      authorize: '重新授权',
      projectTitle: '选择项目',
      projectHint: '工作区里最近修改的项目',
      browse: '浏览其他目录…',
      browseUnavailable: '当前界面不支持目录选择',
      projectRepo: 'Git 仓库',
      projectNew: '新项目',
      noProjects: '工作区里没有找到项目目录',
      loading: '加载中…',
      loadingInspect: '正在检查项目…',
      buildTitle: '发布设置',
      repoName: '仓库名',
      visibility: '可见性',
      visibilityPublic: '公开',
      visibilityPrivate: '私有',
      description: '仓库描述',
      commitMessage: '提交信息',
      branch: '分支',
      advanced: '更多选项',
      pagesEnable: '发布后启用 GitHub Pages',
      pagesSource: '发布源',
      pagesNotEligible: '没有根目录 index.html 或 docs/index.html，无法开启 Pages',
      pagesLabel: 'Pages',
      pagesBuilt: '已上线',
      pagesBuilding: '构建中，通常 1 分钟内可访问',
      pagesErrored: '构建状态异常，请稍后打开确认',
      pagesFailed: 'Pages 开启失败',
      contentHint: '介绍页由 agent 在对话中按项目生成：先让 agent 写好 README / index.html，再回来发布。',
      start: '发布到 GitHub',
      starting: '正在发布…',
      cancel: '取消发布',
      cancelling: '正在取消…',
      authTitle: 'GitHub 授权',
      authWaiting: '浏览器已打开；验证码已复制到剪贴板，请在浏览器中粘贴并确认授权。',
      authCodeWaiting: '正在等待验证码…',
      authCode: '验证码',
      authOpen: '打开授权页',
      authCopy: '复制验证码',
      authCopied: '已复制',
      authAccount: '账号',
      warnTitle: '发布前请确认',
      warnConfirm: '仍然发布',
      warnCancel: '返回修改',
      repoExistsTitle: '同名仓库已存在',
      repoExistsPush: '推送到已有仓库',
      repoExistsNew: '换一个仓库名',
      stepsTitle: '进度',
      logs: '日志',
      showLogs: '查看日志',
      hideLogs: '收起日志',
      success: '发布成功',
      successHint: '仓库已更新：',
      authDone: 'GitHub 授权已完成',
      openRepo: '打开仓库',
      copyUrl: '复制链接',
      again: '再发布一个',
      failed: '发布失败',
      cancelled: '已取消发布',
      retry: '重试',
      noChanges: '没有新改动，仓库已是最新',
      pageUnavailable: '请在 Harness Web 界面中使用本面板',
      copyFailed: '复制失败，请手动选择验证码',
      connError: '无法连接发布服务，请刷新页面或重启应用',
      status_running: '进行中',
      status_succeeded: '已完成',
      status_failed: '失败',
      status_cancelled: '已取消',
      status_idle: '空闲',
      step_env: '检查环境',
      step_auth: 'GitHub 授权',
      step_prepare: '准备本地仓库',
      step_commit: '提交改动',
      step_create_repo: '创建 GitHub 仓库',
      step_push: '推送',
      step_pages: 'GitHub Pages',
      step_done: '完成',
      status_pending: '等待',
      status_running_step: '进行中',
      status_done: '完成',
      status_skipped: '跳过',
      status_failed_step: '失败',
      warn_LARGE_FILE: '大文件：{path}（{size}）',
      warn_BLOCKING_FILE: '超大文件（接近 GitHub 上限）：{path}（{size}）',
      warn_SENSITIVE_FILE: '可能包含敏感信息：{path}',
      warn_MANY_FILES: '改动文件较多：{count} 个',
      warn_BIG_TOTAL: '本次提交体积较大：{size}',
      warn_NO_GITIGNORE: '没有 .gitignore，以下目录可能被提交：{names}',
      warn_MISSING_WORKFLOW_SCOPE: '包含 .github/workflows，但当前 token 缺少 workflow scope',
      warn_REPO_EXISTS: '仓库 {owner}/{repo} 已存在',
      warn_FOREIGN_REMOTE: '远端仓库属于 {owner}，与当前账号不同',
      warn_NON_GITHUB_REMOTE: '远端不是 GitHub 地址：{url}',
      warn_SSH_REMOTE: '远端是 SSH 地址，本次会改用 HTTPS 推送',
      warn_AUTH_REQUIRED: '尚未登录 GitHub，发布时会先打开授权页',
      warn_EMPTY_PROJECT: '目录为空，没有可提交的文件',
      warn_DETACHED_HEAD: '仓库处于 detached HEAD，无法确定分支',
      err_GH_MISSING: '未找到 gh 可执行文件',
      err_GIT_MISSING: '未找到 git 可执行文件',
      err_AUTH_FAILED: 'GitHub 授权失败',
      err_AUTH_UNKNOWN: '无法确认 GitHub 登录状态',
      err_GH_API_FAILED: '读取 GitHub 账号失败',
      err_SPAWN_FAILED: '无法启动 gh/git',
      err_GIT_HELPER_FAILED: '配置 git 凭据助手失败',
      err_GIT_INIT_FAILED: 'git init 失败',
      err_GIT_COMMIT_FAILED: '提交失败',
      err_GIT_ADD_FAILED: 'git add 失败',
      err_REPO_CREATE_FAILED: '创建仓库失败',
      err_REPO_EXISTS: '仓库已存在',
      err_REPO_NOT_FOUND: '仓库不存在',
      err_REMOTE_ADD_FAILED: '添加远端失败',
      err_PUSH_AUTH: '推送鉴权失败，请重新授权或检查 git 凭据助手',
      err_PUSH_NETWORK: '推送网络失败，请检查代理设置',
      err_PUSH_LARGE_FILE: '推送被拒绝：文件超过 GitHub 限制',
      err_PUSH_SCOPE: '推送被拒绝：token 缺少 workflow scope',
      err_PUSH_RULE: '推送被拒绝：仓库规则限制',
      err_PUSH_FAILED: '推送失败',
      err_PAGES_FAILED: '开启 GitHub Pages 失败',
      err_PAGES_NO_INDEX: '仓库中没有已提交的 index.html 或 docs/index.html',
      err_PAGES_NOT_ELIGIBLE: '项目没有可托管的 index.html',
      err_PATH_NOT_ALLOWED: '目录不在允许的工作区内',
      err_PATH_NOT_FOUND: '目录不存在',
      err_NESTED_REPO: '目录位于另一个 Git 仓库内',
      err_BUSY: '已有发布任务正在运行',
      err_INVALID_REPO_NAME: '仓库名不合法',
      err_INVALID_BRANCH: '分支名不合法',
      err_APPROVAL_UNAVAILABLE: '审批服务不可用',
      err_NOT_APPROVED: '发布未获批准',
      err_INTERNAL: '内部错误',
      err_HTTP_ERROR: '请求失败',
      err_CONNECTION: '无法连接发布服务',
    }

    const EN = {
      panelTitle: 'GitHub Publish',
      subtitle: 'Pick a project and publish it to GitHub in one action',
      refresh: 'Refresh',
      envTitle: 'Environment',
      envGh: 'gh',
      envGit: 'git',
      envProxy: 'Proxy',
      envAuth: 'GitHub account',
      envCredential: 'git credential',
      envNoProxy: 'Not configured',
      envAuthNeeded: 'Sign-in required',
      envAuthScope: 'Missing repo scope',
      envAuthUnverified: 'Sign-in not verified',
      projectTitle: 'Project',
      projectHint: 'Recently modified projects in your workspaces',
      browse: 'Browse another directory…',
      browseUnavailable: 'Directory picking is unavailable in this surface',
      projectRepo: 'Git repository',
      projectNew: 'New project',
      noProjects: 'No project directories found in the workspaces',
      loading: 'Loading…',
      loadingInspect: 'Inspecting project…',
      buildTitle: 'Publish settings',
      repoName: 'Repository name',
      visibility: 'Visibility',
      visibilityPublic: 'Public',
      visibilityPrivate: 'Private',
      description: 'Description',
      commitMessage: 'Commit message',
      branch: 'Branch',
      advanced: 'More options',
      pagesEnable: 'Enable GitHub Pages after publishing',
      pagesSource: 'Source',
      pagesNotEligible: 'No index.html at the root or under docs/, so Pages cannot be enabled',
      pagesLabel: 'Pages',
      pagesBuilt: 'Live',
      pagesBuilding: 'Building; usually reachable within a minute',
      pagesErrored: 'Build status errored; open the site to confirm',
      pagesFailed: 'Enabling Pages failed',
      contentHint: 'README/landing content is generated per project by the agent in chat; write it first, then publish here.',
      start: 'Publish to GitHub',
      starting: 'Publishing…',
      cancel: 'Cancel publish',
      cancelling: 'Cancelling…',
      authTitle: 'GitHub authorization',
      authWaiting: 'The browser has opened. The one-time code is on your clipboard; paste it and authorize.',
      authCodeWaiting: 'Waiting for the one-time code…',
      authCode: 'Code',
      authOpen: 'Open authorization page',
      authCopy: 'Copy code',
      authCopied: 'Copied',
      authAccount: 'Account',
      authDone: 'GitHub authorization completed',
      authorize: 'Re-authorize',
      warnTitle: 'Review before publishing',
      warnConfirm: 'Publish anyway',
      warnCancel: 'Go back',
      repoExistsTitle: 'A repository with this name already exists',
      repoExistsPush: 'Push to the existing repository',
      repoExistsNew: 'Use another repository name',
      stepsTitle: 'Progress',
      logs: 'Log',
      showLogs: 'Show log',
      hideLogs: 'Hide log',
      success: 'Published',
      successHint: 'Repository updated:',
      openRepo: 'Open repository',
      copyUrl: 'Copy link',
      again: 'Publish another',
      failed: 'Publish failed',
      cancelled: 'Publish cancelled',
      retry: 'Retry',
      noChanges: 'Nothing new to commit; the repository is up to date',
      pageUnavailable: 'Use this panel in the Harness Web UI',
      copyFailed: 'Copy failed; select the code manually',
      connError: 'Cannot reach the publish service; refresh the page or restart the app',
      status_running: 'Running',
      status_succeeded: 'Completed',
      status_failed: 'Failed',
      status_cancelled: 'Cancelled',
      status_idle: 'Idle',
      step_env: 'Check environment',
      step_auth: 'GitHub authorization',
      step_prepare: 'Prepare local repository',
      step_commit: 'Commit changes',
      step_create_repo: 'Create GitHub repository',
      step_push: 'Push',
      step_pages: 'GitHub Pages',
      step_done: 'Done',
      status_pending: 'pending',
      status_running_step: 'running',
      status_done: 'done',
      status_skipped: 'skipped',
      status_failed_step: 'failed',
      warn_LARGE_FILE: 'Large file: {path} ({size})',
      warn_BLOCKING_FILE: 'File close to the GitHub limit: {path} ({size})',
      warn_SENSITIVE_FILE: 'Possible secret file: {path}',
      warn_MANY_FILES: 'Many changed files: {count}',
      warn_BIG_TOTAL: 'This commit is large: {size}',
      warn_NO_GITIGNORE: 'No .gitignore; these directories may be committed: {names}',
      warn_MISSING_WORKFLOW_SCOPE: 'The project has .github/workflows but the token lacks the workflow scope',
      warn_REPO_EXISTS: 'Repository {owner}/{repo} already exists',
      warn_FOREIGN_REMOTE: 'The remote belongs to {owner}, not the current account',
      warn_NON_GITHUB_REMOTE: 'The remote is not a GitHub URL: {url}',
      warn_SSH_REMOTE: 'The remote is an SSH URL; this publish will use HTTPS without changing origin',
      warn_AUTH_REQUIRED: 'Not signed in to GitHub; publishing will open the authorization page first',
      warn_EMPTY_PROJECT: 'The directory is empty',
      warn_DETACHED_HEAD: 'The repository is in detached HEAD state',
      err_GH_MISSING: 'gh executable not found',
      err_GIT_MISSING: 'git executable not found',
      err_AUTH_FAILED: 'GitHub authorization failed',
      err_AUTH_UNKNOWN: 'Cannot determine the GitHub sign-in state',
      err_GH_API_FAILED: 'Reading the GitHub account failed',
      err_SPAWN_FAILED: 'Cannot start gh/git',
      err_GIT_HELPER_FAILED: 'Configuring the git credential helper failed',
      err_GIT_INIT_FAILED: 'git init failed',
      err_GIT_COMMIT_FAILED: 'Commit failed',
      err_GIT_ADD_FAILED: 'git add failed',
      err_REPO_CREATE_FAILED: 'Creating the repository failed',
      err_REPO_EXISTS: 'Repository already exists',
      err_REPO_NOT_FOUND: 'Repository not found',
      err_REMOTE_ADD_FAILED: 'Adding the remote failed',
      err_PUSH_AUTH: 'Push authentication failed; re-authorize or check the git credential helper',
      err_PUSH_NETWORK: 'Push network failure; check the proxy',
      err_PUSH_LARGE_FILE: 'Push rejected: a file exceeds the GitHub limit',
      err_PUSH_SCOPE: 'Push rejected: the token lacks the workflow scope',
      err_PUSH_RULE: 'Push rejected by a repository rule',
      err_PUSH_FAILED: 'Push failed',
      err_PAGES_FAILED: 'Enabling GitHub Pages failed',
      err_PAGES_NO_INDEX: 'No committed index.html or docs/index.html in the repository',
      err_PAGES_NOT_ELIGIBLE: 'The project has no index.html to host',
      err_PATH_NOT_ALLOWED: 'The directory is outside the allowed workspaces',
      err_PATH_NOT_FOUND: 'Directory not found',
      err_NESTED_REPO: 'The directory is inside another Git repository',
      err_BUSY: 'Another publish task is already running',
      err_INVALID_REPO_NAME: 'Invalid repository name',
      err_INVALID_BRANCH: 'Invalid branch name',
      err_APPROVAL_UNAVAILABLE: 'The approval service is unavailable',
      err_NOT_APPROVED: 'Publish was not approved',
      err_INTERNAL: 'Internal error',
      err_HTTP_ERROR: 'Request failed',
      err_CONNECTION: 'Cannot reach the publish service',
    }

    const STEP_GLYPH = {
      pending: '○',
      running: '◌',
      done: '✓',
      skipped: '–',
      failed: '✕',
    }

    const CSS = `
.ghp-root{height:100%;overflow:auto;padding:28px 32px 72px;box-sizing:border-box;color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.55}
.ghp-shell{max-width:980px;margin:0 auto;display:flex;flex-direction:column;gap:16px}
.ghp-header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}
.ghp-brand{display:flex;gap:12px;align-items:center;min-width:0}
.ghp-logo{display:flex;align-items:center;justify-content:center;width:40px;height:40px;flex:0 0 40px;border-radius:12px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-brand-primary);border:1px solid var(--dsw-alias-border-l1)}
.ghp-title{font-size:18px;font-weight:600;margin:0;line-height:1.3}
.ghp-sub{color:var(--dsw-alias-label-secondary);margin:2px 0 0;font-size:12px}
.ghp-card{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:16px 18px;display:flex;flex-direction:column;gap:12px;min-width:0}
.ghp-card-head{display:flex;align-items:center;justify-content:space-between;gap:12px;min-width:0}
.ghp-card-head h2{font-size:13px;font-weight:600;margin:0;letter-spacing:.02em}
.ghp-muted{color:var(--dsw-alias-label-secondary);font-size:12px;margin:0}
.ghp-chips{display:flex;flex-wrap:wrap;gap:8px}
.ghp-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);border-radius:999px;padding:3px 9px;font-size:11px;color:var(--dsw-alias-label-secondary);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ghp-chip .ghp-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-idle-primary);flex:0 0 auto}
.ghp-chip.ok .ghp-dot{background:var(--dsw-alias-state-success-primary)}
.ghp-chip.bad .ghp-dot{background:var(--dsw-alias-state-warn-primary)}
.ghp-btn{appearance:none;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border-radius:8px;padding:6px 12px;font:inherit;font-size:12px;cursor:pointer;white-space:nowrap}
.ghp-btn:hover{background:var(--dsw-alias-bg-base)}
.ghp-btn:disabled{opacity:.5;cursor:default}
.ghp-btn-primary{background:transparent;border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary);font-weight:600;padding:7px 18px}
.ghp-btn-primary:hover{background:var(--dsw-alias-bg-layer-2)}
.ghp-btn-danger{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary)}
.ghp-btn-ghost{background:transparent}
.ghp-projects{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;max-height:300px;overflow:auto;padding:2px}
.ghp-project{text-align:left;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);border-radius:10px;padding:9px 11px;display:flex;flex-direction:column;gap:3px;cursor:pointer;color:inherit;font:inherit;min-width:0}
.ghp-project:hover{border-color:var(--dsw-alias-border-l2)}
.ghp-project.active{border-color:var(--dsw-alias-brand-primary);box-shadow:inset 0 0 0 1px var(--dsw-alias-brand-primary)}
.ghp-project-name{font-weight:600;font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ghp-project-meta{font-size:11px;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ghp-project-path{font-size:10.5px;color:var(--dsw-alias-label-secondary);opacity:.75;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ghp-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.ghp-field{display:flex;flex-direction:column;gap:5px;min-width:0}
.ghp-label{font-size:11px;color:var(--dsw-alias-label-secondary)}
.ghp-input{width:100%;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);border-radius:8px;padding:7px 10px;font:inherit;font-size:12.5px}
.ghp-input:focus{outline:none;border-color:var(--dsw-alias-brand-primary)}
.ghp-input:disabled{opacity:.6}
.ghp-seg{display:inline-flex;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;overflow:hidden;align-self:flex-start}
.ghp-seg-btn{border:0;background:transparent;color:var(--dsw-alias-label-secondary);padding:7px 16px;font:inherit;font-size:12px;cursor:pointer}
.ghp-seg-btn.active{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-weight:600}
.ghp-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.ghp-warnings,.ghp-choice{display:flex;flex-direction:column;gap:6px}
.ghp-warning{display:flex;gap:8px;align-items:flex-start;font-size:12px;color:var(--dsw-alias-label-secondary);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:7px 10px;background:var(--dsw-alias-bg-layer-2);word-break:break-word}
.ghp-warning.block{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}
.ghp-warning-icon{font-weight:700;flex:0 0 auto}
.ghp-radio{display:flex;gap:8px;align-items:center;font-size:12px;cursor:pointer}
.ghp-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:1px}
.ghp-step{display:flex;gap:10px;align-items:baseline;padding:3px 0;font-size:12.5px}
.ghp-step-icon{width:16px;text-align:center;color:var(--dsw-alias-state-idle-primary);flex:0 0 16px}
.ghp-step.running{color:var(--dsw-alias-label-primary);font-weight:600}
.ghp-step.running .ghp-step-icon{color:var(--dsw-alias-brand-primary)}
.ghp-step.done .ghp-step-icon{color:var(--dsw-alias-state-success-primary)}
.ghp-step.failed,.ghp-step.failed .ghp-step-icon{color:var(--dsw-alias-state-error-primary)}
.ghp-step.skipped .ghp-step-icon{color:var(--dsw-alias-label-secondary)}
.ghp-step-label{min-width:110px;flex:0 0 auto}
.ghp-step-detail{color:var(--dsw-alias-label-secondary);font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:520px}
.ghp-log{max-height:240px;overflow:auto;background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:10px;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11px;line-height:1.5;white-space:pre-wrap;word-break:break-word;margin:0;color:var(--dsw-alias-label-secondary)}
.ghp-auth{border:1px dashed var(--dsw-alias-border-l2);border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:8px;background:var(--dsw-alias-bg-layer-2)}
.ghp-auth h3{font-size:12.5px;margin:0}
.ghp-code{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:12px}
.ghp-code code{font-family:ui-monospace,Consolas,monospace;font-size:20px;letter-spacing:.14em;font-weight:700;color:var(--dsw-alias-brand-primary)}
.ghp-result{border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:8px;word-break:break-word}
.ghp-result.ok{border:1px solid var(--dsw-alias-state-success-primary)}
.ghp-result.bad{border:1px solid var(--dsw-alias-state-error-primary)}
.ghp-result h3{font-size:13px;margin:0}
.ghp-result.ok h3{color:var(--dsw-alias-state-success-primary)}
.ghp-result.bad h3{color:var(--dsw-alias-state-error-primary)}
.ghp-result a{color:var(--dsw-alias-brand-primary);word-break:break-all;font-size:12px}
.ghp-pages{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:12px}
.ghp-detail{font-family:ui-monospace,Consolas,monospace;font-size:11px;white-space:pre-wrap;word-break:break-word;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:8px;margin:0;max-height:140px;overflow:auto}
.ghp-notice{padding:7px 12px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:12px}
.ghp-loading{display:flex;align-items:center;gap:8px;color:var(--dsw-alias-label-secondary);font-size:12px}
.ghp-spinner{width:12px;height:12px;border-radius:50%;border:2px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);animation:ghp-spin .9s linear infinite;flex:0 0 auto}
@keyframes ghp-spin{to{transform:rotate(360deg)}}
.ghp-link{appearance:none;border:0;background:transparent;color:var(--dsw-alias-brand-primary);font:inherit;font-size:12px;cursor:pointer;padding:0}
.ghp-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (max-width:760px){.ghp-root{padding:18px 16px 56px}.ghp-grid{grid-template-columns:1fr}.ghp-step-label{min-width:92px}}
`

    function glyph(size) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 20 20',
        fill: 'none',
        'aria-hidden': 'true',
        style: { display: 'block' },
      },
      h('path', { d: 'M10 3.4v7', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }),
      h('path', { d: 'M6.6 6.6 10 3.2l3.4 3.4', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      h('path', { d: 'M4.2 11.3v3.2c0 .9.7 1.6 1.6 1.6h8.4c.9 0 1.6-.7 1.6-1.6v-3.2', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }))
    }

    function SidebarIcon(props) {
      const size = props && typeof props.size === 'number' ? props.size : 18
      return glyph(size)
    }

    function apiUrl(action) {
      const base = document.baseURI || window.location.href
      return new URL(`api/github-publish/${action}`, base).toString()
    }

    async function api(action, body) {
      const init = { credentials: 'same-origin', cache: 'no-store' }
      if (body !== undefined) {
        init.method = 'POST'
        init.headers = { 'content-type': 'application/json' }
        init.body = JSON.stringify(body)
      }
      let response
      try {
        response = await fetch(apiUrl(action), init)
      } catch (error) {
        const failure = new Error('connection')
        failure.code = 'CONNECTION'
        throw failure
      }
      let data = null
      try {
        data = await response.json()
      } catch {
        data = null
      }
      if (!response.ok) {
        const failure = new Error((data && data.message) || `HTTP ${response.status}`)
        failure.code = (data && data.code) || 'HTTP_ERROR'
        failure.payload = data
        throw failure
      }
      if (!data || typeof data !== 'object') {
        const failure = new Error('HTTP response is not JSON')
        failure.code = 'HTTP_ERROR'
        throw failure
      }
      return data
    }

    function isHttpPage() {
      return window.location.protocol === 'http:' || window.location.protocol === 'https:'
    }

    function formatWarning(t, warning) {
      const key = `warn_${warning.code}`
      let template = t(key)
      if (!template || template === key) template = warning.code
      const params = warning.params || {}
      return String(template).replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name) => (Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match))
    }

    function errorText(t, error) {
      if (!error) return ''
      if (error.code && error.code !== 'HTTP_ERROR' && error.code !== 'CONNECTION') {
        const key = `err_${error.code}`
        const localized = t(key)
        if (localized && localized !== key) return localized
      }
      if (error.code === 'CONNECTION') return t('err_CONNECTION')
      return error.message || String(error)
    }

    function statusLabel(t, status) {
      const key = `status_${status}`
      const value = t(key)
      return value && value !== key ? value : status
    }

    function stepLabel(t, id) {
      const key = `step_${id.replace(/-/g, '_')}`
      const value = t(key)
      return value && value !== key ? value : id
    }

    function Chip(props) {
      return h('span', { className: `ghp-chip ${props.ok ? 'ok' : 'bad'}`, title: props.title || '' },
        h('span', { className: 'ghp-dot' }),
        h('span', null, props.label))
    }

    function Field(props) {
      return h('label', { className: 'ghp-field' },
        h('span', { className: 'ghp-label' }, props.label),
        props.children,
        props.hint ? h('span', { className: 'ghp-muted' }, props.hint) : null)
    }

    function Panel(props) {
      const t = props && typeof props.t === 'function' ? props.t : activeT
      const [snap, setSnap] = React.useState(null)
      const [pageError, setPageError] = React.useState(null)
      const [selectedPath, setSelectedPath] = React.useState('')
      const [inspect, setInspect] = React.useState(null)
      const [inspectError, setInspectError] = React.useState(null)
      const [inspectLoading, setInspectLoading] = React.useState(false)
      const [form, setForm] = React.useState({ repoName: '', visibility: 'public', description: '', commitMessage: '', branch: 'main', useExisting: false, pages: true })
      const [task, setTask] = React.useState(null)
      const [busy, setBusy] = React.useState(false)
      const [confirm, setConfirm] = React.useState(null)
      const [advanced, setAdvanced] = React.useState(false)
      const [showLogs, setShowLogs] = React.useState(false)
      const [notice, setNotice] = React.useState('')
      const mounted = React.useRef(true)
      const noticeTimer = React.useRef(0)

      const taskStatus = task ? task.status : 'idle'
      const running = taskStatus === 'running'

      function flash(message) {
        setNotice(message)
        if (noticeTimer.current) clearTimeout(noticeTimer.current)
        noticeTimer.current = setTimeout(() => {
          if (mounted.current) setNotice('')
          noticeTimer.current = 0
        }, 2400)
      }

      async function refresh() {
        try {
          const data = await api('state')
          if (!mounted.current) return null
          setSnap(data)
          setTask(data.task)
          setPageError(null)
          return data
        } catch (error) {
          if (mounted.current) setPageError(error)
          return null
        }
      }

      async function pick(path) {
        setSelectedPath(path)
        setInspect(null)
        setInspectError(null)
        setInspectLoading(true)
        setConfirm(null)
        try {
          const data = await api('inspect', { path })
          if (!mounted.current) return
          const project = data.project
          setInspect(project)
          setForm({
            repoName: project.suggested.repoName || project.name,
            visibility: project.suggested.visibility || 'public',
            description: project.suggested.description || '',
            commitMessage: project.suggested.commitMessage || '',
            branch: project.suggested.branch || 'main',
            useExisting: project.repoExists === true,
            pages: Boolean(project.pages && project.pages.eligible),
          })
        } catch (error) {
          if (!mounted.current) return
          setInspectError(error)
        } finally {
          if (mounted.current) setInspectLoading(false)
        }
      }

      async function browse() {
        try {
          const workspace = pluginCtx && typeof pluginCtx.get === 'function' ? pluginCtx.get('uiWorkspace') : null
          if (!workspace || typeof workspace.pickDirectory !== 'function') {
            flash(t('browseUnavailable'))
            return
          }
          const path = await workspace.pickDirectory()
          if (path) await pick(path)
        } catch (error) {
          setPageError(error)
        }
      }

      async function start(extra) {
        if (!selectedPath || busy || running) return
        const flags = extra || {}
        setBusy(true)
        setPageError(null)
        setConfirm(null)
        try {
          const data = await api('start', {
            path: selectedPath,
            repoName: form.repoName.trim(),
            visibility: form.visibility,
            description: form.description.trim(),
            commitMessage: form.commitMessage.trim(),
            branch: form.branch.trim(),
            useExisting: form.useExisting === true,
            pages: form.pages === true,
            confirmWarnings: flags.confirmWarnings === true,
            confirmForeignRemote: flags.confirmForeignRemote === true,
          })
          if (data.ok && data.task) {
            setTask(data.task)
          } else if (data.code === 'needs-confirmation') {
            setConfirm({ kind: 'warnings', warnings: data.warnings || [] })
          } else if (data.code === 'repo-exists') {
            setConfirm({ kind: 'repo-exists' })
          } else if (data.code === 'foreign-remote') {
            setConfirm({ kind: 'foreign', warning: data.warning })
          } else {
            setPageError({ code: data.code, message: data.message })
          }
        } catch (error) {
          setPageError(error)
        } finally {
          if (mounted.current) setBusy(false)
        }
      }

      async function cancelTask() {
        try {
          const data = await api('cancel', {})
          if (data && data.task) setTask(data.task)
        } catch (error) {
          setPageError(error)
        }
      }

      async function authorize() {
        if (busy || running) return
        setBusy(true)
        setPageError(null)
        setConfirm(null)
        try {
          const data = await api('authorize', {})
          if (data.ok && data.task) setTask(data.task)
          else setPageError({ code: data.code, message: data.message })
        } catch (error) {
          setPageError(error)
        } finally {
          if (mounted.current) setBusy(false)
        }
      }

      async function copy(text) {
        try {
          await navigator.clipboard.writeText(String(text))
          flash(t('authCopied'))
        } catch {
          flash(t('copyFailed'))
        }
      }

      function resetTask() {
        setTask(null)
        setConfirm(null)
        setInspect(null)
        setSelectedPath('')
        refresh().then((data) => {
          if (!mounted.current) return
          setTask(null)
          if (data && data.projects && data.projects.length > 0) {
            pick(data.projects[0].path)
          }
        })
      }

      React.useEffect(() => {
        mounted.current = true
        refresh().then((data) => {
          if (mounted.current && data && data.projects && data.projects.length > 0) {
            pick(data.projects[0].path)
          }
        })
        return () => {
          mounted.current = false
          if (noticeTimer.current) clearTimeout(noticeTimer.current)
        }
      }, [])

      React.useEffect(() => {
        if (taskStatus !== 'running') return undefined
        const timer = setInterval(async () => {
          try {
            const data = await api('state')
            if (!mounted.current) return
            setTask(data.task)
            setSnap((previous) => (previous ? { ...previous, env: data.env, task: data.task } : data))
          } catch {
            // a transient poll failure is retried on the next tick
          }
        }, 900)
        return () => clearInterval(timer)
      }, [taskStatus])

      React.useEffect(() => {
        if (taskStatus !== 'succeeded' && taskStatus !== 'failed' && taskStatus !== 'cancelled') return undefined
        const timer = setTimeout(() => { refresh() }, 400)
        return () => clearTimeout(timer)
      }, [taskStatus])

      if (!isHttpPage()) {
        return h('div', { className: 'ghp-root' }, h('style', { dangerouslySetInnerHTML: { __html: CSS } }), h('div', { className: 'ghp-shell' }, h('div', { className: 'ghp-card' }, t('pageUnavailable'))))
      }

      const env = snap ? snap.env : null
      const projects = snap && Array.isArray(snap.projects) ? snap.projects : []
      const warnings = inspect ? (inspect.warnings || []).filter((warning) => warning.severity !== 'info') : []

      const header = h('div', { className: 'ghp-header' },
        h('div', { className: 'ghp-brand' },
          h('span', { className: 'ghp-logo' }, glyph(22)),
          h('div', null,
            h('h1', { className: 'ghp-title' }, t('panelTitle')),
            h('p', { className: 'ghp-sub' }, t('subtitle')))),
        h('button', { type: 'button', className: 'ghp-btn ghp-btn-ghost', onClick: () => refresh(), disabled: busy || running }, t('refresh')))

      let envCard = null
      if (env) {
        const authLabel = env.auth.authenticated
          ? (env.auth.account ? '@' + env.auth.account : t('envAuthUnverified'))
          : (env.auth.status === 'unverified' ? t('envAuthUnverified') : t('envAuthNeeded'))
        envCard = h('section', { className: 'ghp-card' },
          h('div', { className: 'ghp-card-head' }, h('h2', null, t('envTitle'))),
          h('div', { className: 'ghp-chips' },
            h(Chip, { ok: env.gh.ok, label: `${t('envGh')}: ${env.gh.ok ? (env.gh.version || 'ok').replace(/^gh version\s*/i, '') : (env.gh.error || 'missing')}` }),
            h(Chip, { ok: env.git.ok, label: `${t('envGit')}: ${env.git.ok ? (env.git.version || 'ok').replace(/^git version\s*/i, '') : (env.git.error || 'missing')}` }),
            h(Chip, { ok: env.proxy.configured, label: `${t('envProxy')}: ${env.proxy.value || t('envNoProxy')}` }),
            h(Chip, { ok: env.auth.authenticated, label: `${t('envAuth')}: ${authLabel}` }),
            h(Chip, { ok: env.credentialHelper.ok, label: `${t('envCredential')}: ${env.credentialHelper.ok ? 'ok' : 'setup-git'}` })),
          h('div', { className: 'ghp-actions' },
            env.gh.ok ? h('button', { type: 'button', className: 'ghp-btn ghp-btn-ghost', disabled: busy || running, onClick: () => authorize() }, t('authorize')) : null,
            env.auth.message ? h('span', { className: 'ghp-muted', title: env.auth.message }, env.auth.message) : null))
      }

      const projectCard = h('section', { className: 'ghp-card' },
        h('div', { className: 'ghp-card-head' },
          h('h2', null, t('projectTitle')),
          h('span', { className: 'ghp-muted' }, t('projectHint'))),
        projects.length === 0
          ? h('p', { className: 'ghp-muted' }, t('noProjects'))
          : h('div', { className: 'ghp-projects' }, projects.map((project) => h('button', {
            key: project.path,
            type: 'button',
            className: 'ghp-project' + (project.path === selectedPath ? ' active' : ''),
            title: project.path,
            onClick: () => pick(project.path),
          },
          h('span', { className: 'ghp-project-name' }, project.name),
          h('span', { className: 'ghp-project-meta' }, [
            project.isRepo ? t('projectRepo') : t('projectNew'),
            project.owner ? `${project.owner}/${project.repo}` : '',
            project.workspace || '',
          ].filter(Boolean).join(' · ')),
          h('span', { className: 'ghp-project-path' }, project.path)))),
        h('div', { className: 'ghp-actions' },
          h('button', { type: 'button', className: 'ghp-btn ghp-btn-ghost', onClick: () => browse() }, t('browse')),
          inspectLoading ? h('span', { className: 'ghp-loading' }, h('span', { className: 'ghp-spinner' }), t('loadingInspect')) : null))

      let formCard = null
      if (inspectLoading || inspect || inspectError) {
        formCard = h('section', { className: 'ghp-card' },
          h('div', { className: 'ghp-card-head' },
            h('h2', null, t('buildTitle')),
            h('span', { className: 'ghp-muted', title: inspect ? inspect.path : '' }, inspect ? inspect.path : '')),
          inspectError ? h('div', { className: 'ghp-result bad' }, h('h3', null, t('failed')), h('p', { className: 'ghp-muted' }, errorText(t, inspectError))) : null,
          inspect ? h(React.Fragment, null,
            h('div', { className: 'ghp-grid' },
              h(Field, { label: t('repoName') },
                h('input', {
                  className: 'ghp-input',
                  type: 'text',
                  value: form.repoName,
                  disabled: Boolean(inspect.remote),
                  onChange: (event) => setForm((previous) => ({ ...previous, repoName: event.target.value })),
                  spellCheck: false,
                })),
              h('div', { className: 'ghp-field' },
                h('span', { className: 'ghp-label' }, t('visibility')),
                h('div', { className: 'ghp-seg' },
                  ['public', 'private'].map((value) => h('button', {
                    key: value,
                    type: 'button',
                    className: 'ghp-seg-btn' + (form.visibility === value ? ' active' : ''),
                    disabled: Boolean(inspect.remote),
                    onClick: () => setForm((previous) => ({ ...previous, visibility: value })),
                  }, value === 'public' ? t('visibilityPublic') : t('visibilityPrivate'))))),
            ),
            h('div', { className: 'ghp-grid' },
              h(Field, { label: t('description') },
                h('input', {
                  className: 'ghp-input',
                  type: 'text',
                  value: form.description,
                  onChange: (event) => setForm((previous) => ({ ...previous, description: event.target.value })),
                  spellCheck: false,
                })),
              h(Field, { label: t('commitMessage') },
                h('input', {
                  className: 'ghp-input',
                  type: 'text',
                  value: form.commitMessage,
                  onChange: (event) => setForm((previous) => ({ ...previous, commitMessage: event.target.value })),
                  spellCheck: false,
                })),
            ),
            h('div', { className: 'ghp-field' },
              h('label', { className: 'ghp-radio' },
                h('input', {
                  type: 'checkbox',
                  checked: form.pages === true,
                  disabled: !(inspect.pages && inspect.pages.eligible),
                  onChange: (event) => setForm((previous) => ({ ...previous, pages: event.target.checked })),
                }),
                t('pagesEnable')),
              h('span', { className: 'ghp-muted' },
                inspect.pages && inspect.pages.eligible
                  ? `${t('pagesSource')}: ${form.branch || inspect.suggested.branch}:${inspect.pages.sourcePath}（${inspect.pages.htmlFile}）`
                  : t('pagesNotEligible'))),
            h('p', { className: 'ghp-muted' }, t('contentHint')),
            h('div', { className: 'ghp-actions' },
              h('button', {
                type: 'button',
                className: 'ghp-btn ghp-btn-ghost',
                onClick: () => setAdvanced((value) => !value),
              }, t('advanced')),
              advanced ? h(Field, { label: t('branch') },
                h('input', {
                  className: 'ghp-input',
                  type: 'text',
                  value: form.branch,
                  onChange: (event) => setForm((previous) => ({ ...previous, branch: event.target.value })),
                  spellCheck: false,
                })) : null),
            inspect.repoExists === true && !inspect.remote ? h('div', { className: 'ghp-choice' },
              h('p', { className: 'ghp-muted' }, t('repoExistsTitle')),
              h('label', { className: 'ghp-radio' },
                h('input', { type: 'radio', checked: form.useExisting === true, onChange: () => setForm((previous) => ({ ...previous, useExisting: true })) }),
                t('repoExistsPush')),
              h('label', { className: 'ghp-radio' },
                h('input', { type: 'radio', checked: form.useExisting !== true, onChange: () => setForm((previous) => ({ ...previous, useExisting: false })) }),
                t('repoExistsNew'))) : null,
            warnings.length > 0 ? h('div', { className: 'ghp-warnings' }, warnings.map((warning, index) => h('div', {
              key: `${warning.code}-${index}`,
              className: 'ghp-warning ' + (warning.severity === 'block' ? 'block' : 'warn'),
            },
            h('span', { className: 'ghp-warning-icon' }, warning.severity === 'block' ? '✕' : '!'),
            h('span', null, formatWarning(t, warning))))) : null,
            h('div', { className: 'ghp-actions' },
              h('button', {
                type: 'button',
                className: 'ghp-btn ghp-btn-primary',
                disabled: busy || running,
                onClick: () => start(),
              }, busy ? t('starting') : t('start')),
              running ? h('button', { type: 'button', className: 'ghp-btn ghp-btn-danger', onClick: () => cancelTask() }, task && task.cancelRequested ? t('cancelling') : t('cancel')) : null)) : null)
      }

      let confirmCard = null
      if (confirm) {
        const warningList = confirm.kind === 'warnings'
          ? confirm.warnings.filter((warning) => warning.severity !== 'info')
          : confirm.warning
            ? [confirm.warning]
            : []
        confirmCard = h('section', { className: 'ghp-card' },
          h('h2', { className: 'ghp-title', style: { fontSize: '13px' } }, t('warnTitle')),
          warningList.length > 0 ? h('div', { className: 'ghp-warnings' }, warningList.map((warning, index) => h('div', {
            key: `${warning.code}-${index}`,
            className: 'ghp-warning ' + (warning.severity === 'block' ? 'block' : 'warn'),
          },
          h('span', { className: 'ghp-warning-icon' }, warning.severity === 'block' ? '✕' : '!'),
          h('span', null, formatWarning(t, warning))))) : null,
          confirm.kind === 'repo-exists' ? h('p', { className: 'ghp-muted' }, t('repoExistsPush')) : null,
          h('div', { className: 'ghp-actions' },
            h('button', {
              type: 'button',
              className: 'ghp-btn ghp-btn-primary',
              disabled: busy,
              onClick: () => {
                if (confirm.kind === 'repo-exists') {
                  setForm((previous) => ({ ...previous, useExisting: true }))
                  setConfirm(null)
                  return
                }
                start({ confirmWarnings: true, confirmForeignRemote: true })
              },
            }, confirm.kind === 'repo-exists' ? t('repoExistsPush') : t('warnConfirm')),
            h('button', { type: 'button', className: 'ghp-btn ghp-btn-ghost', onClick: () => setConfirm(null) }, t('warnCancel'))))
      }

      let taskCard = null
      if (task) {
        const auth = task.auth
        const showAuth = auth && auth.status === 'waiting'
        const resultOk = task.status === 'succeeded'
        const resultBad = task.status === 'failed'
        taskCard = h('section', { className: 'ghp-card' },
          h('div', { className: 'ghp-card-head' },
            h('h2', null, t('stepsTitle')),
            h(Chip, { ok: resultOk || task.status === 'running', label: statusLabel(t, task.status) })),
          showAuth ? h('div', { className: 'ghp-auth' },
            h('h3', null, t('authTitle')),
            h('p', { className: 'ghp-muted' }, t('authWaiting')),
            auth.code
              ? h('div', { className: 'ghp-code' },
                h('span', { className: 'ghp-label' }, t('authCode')),
                h('code', null, auth.code),
                h('button', { type: 'button', className: 'ghp-btn', onClick: () => copy(auth.code) }, t('authCopy')))
              : h('p', { className: 'ghp-muted' }, t('authCodeWaiting')),
            h('div', { className: 'ghp-actions' },
              h('button', { type: 'button', className: 'ghp-btn', onClick: () => window.open(auth.url || 'https://github.com/login/device', '_blank', 'noopener') }, t('authOpen'))),
            h('p', { className: 'ghp-muted' }, `${t('authAccount')}: ${auth.account || '—'}`)) : null,
          h('ol', { className: 'ghp-steps' }, task.steps.map((step) => h('li', { key: step.id, className: 'ghp-step ' + step.status },
            h('span', { className: 'ghp-step-icon' }, STEP_GLYPH[step.status] || '○'),
            h('span', { className: 'ghp-step-label' }, stepLabel(t, step.id)),
            step.detail ? h('span', { className: 'ghp-step-detail', title: step.detail }, step.detail) : null))),
          h('div', { className: 'ghp-actions' },
            h('button', { type: 'button', className: 'ghp-btn ghp-btn-ghost', onClick: () => setShowLogs((value) => !value) }, showLogs ? t('hideLogs') : t('showLogs')),
            running ? h('button', { type: 'button', className: 'ghp-btn ghp-btn-danger', onClick: () => cancelTask() }, task.cancelRequested ? t('cancelling') : t('cancel')) : null,
            task.status === 'cancelled' ? h('span', { className: 'ghp-muted' }, t('cancelled')) : null),
          showLogs ? h('pre', { className: 'ghp-log' }, task.logs.map((line) => `${new Date(line.t).toLocaleTimeString()}  ${line.text}`).join('\n')) : null,
          resultOk && task.kind === 'authorize' ? h('div', { className: 'ghp-result ok' },
            h('h3', null, t('authDone')),
            h('div', { className: 'ghp-actions' },
              h('button', { type: 'button', className: 'ghp-btn ghp-btn-primary', onClick: () => resetTask() }, t('again')))) : null,
          resultOk && task.kind !== 'authorize' ? h('div', { className: 'ghp-result ok' },
            h('h3', null, t('success')),
            h('p', { className: 'ghp-muted' }, t('successHint')),
            task.repoUrl ? h('a', { href: task.repoUrl, target: '_blank', rel: 'noopener noreferrer' }, task.repoUrl) : null,
            task.pages && task.pages.enabled && task.pages.url
              ? h('div', { className: 'ghp-pages' },
                h('span', { className: 'ghp-label' }, t('pagesLabel')),
                h('a', { href: task.pages.url, target: '_blank', rel: 'noopener noreferrer' }, task.pages.url),
                h('span', { className: 'ghp-muted' }, task.pages.status === 'built'
                  ? t('pagesBuilt')
                  : task.pages.status === 'errored'
                    ? t('pagesErrored')
                    : t('pagesBuilding')))
              : null,
            task.pages && task.pages.error
              ? h('p', { className: 'ghp-muted' }, `${t('pagesFailed')}：${errorText(t, task.pages.error)}`)
              : null,
            h('div', { className: 'ghp-actions' },
              task.repoUrl ? h('button', { type: 'button', className: 'ghp-btn', onClick: () => window.open(task.repoUrl, '_blank', 'noopener') }, t('openRepo')) : null,
              task.repoUrl ? h('button', { type: 'button', className: 'ghp-btn ghp-btn-ghost', onClick: () => copy(task.repoUrl) }, t('copyUrl')) : null,
              h('button', { type: 'button', className: 'ghp-btn ghp-btn-ghost', onClick: () => resetTask() }, t('again')))) : null,
          resultBad ? h('div', { className: 'ghp-result bad' },
            h('h3', null, t('failed')),
            h('p', { className: 'ghp-muted' }, errorText(t, task.error)),
            task.error && task.error.message && task.error.message !== errorText(t, task.error)
              ? h('pre', { className: 'ghp-detail' }, task.error.message)
              : null,
            h('div', { className: 'ghp-actions' },
              task.error && ['AUTH_FAILED', 'AUTH_UNKNOWN', 'PUSH_AUTH'].includes(task.error.code)
                ? h('button', { type: 'button', className: 'ghp-btn', disabled: busy, onClick: () => authorize() }, t('authorize'))
                : null,
              h('button', { type: 'button', className: 'ghp-btn ghp-btn-primary', disabled: busy, onClick: () => start({ confirmWarnings: true, confirmForeignRemote: true }) }, t('retry')))) : null)
      }

      return h('div', { className: 'ghp-root' },
        h('style', { dangerouslySetInnerHTML: { __html: CSS } }),
        h('div', { className: 'ghp-shell' },
          header,
          notice ? h('div', { className: 'ghp-notice' }, notice) : null,
          pageError ? h('div', { className: 'ghp-result bad' },
            h('h3', null, t('failed')),
            h('p', { className: 'ghp-muted' }, errorText(t, pageError)),
            pageError.message && pageError.message !== errorText(t, pageError) ? h('pre', { className: 'ghp-detail' }, pageError.message) : null) : null,
          envCard,
          projectCard,
          formCard,
          confirmCard,
          taskCard,
          snap === null && !pageError ? h('div', { className: 'ghp-loading' }, h('span', { className: 'ghp-spinner' }), t('loading')) : null))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        pluginCtx = ctx
        const locale = ctx.locale || (typeof ctx.get === 'function' ? ctx.get('locale') : null)
        if (locale && typeof locale.register === 'function') {
          ctx.effect(() => {
            const disposers = []
            try {
              disposers.push(locale.register('githubPublish', 'zh', ZH))
              disposers.push(locale.register('githubPublish', 'en', EN))
            } catch (error) {
              console.warn('[github-publish] locale registration failed', error)
            }
            return () => {
              for (const dispose of disposers) {
                try {
                  dispose()
                } catch {
                  // ignore
                }
              }
            }
          })
          if (typeof locale.bind === 'function') {
            try {
              activeT = locale.bind('githubPublish')
            } catch {
              activeT = (key) => key
            }
          }
        }
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: 'github-publish',
          locale: 'githubPublish',
        }, Panel))
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: 'github-publish',
          order: 20,
          label: () => activeT('panelTitle'),
        }, SidebarIcon))
      },
    }
  },
})
