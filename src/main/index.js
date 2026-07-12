const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs/promises'); // 追加
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { mcpTools, handleToolCall } = require('./mcp/toolHandler');
const { saveHistory, getHistories, getHistoryById, deleteHistory, togglePinHistory } = require('./database');

let mainWindow;
let apiKeyInMemory = null;
let chatSession = null;
let currentSessionId = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1920,
    height: 1080,
    webPreferences: {
      // パスを src/main/index.js から見た src/preload/index.js に変更
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  
  const isDev = !app.isPackaged; // パッケージ化されていなければ(開発中なら) true

  if (isDev) {
    // 開発時はViteのサーバーを読み込む
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    // 本番時はビルドされたHTMLを読み込む
    // main.jsから見て、プロジェクトルートの dist/index.html を指定
    mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'));
  }
  // パスを src/main/index.js から見た src/renderer/index.html に変更
  // mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  apiKeyInMemory = null; // メモリから破棄
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('get-tools', () => {
  // GeminiのFunctionDeclarationsの配列をそのまま返す
  return mcpTools[0].functionDeclarations;
});

ipcMain.handle('send-chat', async (event, { message, apiKey }) => {
  if (apiKey) apiKeyInMemory = apiKey;
  if (!apiKeyInMemory) return { error: "APIキーが設定されていません。" };

  try {
    const genAI = new GoogleGenerativeAI(apiKeyInMemory);
    
    if (!chatSession) {
      const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash", tools: mcpTools });
      chatSession = model.startChat();
    }

    let result = await chatSession.sendMessage(message);
    let response = result.response;

    // 1. functionCallsが存在すれば実行し、結果を calls 変数に格納する
    const calls = response.functionCalls ? response.functionCalls() : undefined;
    // 2. calls が undefined ではなく、かつ中身が存在する場合のみ処理する
    if (calls && calls.length > 0) {
      response = await handleToolCall(response.functionCalls(), chatSession);
    }

    // === DBへの自動保存処理を追加 ===
    const history = await chatSession.getHistory();
    // 最初のユーザー発言をタイトルにする
    const firstUserMsg = history.find(h => h.role === 'user');
    const title = firstUserMsg ? firstUserMsg.parts[0].text.substring(0, 20) + '...' : 'New Chat';
    currentSessionId = saveHistory(currentSessionId, title, JSON.stringify(history));

    return { text: response.text() };
  } catch (error) {
    console.error(error);
    return { error: error.message };
  }
});

// 【エクスポート】会話履歴を取得してファイルに保存
ipcMain.handle('export-history', async () => {
  if (!chatSession) return { error: "保存する会話履歴がありません。" };
  
  try {
    // Gemini APIから現在の履歴配列を取得
    const history = await chatSession.getHistory();
    
    // Electronの保存ダイアログを表示
    const { filePath } = await dialog.showSaveDialog(mainWindow, {
      title: '会話履歴を保存',
      defaultPath: 'chat-history.json',
      filters: [{ name: 'JSON Files', extensions: ['json'] }]
    });

    if (filePath) {
      // 履歴データをJSON形式でファイルに書き出す
      await fs.writeFile(filePath, JSON.stringify(history, null, 2), 'utf8');
      return { success: true, filePath };
    }
    return { canceled: true };
  } catch (error) {
    console.error("Export Error:", error);
    return { error: error.message };
  }
});

// 【インポート】ファイルから履歴を読み込んでチャットを再構築
ipcMain.handle('import-history', async (event, apiKey) => {
  if (apiKey) apiKeyInMemory = apiKey;
  if (!apiKeyInMemory) return { error: "APIキーが設定されていません。" };

  try {
    // Electronのファイル選択ダイアログを表示
    const { filePaths } = await dialog.showOpenDialog(mainWindow, {
      title: '会話履歴を読み込む',
      filters: [{ name: 'JSON Files', extensions: ['json'] }],
      properties: ['openFile']
    });

    if (filePaths && filePaths.length > 0) {
      // ファイルを読み込んでJSONをパース
      const data = await fs.readFile(filePaths[0], 'utf8');
      const loadedHistory = JSON.parse(data);

      const genAI = new GoogleGenerativeAI(apiKeyInMemory);
      const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash", tools: mcpTools });
      
      // ★ポイント: startChatの引数に履歴を渡すことで、過去のコンテキストを引き継いで再開できる
      chatSession = model.startChat({ history: loadedHistory });
      
      return { success: true, history: loadedHistory };
    }
    return { canceled: true };
  } catch (error) {
    console.error("Import Error:", error);
    return { error: error.message };
  }
});

// 履歴一覧を取得
ipcMain.handle('get-db-histories', () => {
  return getHistories();
});

// 特定の履歴を読み込み
ipcMain.handle('load-db-history', async (event, { id, apiKey }) => {
  if (apiKey) apiKeyInMemory = apiKey;
  if (!apiKeyInMemory) return { error: "APIキーが設定されていません。" };

  try {
    const row = getHistoryById(id);
    if (!row) return { error: "履歴が見つかりません" };

    const loadedHistory = JSON.parse(row.history_json);
    const genAI = new GoogleGenerativeAI(apiKeyInMemory);
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash", tools: mcpTools });
    
    chatSession = model.startChat({ history: loadedHistory });
    currentSessionId = id; // セッションIDを引き継ぐ
    
    return { success: true, history: loadedHistory };
  } catch (error) {
    console.error("Load DB Error:", error);
    return { error: error.message };
  }
});

// 新規チャットを開始
ipcMain.handle('new-chat', () => {
  chatSession = null;
  currentSessionId = null;
  return { success: true };
});

// 履歴を削除する
ipcMain.handle('delete-history', (event, id) => {
  deleteHistory(id);
  // 現在開いているチャットを削除した場合はセッションをリセット
  if (currentSessionId === id) {
    chatSession = null;
    currentSessionId = null;
  }
  return { success: true };
});

// ピン留め状態を切り替える
ipcMain.handle('toggle-pin-history', (event, { id, isPinned }) => {
  togglePinHistory(id, isPinned);
  return { success: true };
});
