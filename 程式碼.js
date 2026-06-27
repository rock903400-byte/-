/**
 * 1. 網頁入口函式
 */
function doGet() {
  return HtmlService.createTemplateFromFile('Index')
      .evaluate()
      .setTitle('資產負債表編輯系統')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * 2. 讀取資料函式 (含防呆與自動初始化)
 */
function getFinancialData() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName("帳務資料");
    
    // 防呆：如果沒有該分頁，自動建立一個並寫入標題
    if (!sheet) {
      sheet = ss.insertSheet("帳務資料");
      sheet.appendRow(["類別", "科目", "金額"]);
      return { assets: [], liabilities: [], equity: [], totalA: 0, totalL: 0, totalE: 0 };
    }
    
    const data = sheet.getDataRange().getValues();
    const rawData = data.slice(1); // 排除標題列
    
    let result = {
      assets: [], liabilities: [], equity: [], totalA: 0, totalL: 0, totalE: 0
    };

    rawData.forEach(row => {
      // 確保即使有空白列也能略過
      if (!row[0] || !row[1]) return; 
      
      const item = { name: row[1].toString(), amount: Number(row[2]) || 0 };
      if (row[0] === "資產") {
        result.assets.push(item);
        result.totalA += item.amount;
      } else if (row[0] === "負債") {
        result.liabilities.push(item);
        result.totalL += item.amount;
      } else if (row[0] === "權益") {
        result.equity.push(item);
        result.totalE += item.amount;
      }
    });
    
    return result;
  } catch (error) {
    console.error("讀取資料錯誤：", error);
    return { assets: [], liabilities: [], equity: [], totalA: 0, totalL: 0, totalE: 0, error: error.message };
  }
}

/**
 * 3. 更新資料函式 (含錯誤攔截)
 */
function updateSheetData(clientData) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName("帳務資料");
    
    if (!sheet) {
      sheet = ss.insertSheet("帳務資料");
      sheet.appendRow(["類別", "科目", "金額"]);
    }
    
    // 清空原本的資料內容 (保留標題列)
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      sheet.getRange(2, 1, lastRow - 1, 3).clearContent();
    }

    // 將前端傳回的新資料寫入
    if (clientData && clientData.length > 0) {
      sheet.getRange(2, 1, clientData.length, 3).setValues(clientData);
    }
    
    return { success: true, message: "✅ 資料已成功同步至試算表！" };
  } catch (error) {
    console.error("更新資料錯誤：", error);
    return { success: false, message: "❌ 儲存失敗：" + error.message };
  }
}