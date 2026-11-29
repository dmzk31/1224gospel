# 1224平安抵家邀約任務

高雄市召會青職福音邀約行動平台，前端版本 **2.1.0**。

本機開發完成，尚未更新正式 GitHub Pages 或 GAS。正式聚會日期為 2026/12/24，17:30 用餐、19:00 聚會，地點為高雄市前金區新盛二街60號。

## 前端

使用原生 HTML、CSS、JavaScript ES modules，無打包或 npm 相依需求。GitHub Pages 保留目前儲存庫及路徑。

- `index.html`、`app.js`：既有 LIFF 登入、主程式及四頁導覽。
- `views.js`、`challenge-views.js`、`admin-ui.js`：個人九宮格、團體目標、邀請卡、管理後台。
- `api-client.js`：保留 text/plain POST、credentials omit、redirect follow；以同一 requestId 安全重試。
- `config.js`：既有 LIFF ID、正式 Web App URL、聚會預設值。
- `share.js`：LINE shareTargetPicker、原生分享、複製替代操作。
- `invite.html`：福音朋友免登入查看的公開邀請資訊。
- `privacy.html`、`terms.html`：上線前應確認的政策及條款草案。
- `assets/invitation.jpg`：使用者提供的正式原圖，未裁切、壓縮或重繪。

個人同行卡固定9格；團體目標為3×3共9項。全部9項目標的名稱、行動內容、門檻與進度在首次載入時即公開，不需翻牌。沒有假資料成功模式、管理員捷徑或身分驗證略過開關。Token 與個人名單不寫入 localStorage/sessionStorage。

## 本機檢查

在統一工作區根目錄執行：

```powershell
# 隔離互動測試：執行實際後端程式，以本機服務介面與測試資料代替 LINE/Google。
node work/local-server.mjs --test
# http://127.0.0.1:12241/

# 純前端預覽：會使用 config.js 中既有的正式 API，不應拿來試寫正式資料。
node work/local-server.mjs
# http://127.0.0.1:12240/

node --test work/tests/backend.test.mjs work/tests/frontend.test.mjs
```

隔離測試程式位於公開前端儲存庫之外，不隨 GitHub Pages 部署。測試預覽有明確標示、資料會在重新啟動時重置，且不具真實網路或憑證存取能力。它不是另一個正式服務或資料庫。

GAS 後端、完整規格、OAuth 憑證與資料備份均保存在非公開本機工作區，不包含在這個儲存庫。請勿將任何私人後端或個資複製進本儲存庫。

## 正式驗證與發布

取得使用者明確確認前，不上傳 GAS、不更新正式部署、不推送正式分支。前後端需配合後端 schema v3 安全遷移；不要只推送這份前端到舊登入專用 API。

尚需新版本 iPhone/Android LINE 登入與 shareTargetPicker 實機驗證、既有 GAS 的 Sheets REST API 權限及雲端批次寫入驗證，以及政策聯絡窗口確認。本機測試結果不代表上述項目已通過。

分享內容只有正式原圖與 `invite.html` 聚會資訊，沒有青職內部任務連結。實際分享須使用已發布的公開 HTTPS 圖片；分享回傳不會直接記錄邀請，仍由使用者確認實際送出。

個人資料保留至 **2026/12/25（Asia/Taipei，含當日）**。到期清理及私人備份處理須依後端操作文件執行。

## 九項公開目標與每日倒數

團體目標為代禱100、邀請150、見面關心50、送卡100、電話邀請30、見證分享30、邀請用餐50、答應80、赴會60筆，皆為可在後台調整的建議值。同卡同一帳號同一朋友紀錄只計一次；電話與實際送卡同時計入邀請總目標。

每日首次進入顯示距離12/24的天數，以Asia/Taipei日期與LINE帳號由後端判定；同日重整、再次登入或換裝置不重複顯示。跨日切回前景會重新檢查，關閉視窗後進入主程式。聚會當天顯示「就是今天」。不在瀏覽器持久儲存Token或私人名單。
