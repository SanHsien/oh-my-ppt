# 維護決策

## 2026-11-21：上游審查（`1f1da52` → `a1c740c`，1 筆 commit、0 筆新 PR、3 筆新 issue、網站 2.10.0 → 2.11.0）

| 項目 | 判斷 | 證據與觸發條件 |
| --- | --- | --- |
| `a1c740c`（`feat: v2.11.0`） | 跳過 | `git diff --numstat 1f1da52 upstream/main` 只有 `CHANGELOG.md`（+38/-0）與 `package.json`（+1/-1，版號）；`git ls-tree -r --name-only upstream/main` 的 `src/` 檔數仍是 534，**沒有任何 `src/` 變動**。CHANGELOG 宣稱的元素級 AI 編輯、清空對話、一鍵美化、38 種動畫、會話體檢、Linux 安裝包、用量統計等沒有公開原始碼可審，無從移植（同 2026-11-09 `1f1da52` 的判斷）。其中「修復 kimi 系列 temperature」：本 fork 已有使用者可切換的「關閉 temperature」選項（`src/main/agent-runtime/model/runtime.ts` 的 `disableTemperature`，設定頁說明點名 kimi），上游「固定送 1.0」的寫法看不到原始碼，不另做。fork 自有版號（2.6.1）不跟。**觸發條件**：上游把這些功能的原始碼推上 `main` 時逐項審查；有人回報 kimi 在關閉 temperature 後仍失敗時，改評估固定 1.0。 |
| open PR | 無新增 | `--strict` 報告 PR 水位 `#151` 之上無新項目。 |
| issue #158（Version Plan — v3.0） | 觀察 | OPEN，內文只有一張規劃圖與徵才字句，沒有可審的程式或缺陷。**觸發條件**：上游 `main` 出現 v3.0 對應的 `src/` 變動，或該 issue 補上具體項目清單。 |
| issue #159（可編輯 PPTX 導出缺少演講者備註） | 採用（fork 自行實作） | 缺陷在本 fork 同樣存在：`export:pptx` 從不讀 `speech/speech-script.md`，傳給 `writeHtmlToPptx` 的投影片沒有 `notes` 欄位。上游只回「感谢提供反馈」、未公開修正，因此依 issue 描述的行為自行實作：匯出時讀會話講稿，按頁碼取該頁段落（去掉標題行）寫入 `notes`；頁碼優先，只有沒有頁碼的段落才用標題比對，避免同名頁借到別頁講稿。另外實測 `@arcsin1/html2pptx` 0.2.1 把整段備註寫成單一 `<a:p>`、換行留在 `<a:t>` 裡，寫檔後以 `src/main/io/html-pptx/notes-paragraphs.ts` 改寫成每行一段、空行為空段落；備註母版由套件本身產生，但它的 theme 關聯指向投影片母版同一個 `theme1.xml`，Microsoft PowerPoint 會以「檔案損毀」（0x80070570）拒開；改寫步驟因此另複製一份 theme 給備註母版（新 `themeN.xml`＋關聯＋`[Content_Types].xml` override），測試釘住「備註母版有自己的 theme part」（2026-11-22 獨立驗收擋下後修正；先前那條測試釘住的正是壞掉的共用關聯）。同一輪也修：講稿含 XML 1.0 禁用字元（如 `\u0001`）時備註 XML 不合法，改寫時移除；頁碼只認標題開頭的數字，`## Slide 2: recap of slide 1` 不會被第 1 頁借走。圖片模式同樣帶備註（備註與投影片渲染無關）。測試 `tests/unit/export/pptx-speaker-notes.test.ts` 先紅（模組不存在）後綠。**PowerPoint 實測（2026-11-22）**：以 COM 每檔獨立行程開啟 `writeHtmlToPptx`＋`applySpeakerNotesToPptxFile` 產生的 5 份檔（單行、多段落、中日文與 emoji、控制字元、5 頁混合有無備註），全部開得起來、備註段落數與內容正確；修正前的產物照樣 0x80070570。**重開條件**：PowerPoint 開檔回報備註遺失或段落錯亂；或 `@arcsin1/html2pptx` 升版後自行輸出多段落，屆時移除改寫步驟。 |
| issue #160（設定中 codex 反代生圖失敗） | 跳過 | 已 CLOSED；上游判定是使用者的 codex 反向代理問題，不是 Oh My PPT 的缺陷，文字對話同樣失敗也指向代理端。本 fork 沒有可重現的程式路徑。**觸發條件**：有人用官方端點（非反代）重現同樣的自動生圖失敗。 |
| 網站 2.11.0 | 跳過 | `https://www.ohmyppt.cc/version.json` 回 `version: 2.11.0`；版本變動對應上述未公開原始碼的功能，文件不需跟進。 |

Baseline 推進：`reviewed_through` → `a1c740cd33c04efac736e1dafe4f36f7117cbcf7`、`reviewed_issue_through` → 160、`reviewed_website_version` → 2.11.0、`reviewed_date` → 2026-11-21。

## 2026-11-12：Dependabot 警示 #74 fast-xml-parser 改以 pnpm override 修補

**背景**：GHSA-474x-hrwr-fgx4（CVE-2026-126066，stop-node 標籤掃描的二次方 CPU 消耗）影響 `<= 5.11.2`，修補版 5.12.0。傳遞路徑是 `@arcsin1/pptx2json@0.2.1` 把 `fast-xml-parser` 釘死在 `5.11.2`，Dependabot 能解析的最新版也是 5.11.2，因此更新 run 以 `update_not_possible` 失敗。

**處置**：`package.json` 的 `pnpm.overrides` 加入 `"fast-xml-parser": "^5.12.0"`，`pnpm install --lockfile-only` 只改動 `fast-xml-parser` 的兩處條目（5.11.2 → 5.12.0），其餘鎖檔不動。與 `ws`、`js-yaml` 等既有安全 override 同一寫法；覆蓋範圍是整個依賴樹，目前只有 `pptx2json` 一條路徑使用此套件。

**驗證（2026-11-12，Windows 原生）**：`pnpm install --frozen-lockfile --ignore-scripts` 解析為 `fast-xml-parser` 5.12.0、`pptx2json` 0.2.1；`pnpm test` 239 個檔案、1331 項通過、15 項既有 skip；`pnpm typecheck:node` 通過；`tools\dev_check.ps1` 全綠；以 jszip 合成一份最小 pptx，經 `parse()` 解析成功，文字與 XML 跳脫正確（`&amp;`、`&lt;`）。

**重開條件**：無（修補已套用）。若 `@arcsin1/pptx2json` 升到會自行釘到 5.12.0 以上的版本，可移除此 override，並以 `pnpm why fast-xml-parser` 確認。

## 2026-11-09：上游審查（`4cd11c6` → `1f1da52`，1 筆 commit、0 筆新 PR、2 筆新 issue、網站 2.9.0 → 2.10.0）

| 項目 | 判斷 | 證據與觸發條件 |
| --- | --- | --- |
| `1f1da52`（`feat: v2.10.0`） | 跳過 | `git diff --numstat 4cd11c6 upstream/main` 只有 `CHANGELOG.md`（+46/-0）與 `package.json`（+1/-1，版號）；`git ls-tree -r --name-only` 計 `src/` 檔數 `4cd11c6` 與 `upstream/main` 皆 534，**沒有任何 `src/` 變動**。CHANGELOG 宣稱的資產工作台、單頁換版式、大綱編輯、版式 AI 生成 Agent、統一選模型彈窗等功能沒有公開原始碼可審，無從移植（同 2026-10-24 `e669aa9` 的判斷）。其中「修復創建草稿互相覆蓋」「失敗提示改白話」亦無原始碼可對照。fork 自有版號（2.6.1）不跟，未把上游 CHANGELOG 段落併入本 fork 的 `CHANGELOG.md`。**觸發條件**：上游把這些功能的原始碼推上 `main` 時，逐項審查。 |
| open PR | 無新增 | `--strict` 報告 PR 水位 `#151` 之上無新項目；`gh pr list --repo arcsin1/oh-my-ppt --state open` 仍是 #150、#143、#106，編號皆低於水位，前幾輪已審（#150 見 `docs/UPSTREAM.md` 2026-10-17 列），此次無新 head 需讀 diff。 |
| issue #156（Windows 演示預覽包被 360 誤報木馬） | 不處理 | 已 CLOSED。上游回覆原因是安裝檔沒有程式碼簽章，屬啟發式誤報，可關閉防毒後安裝，或把預覽包打成 zip 直接開 `index.html`。本 fork 同樣沒有程式碼簽章憑證，無原始碼可修；`README.md` 的安裝段不另加防毒誤報說明（避免替未驗證的第三方防毒行為背書）。**觸發條件**：本 fork 的 Release 安裝檔有人回報被同類防毒攔截，或維護者取得簽章憑證時改走簽章流程。 |
| issue #157（"Is the editor not open source?"） | 不處理 | 仍 OPEN，為提問；上游回覆編輯器開源、可本機執行並提供安裝檔，連結指向 v2.10.0 release（資產只有 `mac_arm64.dmg`、`mac_x64.dmg`、`win.exe`）。但 `main` 上 v2.10.0 沒有對應 `src/` 變動（見上列），表示上游發版內容與公開原始碼脫節；這是上游 repo 的事，本 fork 的 `src/` 以 `4cd11c6` 為止的公開內容為準。**觸發條件**：上游公開對應原始碼時回到上列 `1f1da52` 的觸發條件。 |
| 網站 2.10.0 | 跳過 | `https://www.ohmyppt.cc/version.json` 回 `version: 2.10.0`；版本變動對應上述未公開原始碼的功能，本 fork 沒有這些功能，文件不需跟進。 |

Baseline 推進：`reviewed_through` → `1f1da525616f1508111b820800865c7783ca7145`、`reviewed_issue_through` → 157、`reviewed_website_version` → 2.10.0、`reviewed_date` → 2026-11-09。

## 2026-11-08：Dependabot #73（minimatch，GHSA-g3hv-75wg-m249，`>= 7.0.0, < 11.0.1`）— 只在開發工具鏈，判定可容忍並關閉告警

