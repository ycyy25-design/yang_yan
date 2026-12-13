---
name: "vinext-dev-preview"
description: "Starts and verifies the vinext dev server (localhost:3000) for this workspace on Windows. Invoke when user asks to preview/start the project or reports service unavailable."
---

# vinext 项目预览（Windows）

本工作区是一个 vinext + Vite 8 + Cloudflare Wrangler 项目（`site-creator-vinext-starter`），开发服务器跑在 `http://localhost:3000/`。

## 何时调用

- 用户要求「预览项目」「启动项目」「打开页面」
- 用户反馈「服务不可用」「打不开 localhost:3000」

## 关键事实（避免重复踩坑）

1. **后台服务不跨会话存活**：上一次会话用后台任务启动的 `npm run dev`，会话结束后进程会退出。新会话中「服务不可用」基本都是这个原因，先验证再下结论。
2. **脚本已修复为跨平台**：`package.json` 中 `dev`/`build`/`start` 使用 `cross-env WRANGLER_LOG_PATH=.wrangler/wrangler.log vinext ...`，直接 `npm run dev` 即可，不要在 PowerShell 里用 `KEY=value command` 的 Unix 写法。
3. **Windows 限制**：`cmd /c` 被安全策略禁止；早期 PowerShell 执行策略会阻止临时脚本，走 `npm run dev`（cross-env 链路）可绕过。
4. **首次编译慢**：首页首次编译约 25–30 秒。此时浏览器预览可能报 `net::ERR_ABORTED`，属正常现象，编译完成后服务端日志会出现 `GET / 200`，重新打开预览即可。
5. 服务监听在 IPv6：`[::1]:3000`（localhost 可正常访问）。

## 标准流程（证据闭环，不要在未验证时宣称成功）

### 1. 检查端口是否已在监听

```powershell
netstat -ano | Select-String ":3000\s" | Select-String "LISTENING"
```

- 有输出（`[::1]:3000 LISTENING <PID>`）→ 服务可能已在运行，跳到步骤 3 做 HTTP 验证。
- 无输出 → 服务已停止，进入步骤 2。

### 2. 后台启动开发服务器

```powershell
npm run dev
```

- 必须用后台方式运行（run_in_background），并记录返回的命令 ID 和 output.log 路径。
- 等待约 12 秒后读取 output.log，看到以下内容即启动成功：

```
  ➜  Local:   http://localhost:3000/
  ➜  Debug:   http://localhost:3000/__debug
```

### 3. 双重验证（端口 + HTTP）

```powershell
# 端口监听
netstat -ano | Select-String ":3000\s" | Select-String "LISTENING"

# HTTP 响应（首次请求可能要等 30 秒编译，TimeoutSec 给足 60）
try { $r = Invoke-WebRequest -Uri "http://localhost:3000/" -UseBasicParsing -TimeoutSec 60; "STATUS: $($r.StatusCode)" } catch { "ERROR: $($_.Exception.Message)" }
```

- `STATUS: 200` 才算真正可用。
- 服务器日志出现 `GET / 200 in ...ms` 是页面成功渲染的证据。

### 4. 打开预览

- 使用 OpenPreview，URL：`http://localhost:3000/`，command_id 填后台任务 ID。
- 若报 `net::ERR_ABORTED` 或 browser logs 获取失败：先查日志确认编译是否完成，完成后重试一次即可，不要反复换端口或改配置。

## 已知故障与处理

| 现象 | 根因 | 处理 |
|------|------|------|
| `Cannot find module './managers/tasks'`（fast-glob / vite-plugin-dynamic-import） | node_modules 损坏（常发生在依赖增删后） | 删除 `node_modules` 后 `npm install` 重装，再启动 |
| PowerShell `PSSecurityException: 禁止运行脚本` | 执行策略限制 | 不要直接跑临时 .ps1；用 `npm run dev`（cross-env 链路已可用） |
| 预览白屏/ABORTED | 首次编译未完成 | 等待日志出现 `GET / 200` 后重试，勿改端口 |
| 端口无监听 | 后台进程随上一会话退出 | 重新执行步骤 2 |

## 禁止事项

- 不要在未拿到「端口监听 + HTTP 200」证据前宣称启动成功。
- 不要随意换端口、新增启动脚本或自写 HttpListener 兜底——本项目只有一个入口：`npm run dev` → 3000 端口。
- 不要用 `taskkill /IM node.exe` 粗暴清理；如需停止，用后台任务 ID 精确停止。
