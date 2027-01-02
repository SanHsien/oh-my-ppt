# Repository review（Windows-only）

- Review date: 2026-09-12
- Review baseline: `6d1b08bf3b0c91bb25c4372fa67222f40e086720`
- Remediation: 同日 fork-local overlay（不回貢）
- Upstream reviewed through: `6d1b08bf3b0c91bb25c4372fa67222f40e086720`
- Primary environment: Windows 11、PowerShell 7+、Python 3.10-3.14（本機 gate）；產品 Node.js `>=20`、pnpm `10.10.0`
- Status: 維護骨架與 Windows 門禁建立完成。R-01～R-08 已全數修復解決。2026-10-28 深度掃描的修復回註在 R-15、R-17。

## 結論

這個 fork 適合作為 Windows 本機、給 Agent 維護的 Oh My PPT 線。產品行為跟隨 `arcsin1/oh-my-ppt` `6d1b08b`，再加上本線維護骨架：繁體中文主入口、Windows 原生一鍵 gate（`tools/dev_check.ps1`）、純 Windows 原生維護 CI、每週上游水位追蹤（commit、PR、issue）以及每月依賴新鮮度檢查。

上游原始 `.gitignore` 中包含 `docs/*.md`，會導致 `docs/DEVELOPMENT.md` 等維護文件被 git 忽略；本 fork 透過 whitelist 機制（`!docs/DEVELOPMENT.md`、`!docs/DECISIONS.md`、`!docs/UPSTREAM.md`）予以精準修正，同時納管 `.env`、`.venv` 與產出的報告。

## 本輪實證

### 審查當下（`6d1b08b`）

```text
git rev-parse HEAD
→ 6d1b08bf3b0c91bb25c4372fa67222f40e086720

gh repo set-default --view
→ SanHsien/oh-my-ppt
```

實查結果：
- 上游 repository 為 `arcsin1/oh-my-ppt`，採 Apache License 2.0。
- 上游 PR 水位為 `#143`，Issue 水位為 `#142`（編號空間最高至 `#143`）。
- 專案架構為基於 Electron + React + TypeScript 的桌面應用，套件管理器為 `pnpm@10.10.0`。
- 維護工具無 `os.system`／`shell=True`／`eval(`／`exec(`。

## 已修 findings