**現況**：#73 建立於 2026-11-07T15:39:06Z，`dependency.scope` 為 `development`，唯一修補版 11.0.1（`gh api repos/SanHsien/oh-my-ppt/dependabot/alerts/73`）。公告範圍已不含 3.x、5.x（見下方 2026-11-04 條目的狀態更新），lockfile 內落在範圍的是 9.0.9、10.2.5、10.2.6。

**可達性（2026-11-08 實測）**：`pnpm why minimatch --prod` 只出現 `exceljs` → `archiver`／`unzipper` 底下的 3.1.5 與 5.1.9，兩者都在公告範圍之外；`pnpm why minimatch --dev` 才出現 9.0.9 與 10.2.5／10.2.6，消費者是 `eslint` 9.39.5 與其外掛（`eslint-plugin-react`、`eslint-plugin-react-hooks`、`eslint-plugin-react-refresh`、`@electron-toolkit/eslint-config-ts`、`@electron-toolkit/eslint-config-prettier`）以及 `electron-builder` 26.15.3。這些只在維護者本機與 CI 的 lint／打包階段跑，不進安裝檔的執行期。

**為什麼不升到 11.0.1**：11 的 CommonJS 匯出形狀改變（2026-11-04 條目），全域 override 會弄壞 `eslint` 與 `electron-builder` 的 minimatch 呼叫（`electron-builder` 用到 minimatch 10 的 `expand`，見「無官方修補版的三項依賴」段）。本次沒有另外實測 11.0.1 對這兩個工具的影響，是依上述已實測的 voxavatar 結果與依賴樹推定。

**決定**：不改 manifest／lock；以 `tolerable_risk` 關閉 #73。漏洞是 minimatch 處理特製 glob 模式時的放大（DoS），觸發它要把攻擊者控制的模式交給 lint／打包階段，而這些模式來自維護者自己的設定檔與 `package.json`，且影響只是本機建置變慢，不是使用者端或資料外洩。與 2026-11-04 條目不同的是：當時 3.x／5.x 的 `exceljs` 執行期路徑在範圍內所以保持開啟；範圍縮成 `>= 7.0.0` 之後執行期路徑已不在內，開啟告警不再對應任何可行動項目。
**副作用**：Dependabot 的 `npm_and_yarn ... for minimatch` 資安更新 run 在 2026-11-03 與 2026-11-07 都 failure（run #1686755361、#1686778250 等），原因是它無法解析出可用的 11.x 組合；關閉告警後這類 run 預期停止，**尚未驗證**，關閉後要看下一次排程。
**重審條件**（任一成立）：`pnpm why minimatch --prod` 出現 `>= 7.0.0, < 11.0.1` 的版本；`eslint` 或 `electron-builder` 發布改用 minimatch >= 11 的版本；公告把範圍再擴大。

## 2026-11-08：`http-cache-semantics` 公告已撤回，本地 patch 保留

`gh api advisories/GHSA-ch52-4w7c-c8xp --jq .withdrawn_at` 回 `2026-10-28T21:13:39Z`；`gh api "repos/SanHsien/oh-my-ppt/dependabot/alerts?state=all"` 沒有 `http-cache-semantics` 的告警（2026-11-08）。因此「無官方修補版的三項依賴」段對它的「仍在 audit」「不得 dismiss」已不適用，Dependabot 對該套件沒有可行動項目。

**決定**：`patches/http-cache-semantics@4.2.0.patch` 與 `tests/unit/security/dependency-boundaries.test.ts` 的對應斷言**保留**：patch 已被測試釘住且無害，拿掉要動 `patchedDependencies` 與 lockfile，沒有收益。
**重審條件**：下次升級 `http-cache-semantics` 或需要動 `patchedDependencies` 時，一併評估移除；`braces`、`sprintf-js` 兩筆不受影響。

## 2026-11-08：產品 CI 加上 `pnpm run build` 步驟

**背景**：2026-11-07 發 v2.6.1 前發現 `main` 的打包早已壞掉。Dependabot #46 把 `slate-react` 升到 0.147.5，鎖檔的 `slate-dom` 仍是 0.124.1，打包報 `"copyNodeInUse" is not exported`；CI 只跑型別檢查與 vitest，兩者都不打包，所以一直是綠的。`42ee3b9` 把 `slate-dom` 改成直接依賴後修好。

**決定**：在 `product tests (windows / node 24)` job（已是 branch protection 必要檢查）於安裝後加 `pnpm run build`（`electron-vite build`，產出 main／preload／renderer）。**不跑 electron-builder**：不產安裝檔，維持 CI 時間；打包層級的問題留給發版流程。這只加在 CI；本機 `tools\dev_check.ps1` 仍不跑產品構建（見 AGENTS.md）。

**證據**：在 worktree 把 `package.json`／`pnpm-lock.yaml` 退回 `42ee3b9~1`（slate-dom 0.124.1）後 `pnpm run build` exit 1，訊息為 `"copyNodeInUse" is not exported by ".../slate-dom@0.124.1_slate@0.147.4/.../index.es.js", imported by ".../slate-react@0.147.5_.../index.es.js"`；回到目前 `main` 則 exit 0（`✓ built in 14.50s`）。
**重審條件**：該步驟耗時讓 job 逼近 30 分鐘 timeout，或需要驗證安裝檔層級問題時再考慮加 electron-builder。

## 2026-11-04：Dependabot #72（minimatch，GHSA-g3hv-75wg-m249）— 延後，有證據

**現況**：公告的 `vulnerable_version_range` 為 `< 11.0.1`，唯一修補線是 11.0.1，lockfile 裡 3.1.5、5.1.9、9.0.9、10.2.5、10.2.6 都被算進去。要讓告警關閉，每個消費者都得跑在 11.0.1 上。

**為什麼不能只靠 lockfile／overrides**：minimatch 11 的 CommonJS 匯出是具名物件（`typeof m.minimatch === "function"`，但 `m.default` 為 `undefined`），不再像 3.x 那樣 `module.exports` 本身就是函式。綁住舊版的消費者：
- `exceljs@4.4.0`（**執行期依賴**）→ `archiver@5.3.2` → `archiver-utils` → `glob@7.2.3` → `minimatch@3.1.5`；`exceljs` → `unzipper@0.10.14` → `fstream` → `rimraf@2.6.3` → `glob@7.2.3`。
- 各 `eslint@9` 相關套件（`@eslint/config-array`、`@eslint/eslintrc`、`@electron-toolkit/eslint-config-*`）→ `minimatch@3.1.5`。
- `filelist`、`archiver@5.3.2` → `readdir-glob@1.1.3` → `minimatch@5.1.9`（後者亦在執行期）。

**實測（在姊妹 repo voxavatar 上，同一批套件：glob@7.2.3、dir-compare）**：`overrides: { "minimatch": "11.0.1" }` 後，`dir-compare` 的 `compareSync` 丟 `(0 , minimatch_1.default) is not a function`；`glob@7.2.3` 的 `sync("*.json")` 丟 `Cannot read properties of undefined (reading 'charAt')`。本 repo 沒有另外實測，是依相同套件版本與 `pnpm why minimatch` 的依賴樹推定；exceljs 在執行期，風險比 voxavatar 更高，所以不套全域 override。

**決定**：不改 manifest／lock、不 dismiss，告警保持開啟。漏洞類型是 minimatch 處理特製 glob 模式時的放大（DoS）；本次沒有逐一稽核各消費者的模式來源，所以不以「用不到」為由 dismiss。
**重審條件**（任一成立就重看）：`exceljs`／`archiver`／`archiver-utils`／`glob` 發布改用 minimatch ≥ 11（或放寬範圍）的版本；`pnpm why minimatch` 不再出現 < 11 的版本；公告新增 3.x、5.x、9.x、10.x 的修補版。

**狀態更新（2026-11-07）**：GHSA-g3hv-75wg-m249 在 2026-11-04T16:50:04Z 被更新，`gh api advisories/GHSA-g3hv-75wg-m249` 現在回報 `vulnerable_version_range` 為 `>= 7.0.0, < 11.0.1`（不再涵蓋 3.x、5.x）。2026-11-03 Dependabot 失敗的 job（run 41628835765 等三次）之後，`gh api repos/SanHsien/oh-my-ppt/dependabot/alerts?state=open` 回 0 筆，`alerts/72` 回 HTTP 410「has been withdrawn」。lockfile 仍有 9.0.9、10.2.5、10.2.6，結論不變：不套全域 override；重審條件照舊。

## 2026-11-02：上游審查（`b937ae5` → `4cd11c6`，3 筆 commit、0 筆新 PR、2 筆新 issue、網站 2.9.0 不變）

| 項目 | 判斷 | 證據與觸發條件 |
| --- | --- | --- |
| `b83b2d1`、`753ec2b` | 跳過 | `git show --stat` 只動 `README.md`／`README_EN.md` 與 `docs/images/OhMyPPT.png` → `ohmyppt.webp`，無 `src/`。本 fork 的 README 已繁中化並去廣告。 |
| `4cd11c6` | 跳過 | 只改 `README.md` 2 行：贊助商「透明人」的推廣連結 `aff=` 參數。贊助推廣內容本 fork 不採用（同 2026-10-24 判斷）。 |
| issue #154（換模型後 API 驗證失敗、上傳參考檔報錯） | 不處理 | 錯誤字串 `"auto" tool choice requires --enable-auto-tool-choice and --tool-call-parser` 是使用者自架推論伺服器（vLLM 類）未開工具呼叫的伺服器端設定；`grep -rn "toolChoice\|tool_choice" src --include=*.ts` 無命中，本 fork 不自行指定 tool_choice。第一項只在特定模型（GLM5.3F）發生，其他模型皆通過，同為伺服器端差異。**觸發條件**：有人在本 fork 以標準 OpenAI 相容端點重現。 |
| issue #155（內建 agent 讀外部目錄、聯網查詢） | 不處理 | 功能請求，上游未回應；本 fork 的 agent 工具集中在 `src/main/agent-runtime/tools/deck-tools.ts`，擴大檔案系統與網路權限會動到產品主流程與安全邊界。**觸發條件**：維護者決定開放 agent 外部資料來源時再評估。 |
| 網站 | 無變動 | `--strict` 報告「Documentation website: up to date」（2.9.0）。 |

Baseline 推進：`reviewed_through` → `4cd11c6`、`reviewed_issue_through` → 155、`reviewed_date` → 2026-11-02。

