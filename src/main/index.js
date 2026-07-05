const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

let mainWindow;
let apiKeyInMemory = null; // メモリ上でのみAPIキーを保持
let chatSession = null;

// AIに提供するMCPツールの定義（Gemini Function Calling用）
const mcpTools = [{
  functionDeclarations: [
    {
      name: "execute_mcp_tool",
      description: "ローカルシステムの情報取得やファイル操作を行うMCPツールを呼び出します。ユーザーがローカル環境に関する質問や作業を要求した場合に使用してください。",
      parameters: {
        type: "OBJECT",
        properties: {
          command: {
            type: "STRING",
            description: "実行するアクション（例: 'get_time', 'get_os_info'）"
          }
        },
        required: ["command"]
      }
    }
  ]
}];

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  apiKeyInMemory = null; // ウィンドウが閉じられたら明示的に破棄
  if (process.platform !== 'darwin') app.quit();
});

// 実際のMCPクライアント呼び出しをシミュレートする関数
// ※ここに実際の実装（例: @modelcontextprotocol/sdk を使ったローカルサーバーとの通信）を組み込みます
async function runLocalMcp(command) {
  console.log(`[MCP Server Call] Executing: ${command}`);
  if (command === 'get_time') return { result: new Date().toString() };
  if (command === 'get_os_info') return { result: `${process.platform} ${process.arch}` };
  return { error: "Unknown command" };
}

// レンダラープロセスからのチャット送信リクエストを処理
ipcMain.handle('send-chat', async (event, { message, apiKey }) => {
  if (apiKey) apiKeyInMemory = apiKey;
  if (!apiKeyInMemory) return { error: "APIキーが設定されていません。" };

  try {
    const genAI = new GoogleGenerativeAI(apiKeyInMemory);
    
    // セッションが存在しない場合、またはキーが変わった場合は初期化
    if (!chatSession) {
      const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash", tools: mcpTools });
      chatSession = model.startChat();
    }

    // AIにメッセージを送信
    let result = await chatSession.sendMessage(message);
    let response = result.response;

    // AIが「MCPツールを使う必要がある」と判断した場合
    if (response.functionCalls && response.functionCalls().length > 0) {
      const call = response.functionCalls()[0];
      
      if (call.name === "execute_mcp_tool") {
        const mcpResult = await runLocalMcp(call.args.command);
        
        // 取得したローカルデータをAIに返し、最終的な回答を生成させる
        result = await chatSession.sendMessage([{
          functionResponse: {
            name: "execute_mcp_tool",
            response: mcpResult
          }
        }]);
        response = result.response;
      }
    }

    return { text: response.text() };
  } catch (error) {
    console.error(error);
    return { error: error.message };
  }
});