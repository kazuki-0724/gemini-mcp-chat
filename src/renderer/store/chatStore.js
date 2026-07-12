import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useChatStore = defineStore('chat', () => {
  const tools = ref([]);
  const messages = ref([]);
  const apiKey = ref('');
  const isSending = ref(false);
  const activeTools = ref([]);
  const isSidebarCollapsed = ref(false);
  const savedHistories = ref([]);

  const toggleSidebar = () => {
    isSidebarCollapsed.value = !isSidebarCollapsed.value;
  };

  const loadTools = async () => {
    try {
      tools.value = await window.api.getTools();
      await fetchSavedHistories();
    } catch (e) {
      messages.value.push({ sender: 'system-error', text: 'ツール取得失敗' });
    }
  };

  const fetchSavedHistories = async () => {
    savedHistories.value = await window.api.getDbHistories();
  };

  const sendMessage = async (text) => {
    messages.value.push({ sender: 'user', text });
    isSending.value = true;

    // デモ演出の復活
    if (text.includes('時間') || text.includes('OS') || text.includes('ローカル')) activeTools.value.push('execute_mcp_tool');
    if (text.includes('タスク') || text.includes('外部') || text.includes('todo')) activeTools.value.push('fetch_external_todo');

    try {
      const response = await window.api.sendChat({ message: text, apiKey: apiKey.value });
      
      // サイドバーの開閉処理が含まれていた場合（View側で監視させるためテキストで返す）
      if (response.text && response.text.includes('toggle-sidebar')) {
         messages.value.push({ sender: 'ai', text: 'サイドバーを切り替えます...' });
         toggleSidebar();
      } else {
        messages.value.push({ sender: 'ai', text: response.text });
      }
    } catch (error) {
      messages.value.push({ sender: 'system-error', text: error.message });
    } finally {
      activeTools.value = []; // 完了したらクリア
      isSending.value = false;
      await fetchSavedHistories();
    }
  };

  // 履歴エクスポート
  const exportHistory = async () => {
    const result = await window.api.exportHistory();
    if (result.success) messages.value.push({ sender: 'system-error', text: `履歴を保存しました: ${result.filePath}` });
    else if (result.error) messages.value.push({ sender: 'system-error', text: `保存エラー: ${result.error}` });
  };

  // 履歴インポート
  const importHistory = async () => {
    const result = await window.api.importHistory(apiKey.value);
    if (result.success) {
      messages.value = [];
      result.history.forEach(item => {
        const sender = item.role === 'user' ? 'user' : 'ai';
        const textParts = item.parts.map(p => p.text).filter(Boolean).join('\n');
        if (textParts) messages.value.push({ sender, text: textParts });
      });
      messages.value.push({ sender: 'system-error', text: '会話履歴を復元しました。続きからチャット可能です。' });
    } else if (result.error) {
      messages.value.push({ sender: 'system-error', text: `読込エラー: ${result.error}` });
    }
  };

  // 新規チャット
  const startNewChat = async () => {
    await window.api.newChat();
    messages.value = [];
  };

  // DBから履歴をロード
  const loadHistoryFromDb = async (id) => {
    const result = await window.api.loadDbHistory({ id, apiKey: apiKey.value });
    if (result.success) {
      messages.value = [];
      result.history.forEach(item => {
        const sender = item.role === 'user' ? 'user' : 'ai';
        const textParts = item.parts.map(p => p.text).filter(Boolean).join('\n');
        if (textParts) messages.value.push({ sender, text: textParts });
      });
      messages.value.push({ sender: 'system-error', text: '過去のチャットを復元しました。' });
    } else {
      messages.value.push({ sender: 'system-error', text: `読込エラー: ${result.error}` });
    }
  };

  const deleteHistory = async (id) => {
    await window.api.deleteHistory(id);
    await fetchSavedHistories(); // 削除後に一覧を更新
  };

  const togglePinHistory = async (id, currentPinned) => {
    await window.api.togglePinHistory({ id, isPinned: !currentPinned });
    await fetchSavedHistories(); // 状態変更後に一覧を更新
  };

  return { 
    tools, messages, apiKey, isSending, activeTools, isSidebarCollapsed, savedHistories,
    loadTools, sendMessage, exportHistory, importHistory, toggleSidebar,
    startNewChat, loadHistoryFromDb, deleteHistory, togglePinHistory
  };
});