| ID | 嚴重度 | 做了什麼 |
|---|---|---|
| R-01 | P2 | `.gitignore` 加入 `.env`、`.venv`、`upstream-review-report.md`、`dependency-freshness-report.md`、`.ruff_cache/`，並白名單保護 `docs/` 下的維護文件 |
| R-02 | P2 | 建立獨立維護測試目錄 `tools/tests/` 與獨立 `tools/pytest.ini`，避免產品環境與依賴幹擾 |
| R-03 | P2 | 建立 `FORK.md`、`NOTICE.md`、`SECURITY.md`、`AGENTS.md`、`CLAUDE.md`、`GEMINI.md`，寫明對外邊界與安全規範 |
| R-04 | P3 | `README.md`（繁體中文）、`README.en.md`（英文鏡像）雙向互指，並標明 Apache-2.0 條款 |
| R-05 | P2 | 建立 `tools/dev_check.ps1` 與 `tools/bootstrap_dev.ps1`，規範 Windows 11 原生 PowerShell 驗收門禁 |
| R-06 | P2 | 建立 `.cursor/rules/no-upstream-pr.mdc` 機械防線，並綁定 `gh repo set-default SanHsien/oh-my-ppt` |
| R-07 | P2 | 建立純 Windows 原生 CI 工作流程（`ci.yml`、`upstream-check.yml`、`dependency-freshness.yml`） |
| R-08 | P2 | 建立 `tools/check_upstream_updates.py` 與 `tools/upstream_baseline.json` 鎖定目前 commit `6d1b08b`、PR 143、Issue 142 |
| R-09 | P1 | 修復 `src/main/generation/source-plan.ts` 中上游遺留的 `buildSectionAgendaOutline` 呼叫端與定義之型別參數不一致，恢復 TypeScript 編譯通過 |
| R-10 | P2 | 升級 `@arcsin1/html2pptx` 至 `0.0.15`，並在 `vitest.config.ts` 加入別名 fallback，避免開源端因原作者本機私有路徑（`../html2pptx`）遺失而無法測試 |
| R-11 | P2 | 補齊上游 commit `1f9276f` 遺漏之 `docs/design/node-agent-runtime-prompt-inventory.md` 設計規格檔 |
| R-12 | P2 | 全面更新上游 v2.5.0 重構後遺留的過期 prompt 單元測試字串斷言（涵蓋 `layout-budget`、`layout-catalog`、`size-layout-skills`、`content-expansion` 等） |
| R-13 | P2 | 修復 Windows 11 原生路徑反斜線、CRLF 換行符與非管理員權限 symlink `EPERM` 之測試相容性問題 |
| R-14 | P2 | 強化單元測試中 SQLite 暫存資料庫之釋放與暫存目錄清理，並將 Vitest 逾時門檻擴充至 20 秒，全量 220 個測試檔、1,170 個測試 100% 綠燈 |
| R-15 | P1 | 全面修復 GitHub Code scanning（CodeQL 50 項安全性警告全數修復歸零）與 Dependabot 依賴套件漏洞覆蓋：@babel/core、@xmldom/xmldom、app-builder-lib、brace-expansion、builder-util-runtime、drizzle-orm、esbuild、js-yaml、protobufjs、ws，並將 extract-zip 透過 overrides 替換為官方 @electron-internal/extract-zip，xlsx 遷移至無漏洞的 exceljs，pnpm audit 達到 0 known vulnerabilities；**後續修復**：R-15 的 xlsx→exceljs 遷移另見 R-17（P2）的後續修復；圖表匯入的簡中表頭判斷於 commit `fa3f2a7`（2026-10-28）修正 |
| R-16 | P1 | 補齊 `@electron-internal/extract-zip` CommonJS 支援補丁（解決 CJS `require('extract-zip')` 載入錯誤導致 electron 安裝失敗問題）、納管 `docs/design/node-agent-runtime-prompt-inventory.md`、修復 `html-editor-handlers.ts` 語法錯誤與單元測試契約，確認 Dependabot 42 項漏洞（含 xlsx 與 extract-zip）0 open / pnpm audit 0 漏洞，全量 221 個測試檔、1,171 個測試及 dev_check 100% 綠燈（commit `89adcbe`，2026-09-27） |
| R-17 | P2 | 驗收發現 R-15 的 xlsx→exceljs 遷移造成功能倒退：exceljs 只讀 `.xlsx`，選檔視窗卻仍開放舊版 `.xls`，選了只會得到「讀取失敗」。改為不再開放 `.xls`（`CHART_DATA_EXTENSIONS`），直接選到 `.xls` 時提示「請另存為 .xlsx」；補 `tests/unit/io/chart-data-import-formats.test.ts`，全量 222 個測試檔、1,174 個測試通過（2026-09-28）；**後續修復**：exceljs 的 rich text／超連結／公式／日期儲存格原本變成 `[object Object]` 或長日期字串，改為依型別取值（commit `7368dfc`，2026-10-28） |
| R-17 | P1 | 徹底修復 CodeQL 檔案系統 TOCTOU 警告（Alert 25, 26, 51）：將 `html-editor-handlers.ts` 之 `openDocument` 檔案存取重構為原子 FileHandle 模式，在同一句柄完成 stat/read/truncate/write/re-stat，徹底消除任何二度 open 路徑之競態條件（2026-09-28）；**後續修復**：此重構讓 `handle.readFile()` 後的位移停在舊檔尾，`truncate(0)` 不會移動它，遷移後的 HTML 被寫在一段 NUL 位元組之後；改為 `handle.write(html, 0)`（commit `5fb2a00`，2026-10-28） |

## 接受、不改契約

| ID | 嚴重度 | 處理 |
|---|---|---|
| - | - | （無。所有已識別項目皆已妥善處理完畢） |

## 尚未宣稱範圍

- **沒有**在全套生產環境中執行 Electron 安裝包打包（`build:win`），僅確保開發模式、型別與維護門禁 100% 綠燈。

## 2027-01-02 上游裁決與模型設定核對

- `57a938fe67` 補上[上游清冊](docs/UPSTREAM.md)與 [#163 的相容性說明](docs/DEVELOPMENT.md#自訂模型的-thinking-引數)。只調整維護文件與查核水位，不改請求、產品畫面或依賴。
- Windows 維護檢查 33 項通過。提交、PR、issue、官網四項上游檢查均已核對，`--strict` 通過。
- Node 24.22.1、pnpm 10.10.0 以本機快取驗證。首次並行載入 Electron 遇到 Windows 錯誤 183，四份測試共 19 項通過，另一份未執行。確認 Electron 已安裝且版本吻合，再單獨補跑 `openai-model-options.test.ts`，9 項全過。未呼叫外部模型。程式內的舊版說明仍須配合產品測試另行修正。
- 全新安裝仍遇到 [#52](https://github.com/SanHsien/oh-my-ppt/pull/52) 的 npm 404。上游檢查通過與產品安裝分開記錄。

## 2027-01-02 說明中心與 Windows 建置

- `7323dccdd6` 以實際頁面重現舊版 JSON 提示，修正後說明、模型設定及請求選項三份測試共 11 項通過。沒有呼叫外部模型。
- Node 24.22.1、pnpm 10.10.0 使用既有快取依鎖檔安裝。七處相依路徑均載入 4.3.3 並能解析 YAML。型別檢查、Electron 建置與 Windows 維護檢查通過。
- Windows 完整套件測試使用獨立行程執行，第一次 1,344 項通過、15 項略過，兩個檔案有 3 項失敗。分開補跑圖表匯入及圖片事件測試，原有時限下分別 5 項及 4 項通過。沒有把補跑項目重複計入。
- [全新安裝](ROADMAP.md) 仍有外部套件 404。這次未更動匯入器、安裝來源或 CI。
