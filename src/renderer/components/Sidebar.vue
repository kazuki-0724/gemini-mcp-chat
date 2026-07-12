<template>
  <aside id="tools-sidebar" :class="{ collapsed: isCollapsed }">
    <div class="sidebar-tabs">
      <button :class="{ active: activeTab === 'history' }" @click="activeTab = 'history'">
        <i class="fa-solid fa-clock-rotate-left"></i> History
      </button>
      <button :class="{ active: activeTab === 'tools' }" @click="activeTab = 'tools'">
        <i class="fa-solid fa-wrench"></i> Tools
      </button>
    </div>
    
    <div v-show="activeTab === 'tools'" class="tools-list">
      <div 
        v-for="tool in tools" 
        :key="tool.name" 
        class="tool-card"
        :style="activeTools.includes(tool.name) ? { borderColor: 'var(--accent-color)' } : {}"
      >
        <div class="tool-tags">
          <span :class="['tag', getToolTagClass(tool.name)]">{{ getToolTagText(tool.name) }}</span>
          <span :class="['status-dot', activeTools.includes(tool.name) ? 'active-running' : 'online']"></span>
        </div>
        <h3>{{ tool.name }}</h3>
        <p>{{ tool.description }}</p>
      </div>
    </div>

    <div v-show="activeTab === 'history'" class="history-list">
      <button class="new-chat-btn" @click="$emit('new-chat')">
        <i class="fa-solid fa-plus"></i> 新しいチャット
      </button>
      
      <div 
        v-for="hist in savedHistories" 
        :key="hist.id" 
        class="history-card"
        @click="$emit('load-history', hist.id)"
      >
        <div class="history-card-content">
          <i v-if="hist.is_pinned" class="fa-solid fa-thumbtack pinned-icon"></i>
          <i v-else class="fa-regular fa-message"></i>
          <span class="history-title">{{ hist.title }}</span>
        </div>
        
        <div class="history-menu-container">
          <button class="menu-btn" @click.stop="toggleMenu(hist.id, $event)">
            <i class="fa-solid fa-ellipsis-vertical"></i>
          </button>
          
          <div v-if="activeMenuId === hist.id" class="history-menu">
            <button @click.stop="handlePin(hist)">
              <i class="fa-solid fa-thumbtack"></i> {{ hist.is_pinned ? 'ピン留め解除' : 'ピン留め' }}
            </button>
            <button class="delete-btn" @click.stop="handleDelete(hist.id)">
              <i class="fa-regular fa-trash-can"></i> 削除
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <div class="sidebar-footer">
      <div class="api-key-box">
        <i class="fa-solid fa-lock"></i>
        <input type="password" id="apiKeyInput" v-model="apiKey" placeholder="Gemini API Key">
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  isCollapsed: Boolean,
  tools: Array,
  activeTools: Array,
  savedHistories: Array
});

// defineEmitsはここで1回だけ定義します
const emit = defineEmits(['new-chat', 'load-history', 'delete-history', 'toggle-pin']);
const apiKey = defineModel('apiKey'); 

const activeTab = ref('history');

const getToolTagClass = (name) => name.includes('fetch') || name.includes('api') ? 'tag-api' : 'tag-mcp';
const getToolTagText = (name) => name.includes('fetch') || name.includes('api') ? 'External API' : 'MCP (Local)';

// === メニュー制御と履歴アクションのロジック ===
const activeMenuId = ref(null);

const toggleMenu = (id, event) => {
  event.stopPropagation(); // 履歴ロードのクリックイベントを発火させない
  activeMenuId.value = activeMenuId.value === id ? null : id;
};

const closeMenu = () => {
  activeMenuId.value = null;
};

// 画面のどこかをクリックしたらメニューを閉じる
onMounted(() => window.addEventListener('click', closeMenu));
onUnmounted(() => window.removeEventListener('click', closeMenu));

const handlePin = (hist) => {
  emit('toggle-pin', hist.id, hist.is_pinned);
  closeMenu();
};

const handleDelete = (id) => {
  if(confirm('この履歴を削除しますか？')) {
    emit('delete-history', id);
  }
  closeMenu();
};
</script>