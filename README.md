# gemini-mcp-chat

Gemini API と Electron を使った、MCP(Function Calling)対応のデスクトップチャットアプリです。

## 特徴

- Electron ベースのデスクトップアプリ
- Gemini とのチャット機能
- Function Calling を使ったローカルツール呼び出し
- APIキーは永続化せず、メモリ上にのみ保持

## 現在のMCP実装内容

このリポジトリでは、MCP呼び出し部分は最小構成のサンプル実装です。

- `get_time`: 現在時刻を返す
- `get_os_info`: 実行中OS情報 (`platform` / `arch`) を返す

未定義コマンドは `Unknown command` を返します。

## 動作環境

- Node.js 18 以上推奨
- npm
- Windows (ビルド設定は `electron-builder --win`)

## セットアップ

```bash
npm install
```

## 開発起動

```bash
npm start
```

起動後、画面上部の `Gemini API Key` にキーを入力してチャットを送信してください。

## ビルド

Windows向けインストーラー (NSIS) を作成します。

```bash
npm run build
```

生成物は `build/` 配下に出力されます。

## プロジェクト構成

```text
src/
	main/      # Electronメインプロセス (Gemini呼び出し、MCPツール実行)
	preload/   # contextBridge経由でレンダラーにAPI公開
	renderer/  # UI (HTML/JS)
build/       # ビルド成果物
```

## 技術スタック

- Electron
- @google/generative-ai
- electron-builder

## MCPツールを追加する場合

mcpClient／apiClientにツールを追加する。

- mcpClient：ローカルで処理しきれるツールを定義する。
- apiClient：外部APIを利用するツールを定義する。
- toolHandler：追加したツールを登録する。

## 注意事項

- APIキーはメモリ保持のみで、ファイル保存はしません。
- 現在のMCP呼び出しはサンプル実装です。実運用では `runLocalMcp` を実際のMCPサーバー連携に置き換えてください。
- 利用モデル名は `src/main/index.js` の設定に依存します。必要に応じて変更してください。

## ライセンス

ISC
