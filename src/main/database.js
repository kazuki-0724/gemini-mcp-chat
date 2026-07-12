const Database = require('better-sqlite3');
const path = require('path');
const { app } = require('electron');

// userDataディレクトリにDBを作成 (アプリ更新時も消えない場所)
const dbPath = path.join(app.getPath('userData'), 'chat_history.db');
const db = new Database(dbPath);

// テーブル初期化 (チャット履歴をJSONとして丸ごと保存する設計)
db.exec(`
  CREATE TABLE IF NOT EXISTS chat_histories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    history_json TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

try {
  db.exec("ALTER TABLE chat_histories ADD COLUMN is_pinned INTEGER DEFAULT 0");
} catch (e) { /* 既に存在する場合は無視 */ }

function saveHistory(id, title, historyJson) {
  if (id) {
    const stmt = db.prepare('UPDATE chat_histories SET history_json = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    stmt.run(historyJson, id);
    return id;
  } else {
    const stmt = db.prepare('INSERT INTO chat_histories (title, history_json) VALUES (?, ?)');
    const info = stmt.run(title, historyJson);
    return info.lastInsertRowid;
  }
}

function getHistories() {
  const stmt = db.prepare('SELECT id, title, updated_at, is_pinned FROM chat_histories ORDER BY is_pinned DESC, updated_at DESC');
  return stmt.all();
}

function getHistoryById(id) {
  const stmt = db.prepare('SELECT history_json FROM chat_histories WHERE id = ?');
  return stmt.get(id);
}

function deleteHistory(id) {
  const stmt = db.prepare('DELETE FROM chat_histories WHERE id = ?');
  stmt.run(id);
}

function togglePinHistory(id, isPinned) {
  const stmt = db.prepare('UPDATE chat_histories SET is_pinned = ? WHERE id = ?');
  stmt.run(isPinned ? 1 : 0, id);
}

module.exports = { saveHistory, getHistories, getHistoryById, deleteHistory, togglePinHistory };