## 2026-10-24：上游審查（`56bc56d` → `b937ae5`，8 筆 commit、0 筆新 PR、2 筆新 issue、網站 2.8.0 → 2.9.0）

| 項目 | 判斷 | 證據與觸發條件 |
| --- | --- | --- |
| `c76db48`、`bcad5e5`、`ea24020`、`d275af6`、`201bd24`、`8e8a7ae`、`b937ae5` | 跳過 | 只動 `README.md`／`README_EN.md` 與贊助商圖片（`docs/images/crazyToken-*.webp`、`mixtoken.png`）。本 fork 的 README 已刪簡中版並清除上游廣告與贊助 QR Code（`README.md` 145 行起），贊助商內容含推廣連結，不採用。 |
| `e669aa9`（`feat: v2.9.0`） | 跳過 | `git diff --stat 56bc56d upstream/main` 全部 7 個檔案是 CHANGELOG、兩份 README、三張圖與 `package.json` 版本號，**沒有任何 `src/` 變動**：CHANGELOG 宣稱的思維畫布、版式庫、AI 風格、快捷鍵等功能沒有公開原始碼可審，無從移植。fork 自有版號（2.6.0）不跟。**觸發條件**：上游之後把這些功能的原始碼推上 `main` 時，逐項審查。 |
| issue #152（快捷鍵） | 不處理 | 提問，上游已回覆「v2.9.0 已加入部分快捷鍵」，但該版沒有公開原始碼，本 fork 無對應修正可做。 |
| issue #153（自訂模型設定、騰訊報錯） | 不處理 | 內文只有一張截圖，無錯誤訊息；`grep -rniE "tencent|腾讯|hunyuan" src --include=*.ts` 無命中，本 fork 沒有騰訊專屬路徑，無法判斷、也無可重現的步驟。**觸發條件**：有人在本 fork 回報同類錯誤並附文字訊息。 |
| 網站 2.9.0 | 跳過 | 版本號變動對應上述未公開原始碼的功能；本 fork 沒有這些功能，文件不需跟進。 |

Baseline 推進：`reviewed_through` → `b937ae5`、`reviewed_issue_through` → 153、`reviewed_website_version` → 2.9.0。

## 2026-10-24：依賴安全修補（Dependabot #52／#53／#55 與 pnpm audit 高風險項）

**已修補（lock 與範圍內）**：`vite` ^7.3.7（原 7.3.6，high）、`zod` ^4.6.7（high）、`undici` ^8.12.3（high），`happy-dom` ^21.0.4（high，僅測試環境 devDependency，跨一個主版，單元測試全數通過）。傳遞依賴以 override 補下限，且選擇器限定父套件，避免波及 openai 對 undici 的 optional peer 範圍（`>=5 <9`）：`node-gyp>undici` ^6.29.1、`@electron/get>undici` ^7.30.1，另有 `fast-uri` ^3.1.9。lock 另有幾項隨之重新解析的小變動：`rollup` 4.60.1 → 4.65.0（vite 的依賴）、`@types/ws` 多一份 8.18.2、`@napi-rs/lzma-linux-x64-gnu` 1.5.1（optional 平台 binding）；`ws` 8.21.3、`picomatch` 4.0.4、`tinyglobby` 0.2.16 因去重而移除。這些是真實安裝的 registry 套件，沒有 parent 自帶 bundle 的情形，舊版已從 lock 消失。

**Dependabot #52（braces）、#55（sprintf-js）**：兩筆 advisory 已被 GitHub 撤回（`withdrawn_at` 分別為 2026-10-23、2026-10-22），無需修補，警報應自行關閉，本輪不 dismiss。2026-10-10 加的 `braces`、`sprintf-js` 本地 patch 仍保留，是否移除另案決定。

**Dependabot #53（http-cache-semantics，GHSA-ch52-4w7c-c8xp）— 延後，有證據**：advisory 的 `first_patched_version` 仍為空。npm 在 2026-10-04 出了 4.3.0，雖然超出 advisory 標示的 `<= 4.2.0`，實測仍有問題：對 4.3.0 與 4.2.0 各用「shared cache、`max-age=60` 加 `Set-Cookie` 的回應」配 `max-stale=99999999` 的請求，兩者的 `maxAge()` 都是 0，`evaluateRequest` 都回傳可直接使用的 hit（未要求重新驗證）；4.2.0 到 4.3.0 的 `index.js` 差異只有 `Vary` 比對、`status()` 與型別註解，沒有 max-stale 處理。所以升到 4.3.0 只會讓警報消失、漏洞還在，不採用。維持現行本地 patch（`patches/http-cache-semantics@4.2.0.patch`，已由 `tests/unit/security/dependency-boundaries.test.ts` 驗證），不 dismiss。**重審條件**：上游修掉 max-stale（`first_patched_version` 出現，或 4.3.0 之後的版本在上述情境要求重新驗證）。

**`electron` 41.10.7 → 42.11.18（修補 Dependabot #56–#71 共 16 筆 electron 警示，最高需 42.11.16）— 已升級；先前的「42 封裝版卡住」是冒煙腳本自己的問題**：前一輪在 42 上看到冒煙無輸出、無報告，歸因於 Electron 42。重做後證明不是：冒煙入口用 `esbuild --packages=external` 打包時，tsconfig 路徑別名 `@shared/*` 沒被解析，主程序在 ESM 連結階段丟出 `ERR_MODULE_NOT_FOUND: Cannot find package '@shared/model-timeout'`，Electron 跳出模態錯誤對話框等人按「確定」，程序因此不退出、也沒寫報告（90 秒計時器在匯入階段之後才設）。同一份壞掉的打包在 Electron 41.10.7 上也一樣卡住，可直接證明與主版本無關。補上 `--alias:@shared=./src/shared --tsconfig=tsconfig.node.json --external:./index.js` 後，41.10.7 與 42.11.18 都在約 13 秒內 exit 0、`success: true`、`packaged: true`、`blockedRequests: []`、資料庫 `migrated`／`persistedAfterReopen`／`idempotentInit` 皆 true、`contextIsolation` true、`nodeIntegration` false。extract-zip 1.0.6 的 `ERR_PNPM_UNUSED_PATCH` 這次未重現（lock 內仍是 1.0.5 加既有 patch，lock 只動 electron 與兩個 `@electron-toolkit` peer 標記）。驗收見本 PR。**教訓**：冒煙腳本若沒有輸出，先查有沒有殘留的模態對話框與行程，再懷疑被測版本；腳本的打包旗標要寫進文件（見 `docs/DEVELOPMENT.md`）。

**Dependabot PR #36（GitHub Actions 群組）**：workflow 檔不在本輪警報的 manifest 範圍，保留開啟。

**`app-builder-lib` 鎖在 26.15.3**：重新解析後，`electron-builder-squirrel-windows@26.8.1` 底下的 `app-builder-lib` 會漂移到 26.18.0（既有 override `^26.15.0` 允許），連帶新增 `@electron/rebuild` 4.2.1、`node-abi` 4.40.0、`builder-util` 26.16.0、`electron-publish` 26.18.0、`pkijs`、`asn1js`、`@noble/hashes`。這些與任何警報無關，也沒有打包驗收，因此把 override 收緊為 `app-builder-lib: 26.15.3`，lock 與 main 的 26.15.3 一致。代價是之後要升 electron-builder 時需一併改這個 override。

驗收：`pnpm install --frozen-lockfile`、`pnpm typecheck`、`pnpm test`（231 檔通過、1 檔略過；1,218 項測試通過，其中 `image-generation-handlers` 兩項曾在全套同時執行時逾時 20 秒，單獨與重跑全套皆通過）、`pnpm build`、`tools/dev_check.ps1` 全部通過。必要 CI 只跑 Python（`dev_check.ps1`），不安裝 pnpm lock 也不跑 JS 測試，所以上述 JS 證據都來自本機。`pnpm audit` 由 8 high／14 moderate／6 low 降為只剩 http-cache-semantics（high）與 electron（high 1／moderate／low，上述延後）。

**Windows 封裝冒煙（本 PR 的最終依賴，Electron 41.10.7）**：以本 PR 最終 lock（frozen install、`electron` 41.10.7、上述 override）執行 `electron-vite build`，用 esbuild 把 `tools/windows-security-smoke.ts` 打包成 `out/main/security-smoke.mjs`，再 `electron-builder --dir --win --x64 --publish never --config.extraMetadata.main=./out/main/security-smoke.mjs` 產生未發布的 x64 目錄包並執行：exit 0、約 9 秒完成，報告 `success: true`、`packaged: true`、`versions.electron` 41.10.7、`blockedRequests: []`、資料庫 `migrated`／`persistedAfterReopen`／`idempotentInit` 皆為 true、renderer 以 contextBridge 讀回 session、`contextIsolation` true、`nodeIntegration` false。optional ffmpeg 未內建，不宣稱 MP4 匯出通過。上文 Electron 42 的對照實驗用的是另一組依賴（electron 42.11.18、extract-zip 暫釘 1.0.5，其餘同第一個 commit）；Electron 41 的基準對照則用第一個 commit 的依賴，兩者與此最終組合的差別只在 override 選擇器與 `app-builder-lib` 釘版。

## 2026-10-17：採納上游 v2.8.1 字體修復、升級 html2pptx 0.2.1、推理模型支援與 PR/Issue 深度處理（升版 v2.6.0）

審查 4 筆 commit、3 筆 PR、0 筆 issue，網站版本 1 項。全面採納並移植上游 v2.8.1 核心修復與社群 PR #150 深度成果，升版至 `v2.6.0`。

### Commit 與核心功能採納

