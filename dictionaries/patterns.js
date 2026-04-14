// ClickUp 動態字串樣式表（regex → 中文模板）
// 維護原則：
// 1. 由上往下匹配，先命中就回傳 → 具體的規則放前面
// 2. 只處理「整個字串」都能匹配的情況（用 ^ 與 $ 包住）
// 3. 使用非捕獲群組 (?:...) 以避免與 $1, $2 衝突
// 4. 模板用 $1, $2... 引用捕獲組

window.__CLICKUP_ZH_TW_PATTERNS__ = [
  // ===== 通知 / 數量 =====
  { re: /^(\d+)\s+unread$/i, out: "$1 則未讀" },
  { re: /^(\d+)\s+new$/i, out: "$1 則新訊息" },
  { re: /^(\d+)\s+notifications?$/i, out: "$1 則通知" },
  { re: /^(\d+)\s+messages?$/i, out: "$1 則訊息" },
  { re: /^(\d+)\s+comments?$/i, out: "$1 則留言" },
  { re: /^(\d+)\s+replies$/i, out: "$1 則回覆" },
  { re: /^(\d+)\s+reply$/i, out: "$1 則回覆" },
  { re: /^(\d+)\s+mentions?$/i, out: "$1 則提及" },

  // ===== 任務計數 =====
  { re: /^(\d+)\s+tasks?$/i, out: "$1 個任務" },
  { re: /^(\d+)\s+subtasks?$/i, out: "$1 個子任務" },
  { re: /^(\d+)\s+lists?$/i, out: "$1 個清單" },
  { re: /^(\d+)\s+folders?$/i, out: "$1 個資料夾" },
  { re: /^(\d+)\s+spaces?$/i, out: "$1 個工作空間" },
  { re: /^(\d+)\s+items?$/i, out: "$1 個項目" },
  { re: /^(\d+)\s+results?$/i, out: "$1 筆結果" },
  { re: /^(\d+)\s+members?$/i, out: "$1 位成員" },
  { re: /^(\d+)\s+guests?$/i, out: "$1 位訪客" },
  { re: /^(\d+)\s+people$/i, out: "$1 人" },

  // ===== 檔案 / 附件 =====
  { re: /^(\d+)\s+attachments?$/i, out: "$1 個附件" },
  { re: /^(\d+)\s+files?$/i, out: "$1 個檔案" },

  // ===== 到期 / 時間（相對）=====
  { re: /^Due\s+in\s+(\d+)\s+days?$/i, out: "$1 天後到期" },
  { re: /^Due\s+in\s+(\d+)\s+hours?$/i, out: "$1 小時後到期" },
  { re: /^Due\s+in\s+(\d+)\s+minutes?$/i, out: "$1 分鐘後到期" },
  { re: /^Overdue\s+by\s+(\d+)\s+days?$/i, out: "逾期 $1 天" },
  { re: /^Overdue\s+by\s+(\d+)\s+hours?$/i, out: "逾期 $1 小時" },
  { re: /^Due\s+(today|Today)$/i, out: "今天到期" },
  { re: /^Due\s+(tomorrow|Tomorrow)$/i, out: "明天到期" },
  { re: /^Due\s+(yesterday|Yesterday)$/i, out: "昨天到期" },

  // ===== 相對時間戳 =====
  { re: /^(\d+)\s+seconds?\s+ago$/i, out: "$1 秒前" },
  { re: /^(\d+)\s+minutes?\s+ago$/i, out: "$1 分鐘前" },
  { re: /^(\d+)\s+hours?\s+ago$/i, out: "$1 小時前" },
  { re: /^(\d+)\s+days?\s+ago$/i, out: "$1 天前" },
  { re: /^(\d+)\s+weeks?\s+ago$/i, out: "$1 週前" },
  { re: /^(\d+)\s+months?\s+ago$/i, out: "$1 個月前" },
  { re: /^(\d+)\s+years?\s+ago$/i, out: "$1 年前" },
  { re: /^just\s+now$/i, out: "剛剛" },
  { re: /^a\s+few\s+seconds?\s+ago$/i, out: "幾秒前" },
  { re: /^a\s+minute\s+ago$/i, out: "1 分鐘前" },
  { re: /^an\s+hour\s+ago$/i, out: "1 小時前" },
  { re: /^a\s+day\s+ago$/i, out: "1 天前" },
  { re: /^a\s+week\s+ago$/i, out: "1 週前" },
  { re: /^a\s+month\s+ago$/i, out: "1 個月前" },

  // ===== 「in X」未來時間 =====
  { re: /^in\s+(\d+)\s+seconds?$/i, out: "$1 秒後" },
  { re: /^in\s+(\d+)\s+minutes?$/i, out: "$1 分鐘後" },
  { re: /^in\s+(\d+)\s+hours?$/i, out: "$1 小時後" },
  { re: /^in\s+(\d+)\s+days?$/i, out: "$1 天後" },
  { re: /^in\s+(\d+)\s+weeks?$/i, out: "$1 週後" },
  { re: /^in\s+(\d+)\s+months?$/i, out: "$1 個月後" },

  // ===== 留言 / 通知內嵌句（名稱保留原文）=====
  // 匹配 "Astrid assigned this task to you"
  { re: /^(.+?)\s+assigned\s+this\s+task\s+to\s+you$/i, out: "$1 將此任務指派給你" },
  { re: /^(.+?)\s+assigned\s+you\s+to\s+this\s+task$/i, out: "$1 將此任務指派給你" },
  { re: /^(.+?)\s+mentioned\s+you$/i, out: "$1 提及了你" },
  { re: /^(.+?)\s+commented(\s+on\s+this\s+task)?$/i, out: "$1 留言" },
  { re: /^(.+?)\s+replied(\s+to\s+your\s+comment)?$/i, out: "$1 回覆了留言" },
  { re: /^(.+?)\s+added\s+you\s+as\s+a\s+watcher$/i, out: "$1 將你加為關注者" },
  { re: /^(.+?)\s+changed\s+the\s+status\s+to\s+(.+)$/i, out: "$1 將狀態改為 $2" },
  { re: /^(.+?)\s+created\s+this\s+task$/i, out: "$1 建立此任務" },
  { re: /^(.+?)\s+completed\s+this\s+task$/i, out: "$1 完成此任務" },
  { re: /^(.+?)\s+closed\s+this\s+task$/i, out: "$1 關閉此任務" },
  { re: /^(.+?)\s+reopened\s+this\s+task$/i, out: "$1 重新開啟此任務" },
  { re: /^(.+?)\s+set\s+the\s+due\s+date\s+to\s+(.+)$/i, out: "$1 將截止日期設為 $2" },
  { re: /^(.+?)\s+set\s+priority\s+to\s+(.+)$/i, out: "$1 將優先順序設為 $2" },
  { re: /^(.+?)\s+added\s+a\s+tag:\s*(.+)$/i, out: "$1 新增標籤：$2" },
  { re: /^(.+?)\s+uploaded\s+(\d+)\s+files?$/i, out: "$1 上傳了 $2 個檔案" },

  // ===== 搜尋 / 篩選提示 =====
  { re: /^Showing\s+(\d+)\s+of\s+(\d+)$/i, out: "顯示 $1 / $2 筆" },
  { re: /^(\d+)\s+of\s+(\d+)\s+selected$/i, out: "已選擇 $1 / $2" },
  { re: /^Search\s+(.+)$/i, out: "搜尋 $1" },

  // ===== 「— you」私訊標記 =====
  { re: /^—\s+you$/i, out: "— 你" },
  { re: /^-\s+you$/i, out: "- 你" }
];
