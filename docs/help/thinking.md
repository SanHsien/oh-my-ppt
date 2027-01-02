# 設定 thinking 引數

在「設定 → 基礎模型配置」新增或編輯模型，選擇「OpenAI / 相容 Chat Completions」。開啟「thinking 引數」選單，依服務的回應調整後儲存。

- **自動處理（推薦）** 會在自訂 Chat Completions 網址的請求中加入 `thinking.type=disabled`。網址留空或使用 `api.openai.com` 時會省略這個引數。
- **不傳送 thinking 引數** 適用於服務回覆 `unsupported parameter: thinking` 的情況。程式會省略該引數，推理行為由服務端決定。

選擇 **OpenAI Responses** 時，程式會隱藏這個選單，並省略上述相容性引數。此版本沒有自訂 JSON 或推理強度欄位。

開發者可依[開發文件](../DEVELOPMENT.md)離線檢查請求選項。