| 項目 | 判斷 | 成果與理由 |
| --- | --- | --- |
| `f5f311c`、`539c9cb`（吸收 PR #149 字體方案） | 採用 | 移植字體嵌入容器格式（裸 TTF sfnt 載荷修復 Mac PowerPoint 粗體渲染）、`aria-hidden="true"` 裝飾文字在背景繪製時的保護、CSS class transform 動畫保護；升級 `@arcsin1/html2pptx: 0.2.1`。 |
| `610e8c3`（來自 PR #150，推理模型 16k 下限） | 採用 | 在 `src/main/agent-runtime/model/output-budget.ts` 實作 `resolveAgentOutputBudget`，確保頁面寫入輪次具備 16384 token 輸出下限，徹底解決 DeepSeek R1 / o1 / o3 思考過程耗盡 4096 預算導致「頁面未寫入」之核心缺陷。 |
| `8ad2251`（來自 PR #150，單頁寫入工具 pageId 放寬） | 採用 | 單頁寫入工具 `update_single_page_file` 的 `pageId` 放寬為可選，當模型漏傳時自動沿用已鎖定之目標頁，消除 schema 驗證失敗拒絕寫入之風險。 |
| 模型超時放寬 | 採用 | `PROFILE_DEFAULT_TIMEOUT_MS.agent` 從 10 分鐘放寬至 20 分鐘，支援長鏈路推理思考。 |
| `950fab7`、`56bc56d` | 跟隨上游 | 上游發版 commit。本 fork 自有版號體系推進至 `v2.6.0`。 |

### PRs 處理與狀態

| 項目 | 狀態 | 處置結論 |
| --- | --- | --- |
| 上游 PR #149（字體保真修復） | 已合併 | 已由上游吸收進 `f5f311c`，本 fork 已完整移植代碼與測試。 |
| 上游 PR #150（PPTX 導出相容性、字體嵌入與生成鏈路 6 項修復） | OPEN | 深度審查 honquyn 之 11 筆提交：已吸收其核心的「推理模型 16k 輸出預算下限」、「單頁工具 pageId 放寬可選」與「agent 20 分鐘超時」；其字體嵌入與 `@arcsin1/html2pptx: 0.2.1` 升級已覆蓋其導出相容性修復。 |
| 上游 PR #151（Feat/v2.8.1） | 已合併 | 發版 PR，內容已全數包含在上述 commit。 |
| 上游 PR #143（本機 MCP Bridge） | OPEN | 涉及 64 檔核心架構變動，與本 fork 本地離線架構存在部分重疊，維持追蹤。 |
| 上游 PR #106（GSAP 動畫支援） | OPEN | 實驗性功能，尚未被上游合入，維持追蹤。 |

### Issues 處理與狀態

- 上游 Issues：最新 issue 水位為 #146。
  - #146（內網代理與模型拉取）：已由上游 `0226f94` 解決。
  - #138、#135、#117、#94 等 open issue 為使用者需求提案（如請求 Linux 版、Codex 登入等），本 fork 聚焦 Windows 11 原生，無須採取動作。

### 驗證與發布

- 雙端型別檢查：`pnpm run typecheck` 零錯誤。
- 全量單元測試：`pnpm test`（231 檔通過，1 檔 5 個實驗測試略過，1,218 測試全過，0 失敗）。
- 應用構建：`electron-vite build` 打包通過。
- 版本號推進：`2.5.4` → `2.6.0`。發布 GitHub Release 與 Tag `v2.6.0`。

## 2026-10-07：合併 Dependabot PR #33（生產依賴群組）

合併 PR #33（`production-minor-and-patch` 群組更新）：
- `@google/genai` 2.24.0 → 2.25.0
- `@langchain/anthropic` 1.5.11 → 1.5.12
- `@langchain/core` 1.2.13 → 1.2.14
- `@langchain/langgraph` 1.4.18 → 1.4.19
- `@langchain/openai` 1.6.0 → 1.6.2
- `isomorphic-git` 1.42.4 → 1.43.0
- `katex` 0.18.9 → 0.18.10
- `langchain` 1.5.14 → 1.5.15
- `lucide-react` 1.49.0 → 1.52.0
- `mdast-util-from-markdown` 2.0.3 → 2.1.0

驗證結果：`tools/dev_check.ps1` 全過、`pnpm typecheck`（Node/Web 雙端）零錯誤、`pnpm test`（223 檔、1,177 通過、10 跳過）全過。

## 2026-09-30：依賴 PR #14–#20 收尾（第二批）

`@arcsin1/pptx2json` 0.1.12（#16）已合併；`react-router-dom` 7.18.4 與 `@langchain/langgraph` 1.4.18
已隨 #16 的鎖檔進入 main（#17、#18 失效關閉）。採用前跑過 `pnpm typecheck` 與 `pnpm test`（223 檔全過）。

**延後**：

| 套件 | 提案 | 延後原因 | 觸發條件 |
| --- | --- | --- | --- |
| `nanoid` | 5 → 6（#15） | 主版，模組／執行期契約變動，ID 產生處無測試覆蓋 | 5.x 停止修補，或補上覆蓋測試 |
| `electron` | 39 → 41／44（#19、#20） | 主版，需在 Windows 實跑打包 App 並冒煙測試，PR CI 不涵蓋 | 39 不再支援或安全修補需要；一次只升一個目標主版並附冒煙紀錄 |
| `pytest`／`ruff` 下限 | 提高下限（#14） | 維持 `freshness-hold` 標記的相容下限，升下限無新功能 | 維護測試需要新 API 時 |
| `@libsql/client` | 0.14 → 0.18（#22） | 0.x 跨四個小版且帶原生 `libsql` 0.4 → 0.5；Vitest 全過，但打包後 App 的資料庫載入未驗證，牽涉使用者資料 | 實跑打包 App 並確認既有資料庫可開啟、遷移可跑 |

`vitest` 5.0.2（#23）已合併：`pnpm typecheck` 與 `pnpm test`（223 檔）全過。

Dependabot 已對 `nanoid`、`electron` 主版與 `pytest`／`ruff` 加 `ignore`。

## 2026-09-30：依賴 PR #7–#12 收尾

`pytest`／`ruff` 的相容下限保留並標記理由，未採用 #7 單純提高下限的提案；
`prettier` 3.9.9、`@google/genai` 2.24.0、
`katex` 0.18.9 與 TypeScript 6.0.3 已從 #8、#10–#12 的差異採用。
TypeScript 6 不再接受原有的 `baseUrl` 設定，因此改為相對的 `paths` 值。
KaTeX 同步更新內嵌的 JS／CSS；既有工作階段在開啟時比對這兩個資源，不一致就重新複製。
auto-render 腳本與 20 個 `.woff2` 字型的內容沒有變動。
產品型別檢查、Vitest 與 Windows 維護 gate 是本次驗收條件。

#9 的 `@types/node` 26 延後：目前型別基線是 22，專案仍允許 Node.js 20 起執行，
直接改用 26 的型別可能讓產品使用較新 Node 才有的 API。Dependabot 暫時忽略 23 以上；
當執行期最低版本與產品 CI 都升到相應 Node 主版後重新審查。

## 2026-09-12：建立 Windows-first 維護型 fork

**決定**：fork `arcsin1/oh-my-ppt`，保留 Apache License 2.0 與完整 Git 歷史。本線預設分支用 `main`。本線聚焦繁中文件、Windows 開發 gate、Windows CI，以及逐筆審查的上游追蹤。

**理由**：Oh My PPT 是目前極具實用價值的開源本地優先 AI 簡報排版引擎，結合 Electron、可編輯 HTML 與本地模型相容架構。本 fork 補足 Windows 11 原生開發／驗收骨架、繁體中文入口，以及可審計的上游追蹤機制。

**限制**：
- 不把 fork 包裝成原創專案，不移除原作者與官方連結。
- 維護 gate 不預設強加龐大的 Electron 完整構建。
- 上游更新必須逐筆審查。

## 2026-09-12：上游檢查涵蓋 Commit、PR 與 Issue 三面向

**決定**：`check_upstream_updates.py` 以 `--state all` 收集上游 PR 與 Issue，並追蹤 Commit SHA。`gh` 失敗時 fail closed（exit 2）。
首次審查水位鎖定：
- Commit: `6d1b08bf3b0c91bb25c4372fa67222f40e086720`（`feat: v2.5.0 doc`）
- PR: `#143`
- Issue: `#142`

**理由**：排程報告必須確保「未檢查」與「沒有新變更」截然分明，並只追蹤增量變更。

## 2026-09-12：維護門禁與產品依賴解耦

**決定**：`tools/dev_check.ps1` 僅依賴輕量 Python 維護工具（pytest, ruff），秒級完成靜態分析、契約測試與文件檢查；避免因 Electron / Node 原生模組安裝耗時而拖慢日常 gate 執行效率。

**理由**：對齊 SanHsien 體系其他維護 fork 的標準規範，確保一鍵驗收精準且高效。

## 2026-09-12：日常直接推 main

**決定**：日常維護修改在本機跑 `tools\dev_check.ps1` 後直接推 `origin/main`。Dependabot 與外部貢獻仍走 PR，合併前讀 diff。

**理由**：對齊 SanHsien 體系其他維護 fork 的治理規範。

## 2026-09-13：修復上游 v2.5.0 斷裂之單元測試與 Windows 11 原生相容性

**決定**：
1. 修復 `src/main/generation/source-plan.ts` 中上游遺留之 TypeScript 型別錯誤（`targetLength` 參數傳遞）。
2. 解鎖原生 Electron 測試二進位檔環境，補齊 `docs/design/node-agent-runtime-prompt-inventory.md`。
3. 升級 `@arcsin1/html2pptx` 至 `0.0.15`，並在 `vitest.config.ts` 加入別名 fallback，確保開源 fork 端不依賴原作者本機私有路徑。
4. 全面更新因上游 v2.5.0 提示詞詞彙重構（`canvas-scenario.ts`、`SKILL.md`、`catalog.md`）所導致的 30+ 處過期字串斷言（`layout-budget.test.ts`、`layout-catalog.test.ts`、`size-layout-skills.test.ts`、`source-plan.test.ts`、`source-grounding.test.ts` 等）。
5. 針對 Windows 11 原生環境規範路徑正規化（`path.resolve`）、CRLF 換行處理、非管理員符號連結 `EPERM` 捕捉，以及 SQLite 資料庫清理之暫存目錄釋放保護。
6. 全量測試門禁達成 220 個測試檔、1,170 個測試全數通過（0 failed, 10 skipped）。

**理由**：確保任何在 Windows 11 上參與協作的開發者與自動化代理程式，皆能獲得完全一致、確定性的綠燈驗收體驗。

## 2026-09-13：全庫簡體中文轉繁體中文、README 去廣告統一、上游評估與發布

