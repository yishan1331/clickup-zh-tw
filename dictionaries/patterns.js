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
  { re: /^-\s+you$/i, out: "- 你" },

  // ===== 2026-04 新增：收件匣 / 分頁數字 =====
  // 收件匣分頁「8 unread」已在最上方。
  // 「N selected」/「N Docs selected」
  { re: /^(\d+)\s+Docs?\s+selected$/i, out: "已選擇 $1 份文件" },
  { re: /^(\d+)\s+selected$/i, out: "已選擇 $1 項" },
  { re: /^(\d+)\s+Cleared$/i, out: "已清除 $1 項" },

  // 「All Users (N)」/「All Tasks (N)」等總數
  { re: /^All\s+Users\s+\((\d+)\)$/i, out: "所有使用者 ($1)" },
  { re: /^All\s+Tasks?\s+\((\d+)\)$/i, out: "所有任務 ($1)" },
  { re: /^All\s+Docs?\s+\((\d+)\)$/i, out: "所有文件 ($1)" },
  { re: /^My\s+Tasks?\s+\((\d+)\)$/i, out: "我的任務 ($1)" },

  // 匯入 / 使用量進度
  { re: /^(\d+)\s+of\s+(\d+)\s+docs?\s+imported$/i, out: "已匯入 $1 份文件（共 $2 份）" },
  { re: /^(\d+)\s+of\s+(\d+)\s+tasks?\s+imported$/i, out: "已匯入 $1 個任務（共 $2 個）" },
  { re: /^(\d+)\s+of\s+(\d+)\s+uses?$/i, out: "$1 / $2 次使用" },
  { re: /^(\d+)\s+used\s+out\s+of\s+(\d+)$/i, out: "已使用 $1 / $2" },
  { re: /^of\s+(\d+)\s+Task\s+Types?\s+used$/i, out: "/ 共 $1 個任務類型已使用" },

  // 閒置 / 剩餘
  { re: /^inactive\s+for\s+(\d+)\s+days?$/i, out: "閒置 $1 天" },
  { re: /^inactive\s+for\s+(\d+)\s+hours?$/i, out: "閒置 $1 小時" },
  { re: /^(\d+)\s+days?\s+left$/i, out: "剩 $1 天" },
  { re: /^(\d+)\s+hours?\s+left$/i, out: "剩 $1 小時" },

  // 重新整理時間
  { re: /^Refreshed:\s*just\s+now$/i, out: "剛剛更新" },
  { re: /^Refreshed:\s*(.+)$/i, out: "已重新整理：$1" },
  { re: /^Last\s+updated\s*:?\s*(.+)$/i, out: "最後更新：$1" },
  { re: /^Updated\s+(\d+)\s+(seconds?|minutes?|hours?|days?|weeks?|months?)\s+ago$/i, out: "$1 $2 前更新" },

  // 頻道 / 檢視計數
  { re: /^(\d+)\s+views?$/i, out: "$1 個檢視" },
  { re: /^(\d+)\s+channels?$/i, out: "$1 個頻道" },
  { re: /^(\d+)\s+agents?$/i, out: "$1 個代理" },
  { re: /^(\d+)\s+docs?$/i, out: "$1 份文件" },

  // 「Last N Days」篩選
  { re: /^Last\s+(\d+)\s+Days?$/i, out: "近 $1 天" },
  { re: /^Last\s+(\d+)\s+Weeks?$/i, out: "近 $1 週" },
  { re: /^Last\s+(\d+)\s+Months?$/i, out: "近 $1 個月" },
  { re: /^Last\s+(\d+)\s+Hours?$/i, out: "近 $1 小時" },
  { re: /^Next\s+(\d+)\s+Days?$/i, out: "未來 $1 天" },
  { re: /^Next\s+(\d+)\s+Weeks?$/i, out: "未來 $1 週" },

  // 分頁
  { re: /^Page\s+(\d+)\s+of\s+(\d+)$/i, out: "第 $1 頁，共 $2 頁" },
  { re: /^Page\s+(\d+)$/i, out: "第 $1 頁" },

  // 點數 / 儲存空間
  { re: /^(\d+)\s+credits?$/i, out: "$1 點" },
  { re: /^\+([\d,]+)\s+bonus$/i, out: "+$1 贈送" },
  { re: /^You\s+have\s+used\s+([\d.]+)\s*\/\s*(\d+)\s*(MB|GB|KB)\s*\.$/i, out: "你已使用 $1 / $2 $3。" },

  // 價錢格式（輸出單一 $ 需寫 $$ — 因為內容腳本會做 /\$(\d+)/ 替換）
  { re: /^\$?([\d,]+(?:\.\d+)?)\s*\/\s*(?:user|member)\s*\/\s*month$/i, out: "$$1 / 成員 / 月" },
  { re: /^\$?([\d,]+(?:\.\d+)?)\s*\/\s*(?:user|member)\s*\/\s*year$/i, out: "$$1 / 成員 / 年" },

  // 通知 / Inbox 其他訊息模板（名稱保留原文）
  { re: /^(.+?)\s+shared\s+(.+?)\s+with\s+you$/i, out: "$1 與你分享了 $2" },
  { re: /^(.+?)\s+invited\s+you\s+to\s+(.+)$/i, out: "$1 邀請你加入 $2" },
  { re: /^(.+?)\s+requested\s+access\s+to\s+(.+)$/i, out: "$1 要求存取 $2" },
  { re: /^(.+?)\s+approved\s+(.+)$/i, out: "$1 已核准 $2" },
  { re: /^(.+?)\s+denied\s+(.+)$/i, out: "$1 已拒絕 $2" },

  // 工時
  { re: /^(\d+)h\s+(\d+)m$/i, out: "$1 小時 $2 分" },
  { re: /^(\d+)\s+hours?\s+(\d+)\s+minutes?$/i, out: "$1 小時 $2 分" },
  { re: /^(\d+)\s+minutes?$/i, out: "$1 分鐘" }
];
