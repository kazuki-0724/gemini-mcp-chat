<template>
  <header id="chat-header">
    <div class="header-left">
      <button @click="$emit('toggle-sidebar')" title="ツール一覧を切り替え" style="background:none; border:none; color:var(--text-main); font-size:18px; cursor:pointer;">
        <i class="fa-solid fa-bars"></i>
      </button>
      <span class="agent-title">Gemini MCP Agent</span>
    </div>
    <!-- <div class="history-actions" style="display: flex; gap: 10px; margin-right: auto; margin-left: 20px;">
      <button @click="$emit('export-history')" title="履歴を保存" style="background:none; border:none; color:var(--text-main); cursor:pointer;">
        <i class="fa-solid fa-download"></i> 保存
      </button>
      <button @click="$emit('import-history')" title="履歴を読み込む" style="background:none; border:none; color:var(--text-main); cursor:pointer;">
        <i class="fa-solid fa-folder-open"></i> 読込
      </button>
    </div> -->
  </header>
</template>

<script setup>
defineEmits(['toggle-sidebar', 'export-history', 'import-history']);
</script>