**決定**：
1. 移除 `README.zh-CN.md`，不再保留簡體中文版 README。
2. 統一 `README.md`（繁體中文）與 `README.en.md`（英文鏡像）之章節架構、功能描述與文件連結；全數移除上游個人贊助 QR Code（微信/支付寶）、社群群組（微信群/QQ群/Discord）與贊助者廣告清單。
3. 針對 README 中沿用之上游簡體中文介面截圖，標註「初期圖片來源為上游，供參考用；後續將以繁體中文重新截圖」。
4. 將全專案（包含文件 `CHANGELOG.md`、`SponsorsList.md`、`FORK.md`、`REVIEW.md`、UI 語系 `src/renderer/src/i18n/zh.ts`、84 組風格庫 `resources/styles/*/style.json` 與 `preview.html`、原始碼註解與測試）之簡體中文全面轉換為繁體中文。
5. 上游狀態審查：上游 `arcsin1/oh-my-ppt` 最新 commit 維持於 `6d1b08b`（即 `v2.5.2`），無新提交需要合併；社群 PR #143（MCP Bridge）與 PR #139（OrcaRouter）目前均在上游開啟（OPEN）未合併狀態，且 PR #143 變更涉及 64 個核心檔案，評估維持追蹤、待上游主線審查合併後再行引進。
6. Tag 與 Release 管理：清理歷史舊版 tag，僅保留最新版本 tag `v2.5.2`，並於 `SanHsien/oh-my-ppt` 補發正式 GitHub Release。

**理由**：落實使用者對繁體中文優先、無廣告、介面一致性與乾淨發布的要求。
## 2026-09-13：聚焦純 Windows 11 平台維護，移除 macOS 與 Linux 相關代碼與資源

**決定**：
1. 專案轉為純 Windows 維護模式，刪除所有 macOS 與 Linux 平台相關檔案（`build/entitlements.mac.plist`、`build/icons/icon.icns`、`resources/slide-pack-darwin-arm64`、`resources/slide-pack-darwin-amd64`）。
2. 清理 `electron-builder.yml` 與 `package.json` 中的 `mac`、`dmg`、`linux`、`deb`、`appImage` 構建目標與相應 script。
3. 清理主進程與渲染進程中多餘的 `darwin` 分支判斷（包含 window 樣式、Mac 專用打包與 ditto / codesign 調用、Dock 調用、ffmpeg 舊版命名解析，以及 `WindowControls` 中的 `isMac` 隱藏邏輯）。
4. README 與文件同步移除 macOS 安全提示與跨平台描述，宣告專案僅維護 Windows 11 原生桌面版本。

**理由**：落實使用者對 Windows-only 原生架構維護之明確要求，精簡跨平台技術包袱。
## 2026-09-13：內建離線繁體中文說明中心，徹底移除上游外鏈並納入官網定期追蹤

**決定**：
1. 將上游官方說明網站（`https://www.ohmyppt.cc`）之常見問題、模型設定指南、生圖配置與思考模型（Thinking / Reasoning）參數手冊全數抓取並轉換為繁體中文，整理為 `docs/help/` 系列文件。
2. 在客戶端內建原生說明中心頁面（`src/renderer/src/pages/help.tsx`），於 `App.tsx` 提供 `/help` 路由。
3. 側邊欄（`Sidebar.tsx`）「幫助文件」與模型設定頁（`ModelSettingsTab.tsx`）「模型說明」全面改為導向軟體內建頁面，不再外跳上游網站。
4. 主進程版本檢查更新（`lifecycle.ts`）由上游 `ohmyppt.cc/version.json` 轉向本 fork 自身的 GitHub API（`SanHsien/oh-my-ppt/releases/latest`），徹底阻絕背景外連上游站點。
5. 擴充 `tools/check_upstream_updates.py` 與 `tools/upstream_baseline.json`，將上游官方說明網站納入第四維度追蹤。當上游官網發布新版本或文件變動時，排程門禁自動發出警報並阻擋 `--strict`。
6. 版本遞增為 `2.5.3`，重新編譯全量 Windows 安裝包與綠色可攜版，推送到最新 Release。

**理由**：實現 100% 離線優先、零外連依賴，並建立全方位（Commit + PR + Issue + Website）上游異動感知機制。

## 2026-09-14：設計並實作深色主題（Midnight Forest 暗黑森林）與切換機制

**決定**：
1. 設計專屬深色模式「Midnight Forest（暗黑森林）」：以深苔墨綠 `#141714` 為基底，搭配薄荷青柔白 `#e3e9dd`、沈穩綠石 `#7ba368` 與微光陰影，延續專案原生的自然有機美學。
2. 實作完整深色主題切換支援：
   - 在 `src/renderer/src/index.css` 定義 `.dark` 與 `[data-theme="dark"]` 之顏色變數、背景漸變與 `.soft-*` 卡片／輸入框陰影。
   - 建立 `src/renderer/src/components/ThemeToggle.tsx` 元件，於頂部標題列（Titlebar）與側邊欄頂端提供即時切換按鈕。
   - 於設定頁「通用設定」提供「淺色模式」、「深色模式」與「跟隨系統」三大主題選項，設定持久化於 SQLite 與 localStorage。
   - 於 `App.tsx` 建立全局主題監聽與系統色彩偏好（`prefers-color-scheme`）聯動。
3. 重新編譯產出全量 Windows 安裝程式與免安裝可攜版，更新發行至 GitHub Release。

**理由**：提升低光環境下長時間製作與編輯簡報的視覺舒適度，落實使用者對黑暗模式的明確需求。

## 2026-09-14：重構深色模式色彩系統與表面反轉層級，達成高對比度可讀性

**決定**：
1. 依據專業 UI 與色彩設計規範（WCAG AAA）重構「Midnight Forest」深色模式色彩體系：
   - 建立 5 層表面層級（Level 0 畫布底 `#111411` → Level 1 側欄 `#151a14` → Level 2 卡片 `#191f18` → Level 3 輸入控制項 `#20291f` → Level 4 彈窗下拉 `#222c21`）。
   - 徹底解決 SelectTrigger、TabsList、DropdownMenu、Dialog 硬編碼淺色底導致「白底白字」之對比度缺陷，全面為輸入項與下拉選單配備深色表面與對比邊框。
   - 文字前景色階重構：主標題與輸入文字採高對比純淨白 `#F2F7ED`（對比度 >13:1）、內文採 `#CDD9C7`、次級/標籤採清晰鼠尾草灰綠 `#A4BBA0`（對比度 >5.2:1）、佔位符採 `#8EA383`，杜絕任何淺色字落在淺色底或暗色字落在暗色底之情況。
   - 啟用標籤（Active Tabs）與次級按鈕（Secondary Button）配備鮮明飽和綠底與純白文字，具備清晰輪廓線。
2. 重新編譯產出全量 Windows 安裝程式與免安裝可攜版，更新至 GitHub Release v2.5.3。

**理由**：落實專業色彩與易讀性標準，確保使用者在深色模式下閱讀文字舒適、清晰、零視覺疲勞。

## 2026-09-14：全面修復全 App 深色模式 UI 配色、Toast 訊息方塊與圖表表面對比度

**決定**：
1. 全面優化 Sonner Toast 訊息方塊（`AppToaster.tsx`）深色主題：動態綁定客戶端主題狀態，重構提示框樣式（警告採深沉暖炭底 `#252015` 配金黃字 `#FBDF9D`，成功採翠墨綠底 `#172618` 配翡翠字 `#A3F0BD`，錯誤採深緋紅底 `#271616` 配粉紅字 `#FFB8B8`），徹底根除白底反光與文字難辨問題。
2. 首頁三大導覽卡片（`home.tsx`）深色模式全面配備微光深墨綠表面（Level 2/3），標題高對比純白 `#F2F7ED`，描述文字 `#B0C4A8`，解決「快速建立」卡片在深色模式下殘留淺灰底導致白字不可讀的缺陷。
3. 用量統計頁（`TokenUsageDashboard.tsx`）重構：
   - 四張 Stat 指標卡全面深色化，徹底解決「輸入 TOKEN」卡片白底白字問題。
   - 當天每小時用量、每日趨勢與模型佔比三張巨型圖表卡片由硬編碼 `bg-white` 轉為深色卡片表面，消滅大面積白底亮光。
4. 風格庫（`styles.tsx`、`StyleCaseFilter.tsx`）：搜尋框與場景篩選標籤全面適配 Level 3 深色表面與清晰文字。
5. 字型頁（`fonts.tsx`）：解決 Google Fonts 預覽標題 `text-[#5a6650]/80` 在深色底色下透明度過低看不清的問題，提高至高對比亮柔白 `#F2F7ED`。
6. 重新編譯產出全量 Windows 安裝程式與免安裝可攜版，更新發布至 GitHub Release v2.5.3。

**理由**：落實高階色彩設計與使用者真實操作體驗，保證所有頁面與提示對話框在深色模式下對比鮮明、舒適護眼。

## 2026-09-14：全面強化風格卡片文字高對比度、範本按鈕深色表面適配

**決定**：
1. 風格庫（`styles.tsx`）卡片全面升級：
   - 卡片容器由 `bg-white/70` 轉為 Level 2 固態深色底 `#192018`，邊框切換為 `#33462f`，徹底解決半透明白底導致「灰白霧化不可讀」的嚴重缺陷。
   - 風格標題改為粗體純白 `#FFFFFF`（極限對比度），副標題類別文字調升至清晰薄荷綠 `#A8C29E`，描述說明文字由灰暗色調重構為高明度亮灰綠 `#E0EBE0`（對比度 >10:1）。
   - 用途標籤與生圖標記全數配備深綠微光底色與純白/鮮亮文字。
2. 範本頁（`templates.tsx`、`TemplateCard.tsx`、`ModelActionButton.tsx`）：
   - 「匯入 PPTX 為模板」按鈕（`tone="subtle"`）深色模式切換為 `#1E271D` 配純白文字 `#F2F7ED`，徹底消滅突兀白底。
   - 模板卡片標題、頁數徽章與空狀態說明文字全面完成高對比度調校。
3. 重新編譯產出全量 Windows 安裝程式與免安裝可攜版，更新發布至 GitHub Release v2.5.3。

**理由**：落實使用者對範本與風格庫卡片文字清晰度的嚴格要求，徹底杜絕任何文字發灰或與底色混濁之狀況。

## 2026-09-14：重構淺色模式高對比度排版體系，修復範本按鈕白框殘留

