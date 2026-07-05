const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  sendChat: (data) => ipcRenderer.invoke('send-chat', data)
});