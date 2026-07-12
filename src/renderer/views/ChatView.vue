<template>
  <div id="app-layout">
    <Sidebar 
      :is-collapsed="chatStore.isSidebarCollapsed"  
      :tools="chatStore.tools" 
      :active-tools="chatStore.activeTools"
      :saved-histories="chatStore.savedHistories"
      v-model:apiKey="chatStore.apiKey" 
      @new-chat="chatStore.startNewChat"
      @load-history="chatStore.loadHistoryFromDb"
      @delete-history="chatStore.deleteHistory"
      @toggle-pin="chatStore.togglePinHistory"
    />
    
    <main id="chat-container">
      <ChatHeader 
        @toggle-sidebar="chatStore.toggleSidebar"  @export-history="chatStore.exportHistory"
        @import-history="chatStore.importHistory"
      />
      <ChatArea :messages="chatStore.messages" />
      <ChatInput :is-sending="chatStore.isSending" @send-message="chatStore.sendMessage" />
    </main>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useChatStore } from '../store/chatStore';

import Sidebar from '../components/Sidebar.vue';
import ChatHeader from '../components/ChatHeader.vue';
import ChatArea from '../components/ChatArea.vue';
import ChatInput from '../components/ChatInput.vue';

const chatStore = useChatStore();

onMounted(() => {
  chatStore.loadTools();
});
</script>