**決定**：
1. 修復 `ModelActionButton.tsx`（`tone="subtle"`，如「匯入 PPTX 為模板」按鈕）背景色：深色模式徹底切換為 Level 3 暗黑表面 `#1D271B` 配純白文字 `#FFFFFF` 與 `#384E32` 邊框，消滅殘留的白色底框；淺色模式切換為純淨白底配高對比深林墨色文字 `#1A2417`。
2. 全面重構淺色模式（Light Mode）文字排版色階體系：
   - 根除上游原設計低對比度淺卡其綠（`#3E4A32` 與 `#7A8369`）在象牙底（`#F5F1E8`）上僅 3.1:1 之模糊難辨缺陷。
   - 主要文字與標題加深至深林墨黑 `#1A2417`（對比度達 11.6:1，符合 WCAG AAA+）。
   - 內文與一般文字加深至 `#2C3924`（對比度 8.8:1），副標與次級文字加深至 `#37472E`（6.5:1），說明與註解文字調校至 `#4E5E44`（對比度 5.2:1，保證輕鬆閱讀）。
   - 建立全域硬編碼類別對照映射，使首頁、設定、模板、風格庫在淺色模式下文字字體清晰銳利、黑白分明。
3. 重新編譯產出全量 Windows 安裝程式與免安裝可攜版，更新發布至 GitHub Release v2.5.3。

**理由**：全面落實使用者對淺色模式文字清晰度與深色按鈕純淨度之嚴格標準。

## 2026-09-15：全面解耦淺色與深色文字前景色階，修復範本按鈕白底殘留

**決定**：
1. 徹底移除 `index.css` 中容易產生樣式衝突的 `body:not(.dark)` 與全域 `!important` 覆蓋邏輯，回退至乾淨的 CSS 變數體系。
2. 徹底解耦淺色與深色模式的前景文字色彩定義：
   - 在各 UI 頁面（`home`、`sessions`、`templates`、`styles`、`fonts`、`settings`、`Sidebar`）中採用標準的 `text-[#1a2417] dark:text-[#ffffff]` 與 `text-[#37472e] dark:text-[#c5d8bf]`。
   - 淺色模式下呈現沉穩深邃的深林墨黑（對比度 11.6:1），徹底告別上游原版淺卡其發灰模糊（3.1:1）之缺陷。
   - 深色模式下呈現高亮度純白與清爽薄荷綠（對比度 >13:1），雙模式互不干擾、黑白各自清晰分明。
3. 徹底修復 `ModelActionButton.tsx`（`tone="subtle"`）在深色模式下的殘留白底，切換為深翠表面 `#1D271B` 配純白文字 `#F2F7ED`，杜絕突兀白框。
4. 重新編譯產出全量 Windows 安裝程式與免安裝可攜版，更新發布至 GitHub Release v2.5.3。

**理由**：落實簡潔、標準、解耦的 Tailwind 色彩規範，讓淺色模式與深色模式在各自的底色上都具備極致的清晰度與最高對比度。

## 2026-09-30：上游審查（commit `6d1b08b` → `35648cb`、PR 143 → 147、issue 142 → 146、網站 2.5.2 → 2.7.0）

審查 10 筆 commit、1 筆 PR、3 筆 issue，網站版本 1 項。本輪沒有採用任何程式變更，理由見下。

### Commit（10 筆）

| 項目 | 判斷 | 理由 |
| --- | --- | --- |
| `328d4f7`、`13b4c78`、`b756f33`、`8147af8`、`e3adc49`、`b3d79fb` | 不適用 | 只動 `README.md`／`README_EN.md`／`SponsorsList.md`／`docs/images`（贊助與宣傳、文件圖），fork 的 README 為繁中且已去廣告 |
| `0226f94`（代理帳密與 no-proxy 直連、拉取模型清單，+654/-32、13 個檔案） | 採用待辦（adoption pending） | 是功能而非修正；重疊的檔案為 `application.ts`、`settings-handlers.ts`、`ModelConfigDialog.tsx`、`settings.tsx`、`settingsStore.ts`、`i18n/en.ts`、`i18n/zh.ts`，fork 皆已改過（`git diff 6d1b08b HEAD -- src` 涉及 210 個檔案，含繁中轉換與深色模式重構），直接合併必衝突；Electron 主程序的代理路徑無法在本機驗證 |
| `403d589`、`35648cb`、`22ff70d` | 跟隨上游 | v2.7.0 的 CHANGELOG、`package.json` 版本號（fork 目前 2.5.3）與 PR #147 合併 commit；fork 自有版號，未採用功能前不改 |

**觸發條件**：維護者需要內網代理認證／模型清單拉取，或決定同步 v2.7.0 時，以 `0226f94` 為單位手動移植，並跑 `pnpm typecheck`、`pnpm test`。

### PR

| 項目 | 判斷 | 理由 |
| --- | --- | --- |
| #147 Feat/v2.7.0 | 跟隨上游 | v2.7.0 發版 PR，內容即上表 commit；其中僅 `0226f94` 動到 `src/`，已列為採用待辦 |

### Issue

| 項目 | 判斷 | 理由 |
| --- | --- | --- |
| #144 生圖站回傳格式無法調整（已關閉） | 不適用 | 使用問題，非缺陷，無程式變更 |
| #145 v2.7.0 意見徵集（已關閉） | 不適用 | 徵集貼文 |
| #146 內網代理與模型拉取（已關閉） | 跟隨上游 | 由 `0226f94` 回應，見上方採用待辦 |

### 網站版本 2.5.2 → 2.7.0

上游網站內容對應 v2.6.0／v2.7.0 的 CHANGELOG（批註、演講者視圖、生成品質檢測、逐頁版式選擇、模型上下文視窗設定等）。fork 內建離線說明中心（`/help`）刻意完全不連外，這些功能未同步到 fork 產品，因此說明中心不新增對應內容。**待辦**：日後同步 v2.7.0 程式時一併更新 `/help`。

水位：commit `35648cb`、PR 147、issue 146、網站版本 2.7.0。

## 2026-10-01：Dependabot 分組 PR（#24、#27、#28、#30、#31）

| 項目 | 判斷 | 理由／觸發條件 |
| --- | --- | --- |
| `slate` 0.126.2、`slate-react` 0.127.1、`@chenglou/pretext` 0.0.9（#30 的三項） | 採用 | 本機 `pnpm typecheck`、`pnpm test`（223 檔、1177 項）通過。 |
| `eslint-plugin-react-refresh` 0.5.7、`vitest` 5.0.3（#31） | 採用 | 開發依賴；同上驗證通過。 |
| `@arcsin1/presentation-editor-runtime` 0.0.8 → 0.0.14（#30 的第四項） | 不採用，加 ignore | 0.0.14 讓 `tests/unit/preview/edit-mode-ref-lines.test.ts` 的吸附參考線測試失敗。它是上游產品搭配的執行元件、釘死版本，隨上游產品程式同步時一起升。 |
| `p-limit` 3 → 7（#28） | 延後，加 ignore | 主版升級（v4 起只有 ESM）；Electron 主行程的載入要實際打包執行才能驗證。 |
| `@electron-toolkit/eslint-config-ts` 3 → 4（#24） | 延後，加 ignore | 主版升級；本 repo 的閘門不跑 lint，無從驗證。 |
| `pytest`／`ruff` 下限（#27） | 維持 2026-09-30 的延後 | 只升下限，沒有新行為需要。 |

PR 的 CI 只跑維護工具測試，不跑產品測試；產品依賴的更新一律在本機跑 `pnpm typecheck` 與 `pnpm test` 後直接進 `main`。

## 2026-10-09：延後 Electron 安全性與主版升級

**決定**：延後處理 Electron `^39.2.6` 升級至 41 或 44 的多項高風險安全性修補提案（如 Dependabot alerts）。

**理由**：Electron 主版升級與其底層安全性修復，必須在 Windows 環境進行完整的 App 封裝打包與實際冒煙測試。目前 PR CI 並不涵蓋實際 Windows 打包驗證，且本階段主要聚焦次要套件修補。

**觸發條件**：待專門進行 Electron 主版維護與封裝測試時，再行一次性升版並附帶冒煙測試結果。重審日期設為 2026-11-01。

## 2026-10-10：依賴安全修補與 Windows 封裝驗收

本次取代 2026-10-09 的 Electron 延後决定。Electron 下限升至 41.10.6（lock 為 41.10.7），`@libsql/client` 升至 0.18.0；`fast-uri` 下限為 3.1.8，保留 `source-map-js` 1.2.2 修補下限。

無官方修補版的三項依賴以 `pnpm.patchedDependencies` 保存本地修補：

| Advisory / 套件 | 本地措施 | 限制 |
| --- | --- | --- |
| GHSA-vfj7-8cjw-p6xm / braces | brace／parenthesis parser AST 固定深度上限，阻止後續遞迴耗盡堆疊 | 過深 pattern 拋 SyntaxError；一般 alternatives／fast-glob 保留 |
| GHSA-ch52-4w7c-c8xp / http-cache-semantics | freshness 為零時禁止 max-stale、stale-while-revalidate／stale-if-error 命中 | 保守要求零 freshness 項目重新驗證，含 private／no-store／Set-Cookie |
| GHSA-hp3w-g68c-fv3c / sprintf-js | 數值精度限制為 f/e 0–100、g 1–100 | 超大精度截至 100；正常格式與 argparse 保留 |

全域 `brace-expansion:^1` override 會破壞 electron-builder 使用的 minimatch 10 `expand` API；改為只覆蓋 `brace-expansion@1`，新版消費者使用自身相容範圍。

本地 patch 不會改變 registry 的 vulnerable version 判斷；不得 ignore／dismiss 或宣稱 Dependabot 歸零。上述三筆仍在 audit，待官方修補或安全 replacement。攻擊回歸測試在 `tests/unit/security/dependency-boundaries.test.ts`。

Windows 驗收使用未發布 x64 目錄包。`tools/windows-security-smoke.ts` 為 test-only main，使用唯一暫存 profile／合成 session，檢查 native file DB 初始化／遷移、寫入、關閉重開與真實 renderer／preload／IPC 讀回。HTTP／fetch 封鎖，90 秒上限。以 esbuild 將 helper 打包至 `out/main/security-smoke.mjs`，再以 electron-builder `--dir --publish never --config.extraMetadata.main=./out/main/security-smoke.mjs` 建立驗收包；此入口不可 release。optional ffmpeg 缺失時不宣稱 MP4 匯出通過。

