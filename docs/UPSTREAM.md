# 上游維護

## Remote

- Fork：`origin` → `https://github.com/SanHsien/oh-my-ppt.git`（預設分支 `main`）
- 原作者：`upstream` → `https://github.com/arcsin1/oh-my-ppt.git`（預設分支 `main`）
- 追蹤分支：`main`

## 檢查新提交

```powershell
git fetch upstream main
python tools\check_upstream_updates.py --strict
```

工具以 `tools/upstream_baseline.json` 為起點，全面追蹤四大面向：Commit SHA、Pull Requests、Issues 以及上游官方說明網站（`https://www.ohmyppt.cc` 版本與說明文件）。
有新變更或檢查失敗時，`--strict` 回傳非零；排程 workflow 也會因此明確亮紅燈提醒。

CI 沒有 `upstream` remote，所以 baseline 的 `repo` 寫完整 clone URL，不要寫遠端短名。

## 審查清冊

每次只做一次批次審查：

1. 讀 commit 主旨與變更檔案（open PR 必須讀 diff，禁止只憑標題結案）。
2. 判斷是否與繁中 README、Windows gate 或測試衝突。
3. 可直接同步的提交用 merge；只需要部分修正時 cherry-pick 或最小重做。
4. 跑 `pwsh -NoProfile -File tools\dev_check.ps1`。
5. 在 `docs/DECISIONS.md` 記錄採用／略過理由。
6. 驗證完成後才把 baseline 推進到已審查的完整 40 字元 SHA 與更新 PR/Issue 水位。

Baseline 代表「已審查」，不代表「全部已合併」。

## 審查紀錄

| 日期 | commit 水位 | PR 水位 | issue 水位 | 官網版本 | 說明 |
|---|---|---|---|---|---|
| 2026-09-12 | `6d1b08b` | `#143` | `#142` | 2.5.2 | Fork 起點建立，鎖定初始水位。 |
| 2026-09-30 | `35648cb` | `#147` | `#146` | 2.7.0 | 審查 10 筆 commit、1 筆 PR、3 筆 issue。零採用，`0226f94`（代理帳密）列為採用待辦。 |
| 2026-10-17 | `56bc56d` | `#151` | `#146` | 2.8.0 | 採納並移植上游 v2.8.1 字體修復方案（裸 TTF sfnt 載荷、aria-hidden 保護）、升級 `@arcsin1/html2pptx: 0.2.1`；吸收 PR #150 之推理模型 16k 預算下限、單頁工具 pageId 放寬可選與 20 分鐘超時；雙端型別檢查與全量測試通過，升版至 `v2.6.0`。 |
| 2026-11-09 | `1f1da52` | `#151` | `#157` | 2.10.0 | 審查 1 筆 commit（v2.10.0，僅 CHANGELOG／版號，無 `src/` 變動）、0 筆新 PR、2 筆 issue（#156、#157）。零採用，見 `docs/DECISIONS.md`。 |
| 2026-11-21 | `a1c740c` | `#151` | `#160` | 2.11.0 | 審查 1 筆 commit（v2.11.0，僅 CHANGELOG／版號，無 `src/` 變動）、0 筆新 PR、3 筆 issue（#158–#160）。issue #159（PPTX 演講者備註）由 fork 自行實作，其餘跳過或觀察，見 `docs/DECISIONS.md`。 |
| 2026-12-25 | `006e617` | `#161` | `#163` | 2.11.0 | 已審 v3.0 至 v3.2 的 8 筆提交與 #161 至 #163，網站水位於隔日補登。 |
| 2026-12-26 | `006e617` | `#161` | `#163` | 3.2.1 | 補登網站版本，保留 v2 原始碼。 |
| 2026-12-29 | `c01000c` | `#161` | `#163` | 3.3.0 | 已審 3 筆提交，未採用移除原始碼與替換執行階段的異動。 |
| 2027-01-02 | [`d4e1a0b`](https://github.com/arcsin1/oh-my-ppt/commit/d4e1a0b128e890d4b935b0683bdcc3ead2b76c19) | `#161` | `#163` | 3.3.0 | 略過 4 個上游展示圖片異動。無新 PR 或 issue，另補查 #161 至 #163，見[逐項裁決](DECISIONS.md#2027-01-02-上游圖片與自訂模型設定)。 |

## 2026-09-12：fork 起點

本 fork 自上游 `main` `6d1b08bf3b0c91bb25c4372fa67222f40e086720`
（`feat: v2.5.0 doc`）建立。此 SHA 設為第一個 `reviewed_through`（短 SHA 為 `6d1b08b`）。
之後的上游 commit 才需要進入審查清冊。
