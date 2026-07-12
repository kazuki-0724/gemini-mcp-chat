const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // メインプロセスにチャットメッセージを送信し、レスポンスを受け取る
  sendChat: (data) => ipcRenderer.invoke('send-chat', data),
  // メインプロセスからMCPツールの情報を取得
  getTools: () => ipcRenderer.invoke('get-tools'),
  // メインプロセスに履歴のエクスポートを依頼
  exportHistory: () => ipcRenderer.invoke('export-history'),
  // メインプロセスに履歴のインポートを依頼
  importHistory: (apiKey) => ipcRenderer.invoke('import-history', apiKey),

  getDbHistories: () => ipcRenderer.invoke('get-db-histories'),
  loadDbHistory: (data) => ipcRenderer.invoke('load-db-history', data),
  newChat: () => ipcRenderer.invoke('new-chat'),

  deleteHistory: (id) => ipcRenderer.invoke('delete-history', id),
  togglePinHistory: (data) => ipcRenderer.invoke('toggle-pin-history', data)

});