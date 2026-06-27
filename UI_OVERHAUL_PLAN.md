# 資產負債表系統 — 專案文件

## 系統概覽

基於 **Google Apps Script (GAS)** 的資產負債表編輯與視覺化系統，部署於 Google Sheets 側欄或獨立網頁應用。

| 檔案 | 說明 |
|------|------|
| `Index.html` | 前端介面（Vanilla JS + CSS Variables） |
| `程式碼.gs` | 後端邏輯（讀寫 Google Sheets） |

---

## 架構說明

### 後端 (`程式碼.gs`)

| 函式 | 說明 |
|------|------|
| `doGet()` | 網頁入口，回傳 HTML 服務 |
| `getFinancialData()` | 讀取「帳務資料」分頁，自動建立分頁（若不存在） |
| `updateSheetData(clientData)` | 清空並寫入前端傳來的資料陣列 `[類別, 科目, 金額]` |

**Google Sheets 資料格式**（分頁名稱：`帳務資料`）

| 欄 A | 欄 B | 欄 C |
|------|------|------|
| 類別（資產/負債/權益） | 科目名稱 | 金額（數字） |

### 前端 (`Index.html`) — JS 模組架構

```
Utils        — escapeHTML / formatMoney / parseMoney
Theme        — 深淺色切換，localStorage 持久化
Toast        — 右下角浮現通知（success / error / info）
Anim         — countUp 數字動畫 / flashRow 列閃爍
Loader       — Skeleton 載入遮罩控制
UI           — createRowHTML / renderData（資料渲染）
TableOps     — addRow / deleteRow（含兩段式刪除確認）
Keyboard     — validateAmount / handleName / handleAmount（鍵盤導航）
Dashboard    — calcTotals / updateLive / autoCalculateNetWorth
API          — load / save（與 google.script.run 溝通）
```

---

## 功能清單

### 資料操作
- 新增 / 刪除資產、負債、權益科目列
- 刪除需二次確認（按鈕變紅 → 2.5 秒內再點才執行）
- 「自動計算並補平淨值」：計算 `資產 - 負債 - 其他權益`，自動填入或新增「淨值」列
- 儲存至 Google Sheets（完整覆寫）

### 即時計算
- 每次輸入即時更新三個指標卡（含 count-up 動畫）
- 恆等式平衡狀態條（綠色 ✅ / 紅色 ⚠️），顯示差額

### UX
- Skeleton Screen 載入動畫
- 右下角 Toast 通知（儲存成功/失敗、補平淨值結果）
- 金額欄即時紅框驗證（非數字字元）
- 鍵盤導航：`Enter`/`Tab` 科目→金額、金額 `Enter` 跳下一列或新增列、`↑↓` 跨列移動
- 深色/淺色模式切換，localStorage 記憶

---

## 部署方式

1. 開啟 Google Sheets → 「擴充功能」→「Apps Script」
2. 將 `程式碼.gs` 內容貼入預設的 `程式碼.gs`
3. 新增 HTML 檔案（命名為 `Index`），貼入 `Index.html` 內容
4. 部署 → 「新增部署」→ 類型選「網頁應用程式」
5. 執行身分：我、存取對象：任何人（或限組織內）

---

## 變更紀錄

| 日期 | 內容 |
|------|------|
| 2026-05-10 | 初版完成：指標卡、雙表格、深淺色模式、平衡狀態條、count-up 動畫 |
| 2026-05-13 | 全面視覺與 UX 升級：Skeleton 載入、Toast 通知、兩段式刪除確認、即時紅框驗證、鍵盤導航、JS 模組化重構、指標卡漸層與頂部色條、按鈕 hover/active 動畫 |