命令、時間、exit、HEAD、完整 modified／untracked SHA256 與環境保存於本次工作目錄的 `outputs/ohmyppt-*.json`／`.log`。交付前仍需獨立審查完整 diff；本次未提交／發布／寫入上游。

封裝 smoke 另揭露 `@langchain/langgraph-sdk@1.12.1` 的 ESM `dist/utils/async_caller.js` 引用內嵌 `.pnpm` 路徑，electron-builder 不會收錄該內嵌目錄。增加精準套件 patch，把兩個 import 改為已宣告的 `p-retry`／`p-queue` 正常 dependency specifier；僅修本產品使用的 ESM 路徑，未改 CJS 發行檔，未擴張產品 source。合成 profile 失敗後重試會沿用同一 root／session。

## 2026-10-17：v2.6.0 發布補齊 Windows 安裝檔（NSIS Setup.exe）與交付規範確立

**決定**：
1. 執行 `pnpm run build:win`（`electron-builder --win`），完成 NSIS x64 安裝檔編譯打包，產出 `dist/oh-my-ppt-2.6.0-setup.exe`（172 MB）與 `dist/oh-my-ppt-2.6.0-setup.exe.blockmap`。
2. 使用 `gh release upload v2.6.0` 將安裝檔與 blockmap 上傳至 GitHub Release `v2.6.0` Assets，確保使用者可直接下載原生 Windows 安裝程式。
3. 明確規範桌面端交付標準：修正過去將「編譯」侷限於前端代碼轉譯（`electron-vite build`）的錯誤慣性；在桌面客戶端應用中，Release 的「編譯」必包含平台安裝檔封裝（`build:win`）。
4. 本條款與教訓寫入 `AGENTS.md` 作為硬性開發維護門禁。

**理由**：桌面端開源專案發布 Release 的核心在於提供開箱即用的安裝二進位檔案，若無安裝包則 Release 失去交付意義。落實使用者糾正與全域規範。

## 2026-10-26：Dependabot 更新 run 因 `ERR_PNPM_UNUSED_PATCH` 失敗——SDK 封裝 patch 改以版本範圍鍵控

**現象**：Dependabot run `40238467982`（2026-10-25）對每個直接依賴（含無關的 `@arcsin1/pptx2json`、`@google/genai`）都以 `ERR_PNPM_UNUSED_PATCH  The following patches were not used: @langchain/langgraph-sdk@1.12.1` 失敗，整個 npm 更新 run 無法產生任何 PR。

**根因（已用 pnpm 10.10.0 重現）**：Dependabot 執行 `pnpm update <dep>@<ver> --lockfile-only`，此指令會把整棵樹的傳遞依賴在父層範圍內重新解析。`@langchain/langgraph` 以 `~1.12.x` 依賴 SDK，lockfile 的 1.12.1 被重解析為 1.12.7，精確版本鍵 `@langchain/langgraph-sdk@1.12.1` 於是沒有任何套件可套用，pnpm 以 unused patch 中止。

**上游是否已修**：沒有。`@langchain/langgraph-sdk` 1.12.1／1.12.2／1.12.4／1.12.7 的 `dist/utils/async_caller.js` 仍 import `../node_modules/.pnpm/p-retry@7.1.1/...` 與 `../node_modules/.pnpm/p-queue@9.1.0/...`；只有 2.0.0 改成 `p-retry`／`p-queue` 正常 specifier，但 `@langchain/langgraph`（含最新 1.5.2 的 `~1.12.6`）與 `deepagents` peer（`^1.9.23`）都不接受 2.x。

**決定**：
1. patch 鍵由 `@langchain/langgraph-sdk@1.12.1` 改為 `@langchain/langgraph-sdk@~1.12.1`（與 `@langchain/langgraph` 對 SDK 的範圍一致），檔名改為 `patches/@langchain__langgraph-sdk@1.12.x.patch`；patch 內容與 hash 不變。Lockfile 只改 `patchedDependencies` 的鍵與路徑。
2. 不採 `allowUnusedPatches`／放寬 unused-patch guard：patch 仍是必要的，範圍鍵之下它對每個被解析到的 1.12.x 都必須套用成功，套不上（上游改了該檔）或不再命中（SDK 離開 1.12.x）時 pnpm 仍會大聲失敗。
3. 不用 `dependabot.yml` ignore：SDK 是傳遞依賴，不在 `package.json`，Dependabot 的 ignore 只過濾直接依賴候選，擋不住 `pnpm update` 的傳遞重解析；加了只是裝飾。
4. 新增 `tests/unit/security/langgraph-sdk-patch.test.ts`：釘住「patch 鍵必須是範圍而非精確版本」與「安裝後的 SDK 不得再 import 內嵌 `.pnpm` 路徑」。

**驗證**：scratch 副本以 pnpm 10.10.0 重跑 `pnpm update @arcsin1/pptx2json@0.2.1 --lockfile-only --no-save -r`，舊鍵重現 `ERR_PNPM_UNUSED_PATCH`、新鍵成功並將 SDK 解析為 1.12.7 且帶 `patch_hash`；於短路徑 `pnpm install --frozen-lockfile --ignore-scripts` 實裝 1.12.7，確認 `async_caller.js` 已改為 `p-retry`／`p-queue`。

**觸發條件（何時移除 patch）**：上游 SDK 的 1.x 發行檔不再 import `.pnpm` 路徑，或 `@langchain/langgraph`／`deepagents` 接受 SDK 2.x 並完成升級後，刪除 `patchedDependencies` 的該鍵、patch 檔與上述測試的第二條。

**未處理**：Dependabot #53 `http-cache-semantics`（`first_patched_version=null`）維持開啟；沿用 2026-10-10 的本地 patch 緩解，不 dismiss、不宣稱歸零。

## 2026-11-22：prompt audit 第 3 批——Anthropic 分支只對接受 sampling 的模型送 temperature、提示語去壓力語言、說明中心模型與 Base URL 更正

**採用（fork 產品修正）**：

1. **temperature（H）**：`src/main/agent-runtime/model/resolve.ts` 的 Anthropic 分支原本一律展開 `temperatureOptions`；`disable_temperature` 預設 0，call site 又寫死 0.2–0.65。Claude Opus 4.7 以後、Claude 5 系列（Opus／Sonnet／Haiku）、Fable、Mythos 對非預設 temperature 回 400；`@langchain/anthropic` 1.6.0 的 `validateInvocationParamCompatibility` 對其中多數直接在送出前丟錯（`dist/utils/params.js`，前綴清單不含 `claude-haiku-5`）。改成 `anthropicModelAcceptsTemperature(model)` 判斷：上述家族省略 temperature，舊版 Claude 與經 Anthropic 相容端點的非 Claude 模型照舊送；log 的 `temperature` 欄位同步顯示實際送出的值。新增 `tests/unit/agent-runtime/anthropic-sampling.test.ts` 釘住兩邊。`@anthropic-ai/sdk` 0.129.0 送 `anthropic-version: 2023-06-01`，所以舊模型仍可用 temperature。
2. **deck-system 提示語（M）**：`templates/deck-system/system.md` 開頭的「⛔⛔⛔ CRITICAL — TOOL CALL IS MANDATORY」、「FAILED generation」與結尾「⛔ FINAL REMINDER…MUST」，以及 `composers/deck-system.ts` 的「You MUST call …」，改成說明理由的正常語氣（app 只讀經工具寫入的頁面）。工具寫入已由程式強制：`src/main/generation/agent-runner.ts` 在頁面未寫入時直接丟錯，另有 `verify_completion` 工具；`model/output-budget.ts` 記錄的實際根因是 reasoning 吃光輸出預算。測試 `style-fidelity.test.ts` 改用 `## Final check` 定位。
3. **說明中心（M＋查證過的 L）**：`help.tsx`、`docs/help/models.md`、`docs/help/faq.md` 的已退役 `claude-3-7-sonnet-20250219`、`claude-3-5-haiku-20241022` 換成現行 ID。Base URL 原寫 `https://api.anthropic.com/v1`：實測 `@anthropic-ai/sdk` 0.129.0 以該值建 client，`buildURL('/v1/messages')` 得到 `https://api.anthropic.com/v1/v1/messages`；本 repo 也沒有任何去掉 `/v1` 的正規化。改成 `https://api.anthropic.com`。

**只記錄、不改（證據不足）**：
- `resolve.ts` 的 `max_tokens` 預設 4096（planning、design contract、JSON repair 路由）：現行 Claude 一定思考、thinking 算進 max_tokens，有截斷風險；但只有頁面寫入輪有實測截斷紀錄（已由 `AGENT_MIN_OUTPUT_TOKENS=16384` 處理），其他路由沒有失敗證據，下限也要配合使用者模型上限。觸發條件：這些路由出現 `finish_reason=length`／`stop_reason=max_tokens`。
- `options.ts` 在 `auto` 模式對非 api.openai.com 的 OpenAI 相容端點送 `thinking: {type:'disabled'}`：Claude Opus 5.5／Sonnet 5.5 直連 Anthropic API 會 400，但經第三方 gateway 怎麼轉譯沒有實測證據，且已有 `omit` 模式可避開。觸發條件：使用者回報經 gateway 接 Claude 5 系列出現 400。
- style-import 的 JSON-only＋解析失敗重試：跨 provider，不換成 Anthropic structured outputs。

適合回貢上游（1、2 項），需維護者在當次對話同意。

## 2026-12-09：Dependabot 告警（pnpm overrides 升版）

