const { runLocalMcp } = require('./mcpClient');
const { getTodoTask, getUserProfile, getAddressByZipcode } = require('./apiClient');

// AIに提供するMCPツールおよび外部APIツールの定義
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
    },
    // 外部APIを呼び出すための定義を追加
    {
      name: "fetch_external_todo",
      description: "外部システムから指定されたIDのタスク（Todo）情報を取得します。ユーザーが特定のタスクや進捗について尋ねた場合に使用してください。",
      parameters: {
        type: "OBJECT",
        properties: {
          id: {
            type: "INTEGER",
            description: "取得したいタスクのID（例: 1）"
          }
        },
        required: ["id"]
      }
    },
    {
      name: "fetch_address_by_zipcode",
      description: "指定された郵便番号に対応する住所情報を取得します。ユーザーが特定の住所や地域情報について尋ねた場合に使用してください。",
      parameters: {
        type: "OBJECT",
        properties: {
          zipcode: {
            type: "STRING",
            description: "取得したい住所の郵便番号（例: '1000001'）"
          }
        },
        required: ["zipcode"]
      }
    },
    {
      name: "app_tool_toggle_sidebar",
      description: "サイドバーを切り替えるツールです。ユーザーがサイドバーの表示/非表示を切り替える操作を要求した場合に使用してください。",
      parameters: {}
    }
    ]
}];


// AIがツール呼び出しを要求した際のハンドリング処理
async function handleToolCall(functionCalls, chatSession) {
  const call = functionCalls[0];
  let toolResult = null;

  console.log(`[Tool Handler] AI requested tool: ${call.name}`);

  // 1. 呼び出された関数名に応じて適切なクライアントに振り分け
  if (call.name === "execute_mcp_tool") {
    toolResult = await runLocalMcp(call.args.command);
  } 
  else if (call.name === "fetch_external_todo") {
    // apiClientを呼び出す
    toolResult = await getTodoTask(call.args.id);
  } 
    else if (call.name === "fetch_address_by_zipcode") {
    // apiClientを呼び出す
    toolResult = await getAddressByZipcode(call.args.zipcode);
  }
  else if (call.name === "app_tool_toggle_sidebar") {
    // サイドバーを切り替えるツールの処理
    return {
      text: () => "toggle-sidebar" 
    };
  }
  else {
    throw new Error(`未対応のツール呼び出しです: ${call.name}`);
  }

  // 2. 取得した結果をAIに返し、最終的な人間向けの回答を生成させる
  const result = await chatSession.sendMessage([{
    functionResponse: {
      name: call.name,
      response: toolResult
    }
  }]);
  
  return result.response;
}

module.exports = {
  mcpTools,
  handleToolCall
};