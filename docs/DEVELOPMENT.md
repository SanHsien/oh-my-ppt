# 開發環境

維護者與 AI 接手用的開發文件。產品使用方式在 [`README.md`](../README.md)；上游同步在 [`UPSTREAM.md`](UPSTREAM.md)；決策在 [`DECISIONS.md`](DECISIONS.md)。

## 架構

```text
src/
  ├── main/         Electron 主進程（視窗管理、IPC 通訊、本地 SQLite / Drizzle ORM、本地檔案系統）
  ├── renderer/     React 渲染進程（UI 介面、Zustand 狀態管理、畫布編輯器、TailwindCSS）
  └── shared/       跨進程共享型別與常數
tests/
  └── unit/         Vitest 單元測試
tools/              fork 維護工具（Windows gate、上游檢查、相對連結檢查、依賴新鮮度）
  └── tests/        維護契約測試
docs/               fork 維護與治理文件
```

## 本機開發（Windows 11 原生）

### 維護骨架（必跑）

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install --upgrade pip
.venv\Scripts\python -m pip install -r requirements-dev.txt
$env:PYTHONUTF8 = "1"
pwsh -NoProfile -File tools\dev_check.ps1
```

等價一鍵指令：

```powershell
pwsh -NoProfile -File tools\bootstrap_dev.ps1
```

這套 gate **不安裝** 龐大的 Node 模組或 Electron 執行檔。它只證明維護文件、工具與 CI 骨架可用。

### 產品開發與測試

Windows 產品工具鏈需要 Node.js `>=22.12.0` 與 pnpm `10.10.0`，對應 Electron 42／`@electron/get` 5 的最低 Node 版本。CI 的 `product tests` job（Windows、Node 24）以 `pnpm install --frozen-lockfile` 安裝後執行 `pnpm run typecheck` 與 `pnpm test`（vitest）；`dev_check.ps1` 本身仍只跑 Python gate。打包與 Electron 實機驗收不在 CI。測試中有 15 個預設跳過：`tests/unit/html-pptx/font-experiment.test.ts` 的 5 個要設 `FONT_EXPERIMENT_DIR` 才跑（字型實驗，會寫出檔案）；`tests/unit/html-pptx/extract-script.test.ts` 的 10 個要有同層的 `../html2pptx/src` 原始碼才跑，CI 上不會執行。

若需進行 Electron 桌面應用程式的開發與偵錯：

```powershell
# 安裝依賴
pnpm install

# 啟動開發伺服器
pnpm dev

# 執行型別檢查
pnpm typecheck

# 執行單元測試
pnpm test
```

> [!NOTE]
> 上游明確指示：不要跑 `npm run lint` 或 `npm run build`，驗證時以最小相關單元測試為主。

### Windows 封裝冒煙

升級 Electron 或 electron-builder 後，用未發布的目錄包驗證封裝版能啟動、資料庫能初始化、preload 能運作：

```powershell
pnpm exec electron-vite build
pnpm exec esbuild tools/windows-security-smoke.ts --bundle --platform=node --format=esm --packages=external `
  --external:./index.js --alias:@shared=./src/shared --tsconfig=tsconfig.node.json --outfile=out/main/security-smoke.mjs
pnpm exec electron-builder --dir --win --x64 --publish never --config.directories.output=release-smoke `
  --config.extraMetadata.main=./out/main/security-smoke.mjs
$env:OHMYPPT_SMOKE_REPORT = "$PWD\smoke-report.json"
& .\release-smoke\win-unpacked\ohmyppt.exe   # 約 15 秒內結束；exit 0 且報告 success: true
```

注意：`--alias:@shared` 與 `--external:./index.js` 缺一不可。缺少時主程序會在載入階段丟出 `ERR_MODULE_NOT_FOUND` 並跳出模態錯誤對話框，程序不退出也不寫報告，看起來像「啟動卡住」。無輸出時先檢查有沒有殘留的 `ohmyppt.exe` 行程與對話框。測完請刪除 `release-smoke/`、`out/main/security-smoke.mjs` 與報告檔。

## Canonical Gate

`tools\dev_check.ps1` 會依序執行：

1. `python -m compileall`（`tools`）
2. `ruff check`（E9 + F，僅檢查 `tools`）
3. `pytest tools/tests`（使用獨立的 `tools/pytest.ini`）
4. `python tools/check_links.py`（驗證所有維護文件相對連結）

CI 在 Windows-latest 矩陣（Python 3.10–3.14）跑同一套 gate，另有一個 `product tests` job 跑 typecheck 與 vitest。推 `main` 前先跑本機 gate，改到產品程式時也跑 `pnpm test`。

## 依賴新鮮度

`tools/check_dependency_freshness.py` 只比對 `requirements-dev.txt`。產品套件依賴由 `package.json` 與 Dependabot 追蹤；合併前請詳閱完整 diff。

紅燈只有兩條誠實的出口：

| 出口 | 寫在哪 | 什麼時候用 |
| --- | --- | --- |
| `# freshness-hold: <理由>` | `requirements-dev.txt` 行末 | 這個下限就是我們要的 |
| `.github/dependency-deferrals.json` 的 `deferredLatest` + `reason` | 獨立檔案 | 已看過、這個月不升；PyPI 超過該版本會恢復提醒 |

不要用調高下限讓報告變綠。

## 不要做的事

- 不要拿掉工作流程中的 `github.repository == 'arcsin1/oh-my-ppt'` 相關防護（若有）。
- 不要向 `upstream` 開 PR 或 push 到 `upstream`。
- 不要提交真實 API Key、私人模型 Token、未經授權的商業簡報素材或 `.env` 檔案。
- 測試必須是合成樣本與規格檢查，不能拿真實個人敏感文件當 fixture。

### 自訂模型的 thinking 引數

在「設定 → 基礎模型配置」新增或編輯模型。選擇「OpenAI / 相容 Chat Completions」才會出現「thinking 引數」。這個選單處理服務相容性。此版本沒有可貼上 JSON 的欄位，也沒有思考強度選單。如果已安裝版本的說明中心仍提示貼上 JSON，請以這裡為準。

| 選擇 | 實際行為 |
|---|---|
| 自動處理（推薦） | 自訂 Chat Completions 網址通常會附加 `thinking.type=disabled`。留空或使用 `api.openai.com` 時省略。 |
| 不傳送 thinking 引數 | 收到 `unsupported parameter: thinking` 時可使用。程式省略這個引數，由服務端決定預設行為。 |
| OpenAI Responses | 不顯示上述選單，也不附加 Chat Completions 的相容性引數。 |

只要檢查請求選項，執行 `pnpm exec vitest run tests/unit/openai-model-options.test.ts` 即可。請勿為驗證設定格式傳送真實金鑰或發出付費請求。