`package.json` 的 `pnpm.overrides` 調整後重產 `pnpm-lock.yaml`：`cross-spawn` ^7.1.2（#86、#99、#100，1 嚴重 2 高）、`tar` ^8.0.2（19 筆，電子打包鏈 `electron-builder → app-builder-lib／node-gyp` 的開發依賴，7.x 線沒有涵蓋全部告警的版本）、`ws` ^8.23.0（#88，8.22.0 → 8.23.1）、`fast-xml-parser` ^5.12.1（#85）、`unzipper` ^0.12.5（#105，高；執行期，經 `exceljs 4.4.0` 的 0.10.14 → 0.12.5，與 `app-builder-lib` 用的同一版，API 由匯入圖表測試覆蓋）。
驗證：`pnpm install --frozen-lockfile`、`tools\dev_check.ps1`、`pnpm typecheck` 通過；`pnpm test` 1344 項通過，`image-generation-handlers.test.ts` 兩項在整套並行時逾時、單獨重跑 4/4 通過（並行負載造成，非本次改動）。`chart-data-import-formats.test.ts`（走 exceljs＋unzipper）通過。
未處理：#101 glob（中）與 #87 minimatch（中）。glob 7.2.3 來自 exceljs／unzipper 的舊鏈、修補版 14.0.6 不相容；minimatch 3.x／5.x 由 eslint 與 archiver 帶入，沒有同主版本的修補。兩者都只在建置或讀檔工具鏈，保留開啟。

## 2026-12-25：Dependabot 告警（vite、papaparse、http-cache-semantics、parse5）

- `vite` 7.3.8、`papaparse` 5.7.2、`parse5` 8.1.1。
- `http-cache-semantics` 升到 4.3.0，修 GHSA-f27v-pv5m-c5g6（`Vary` 萬用字元）。4.3.0 仍沒有處理零保鮮期項目的 `max-stale`（2026-11-08 的實測結論），所以本地修補移植成 `patches/http-cache-semantics@4.3.0.patch`，內容不變。原先「不升 4.3.0」的理由是沒有安全收益；這次有新的公告，因此改判。

驗證：型別檢查、`pnpm build`、`tools\dev_check.ps1` 通過；`pnpm test` 1343 項通過、3 項在滿載時逾時，單獨重跑連同安全邊界測試 26 項全過。

**延後**：`cheerio` 帶進來的 `domutils` 3.2.2（GHSA-67qx-9g9r-35qr、GHSA-42h4-gpjh-8xhf 等）。`cheerio-select` 2.1.0 與 `css-select` 5 要用 `domutils` 3 才有的函式，在另一個 repo（AIHOT）實測強制換成 4.1.2 後，每次查詢都會拋出 `adapter.isTag is not a function`。`getFeed()` 沒有用到；另一項是大量巢狀節點時查詢變慢，處理的是使用者自己匯入的檔案，不會外洩資料。`cheerio` 或 `cheerio-select` 支援 4.1 以上時再升。

## 2026-12-25：`semver` 告警修補，其餘延後

- `semver` 7.7.4 → 7.8.6（GHSA-rfgr-cjwv-66j6），以 `pnpm.overrides` 固定；5.x、6.x 不在受影響範圍。
- `css-what`、`domutils`：兩者都由 `cheerio` 的 `css-select` 5／`htmlparser2` 帶入，修正版跨主版本。`cheerio` 發布改用 `css-select` 7 的版本時一併升級。
- `minimatch` 維持延後，理由見前文同名條目。

## 2026-12-25：上游 v3.0～v3.2（`a1c740c..006e617`，8 筆）

- 全部略過：公開 repo 只更新 README、CHANGELOG、圖片與版號，沒有放出 v3 的原始碼（`src/` 無變動）。v3 的新介面與媒體工作台因此無從移植。
- PR #161（日文 README）、issue #162（求職貼文）不採用；issue #163（自訂 API 的 deepseek-flash 無法設定思考強度）只看標題，未在本 fork 重現。
- 什麼時候重看：上游放出 v3 原始碼。

水位：commit `006e617929890321ce00b1948ef1ccd138a93e43`；PR `#161`；issue `#163`。

## 2026-12-26：上游文件網站 2.11.0 → 3.2.1

昨天審完 v3.0～v3.2 的提交時漏了推進網站版本，讓 `Upstream check` 繼續紅。網站的 `version.json` 只是跟著 v3 發版，v3 沒有公開原始碼，結論同上一節：不採用。`reviewed_website_version` → 3.2.1。

## 2026-12-26：`domutils`、`css-what`、`minimatch` 警示修正（取代先前的延後）

`cheerio` 1.2.0 帶進來的整組套件改用新版：`domutils` 4.1.2、`css-select` 7、`css-what` 8.1、`domhandler` 6、`dom-serializer` 3.2、`htmlparser2` 12、`boolbase` 2。先前只換 `domutils` 會壞，是因為 `cheerio-select` 2.1.0 還在呼叫舊版的函式；這次連它一起修。

- 修補內容只有三處：改叫 `_compileUnsafe`、`isTag` 改從 `domhandler` 取、拿掉新版已沒有的 `filters`／`pseudos`／`aliases` 轉出。`cheerio-select`（BSD-2-Clause，Felix Böhm）主線的相依已升到同一組版本，只是還沒發布。
- 實測：22 種查詢、改寫與輸出，ESM 與 CommonJS 兩種載入方式的結果都和舊版相同。
- 修補檔是 `patches/cheerio-select@2.1.0.patch`，版本覆寫在 `package.json` 的 `pnpm.overrides`。
- `minimatch` 只把 9.x、10.x 換成 11；3.x、5.x 不在公告範圍，也不相容，所以不動。先前判定會壞是因為連 3.x 一起換。
- 型別檢查、建置、Windows 打包（資料夾版）通過。完整測試 1347 項有 2 項逾時、1 個檔案在下載 Electron 時失敗，單獨重跑 18 項全過。
- 什麼時候移除：`cheerio` 發布相依 `domutils` 4.1 以上的版本；`electron-builder`、`typescript-eslint` 自己改用 `minimatch` 11。

## 2026-12-29：上游 v3.3.0（`006e617..c01000c`，3 筆）

全部略過。這三筆是從公開 repo **拿掉**原始碼：獨立 HTML 編輯器的頁面與匯入程式、二十多個樣式、三個打包執行檔；兩個執行階段腳本換成壓縮後的版本。照著同步會讓本 fork 少掉現有功能，也看不到改了什麼。

- `@arcsin1/html2pptx` 0.2.2、`pptx2json` 0.2.2、`presentation-editor-runtime` 0.0.14 是配合 v3 的升版，本 fork 停在 v2 的程式，不跟。
- 文件網站 3.2.1 → 3.3.0 只是跟著發版，結論相同；`reviewed_website_version` → 3.3.0。
- **重審條件**：上游放出 v3 原始碼，或這三個套件出現安全公告。

## 2026-12-30：減少不必要的 Actions 執行

維護者有其他 repo 因為推送時執行太多流程而被 GitHub 停用 Actions。本 repo 改為：只改維護紀錄的推送不跑 CI，只改文件的推送不跑 CodeQL。PR、排程與手動執行不變，所以必過檢查不受影響。維護紀錄的連結由推送前的本機檢查把關。

**重審條件**：文件類修改弄壞檢查卻沒被發現時。

## 2027-01-02 上游圖片與自訂模型設定

- [`d4e1a0b`](https://github.com/arcsin1/oh-my-ppt/commit/d4e1a0b128e890d4b935b0683bdcc3ead2b76c19) 刪除 `docs/images/style.webp`，更新 `v3-home.webp`、`v3-layouts.webp`、`v3-style.webp`。本 fork 的 Markdown 未引用這四個檔案，產品仍是 v2，略過 v3 展示圖片。未變更程式或套件，不能恢復 PPTX 匯入依賴。
- 嚴格檢查只列這一筆提交，官網仍為 3.3.0。沒有新 PR 或 issue，保留水位。另追查先前紀錄中的三項。
- [PR #161](https://github.com/arcsin1/oh-my-ppt/pull/161) 的三份差異只新增 v3 日文說明和兩處導覽連結。保留本 fork 的繁中和英文說明。[Issue #162](https://github.com/arcsin1/oh-my-ppt/issues/162) 是求職貼文，已關閉，沒有產品改動。
- [Issue #163](https://github.com/arcsin1/oh-my-ppt/issues/163) 是 v3.1.0 的自訂 DeepSeek 模型設定問題。已讀內文與兩則回應，原作者表示可設定，但未提供本 fork 適用的程式修正。v2 的 `ModelConfigDialog.tsx` 與 `model/options.ts` 僅決定是否傳送相容性引數，沒有任意 JSON 或推理強度欄位。先更正[開發與驗證說明](DEVELOPMENT.md#自訂模型的-thinking-引數)，不改 API 行為或預設費用。若上游公開可檢視的實作，再對照儲存格式與各協定。
- [PR #52](https://github.com/SanHsien/oh-my-ppt/pull/52) 獨立列管。官方 npm 的 `@arcsin1/html2pptx` 0.2.1、`pptx-ooxml-geometry` 0.0.2、`presentation-editor-runtime` 0.0.8 登錄資料可讀，發行檔完整性欄位符合鎖檔。相同作者的 `@arcsin1/pptx2json` 0.2.1 和 0.2.2 均回傳 404。快取安裝無法驗證新使用者能否安裝，合併條件維持不變。

## 2027-01-02 讓模型說明對應實際可用的選項

- 依 [#163](https://github.com/arcsin1/oh-my-ppt/issues/163) 的回報重查此版設定。說明中心與文件改為示範「自動處理」及「不傳送 thinking 引數」。移除無法貼入設定的 JSON 範例和複製按鈕，保留原有請求邏輯。對應測試會從說明中心的 thinking 分頁檢查實際文字。
- 依 [GHSA-2xrw-5p2q-h55j](https://github.com/advisories/GHSA-2xrw-5p2q-h55j) 修補鎖檔，沿用原相容範圍。保留產品 CI 的全新安裝與 PR #52 的合併條件，不改套件來源。

## 2027-01-02：`tar` 8.2.3、`ws` 8.23.4

- `tar` 8.2.1 以前有安全漏洞（Dependabot #122、#123、#124）。它是打包工具帶進來的，只在開發時使用。
- `ws` 8.23.4 以前，收到特製的訊息會卡住或吃光記憶體（Dependabot #125–#128，high）。它由 `openai`、`langsmith` 等執行時套件帶進來。
- 兩者都由 `package.json` 的 `pnpm.overrides` 控制，下限改成 `^8.1.9` 與 `^8.23.4`。

GitHub 上的全新安裝仍因 `@arcsin1/pptx2json` 從 npm 消失而失敗，和這次更新無關。這次以本機快取安裝後驗證；不等套件恢復，是因為 `ws` 是執行時的高風險漏洞。

**移除條件**：上層套件自己要求的版本都在上述版本以上時。
