<template>
  <div id="chatHistory" ref="chatHistoryRef">
    <div v-if="messages.length === 0" class="welcome-screen">
      <div class="bot-icon"><i class="fa-solid fa-robot"></i></div>
      <h1>何かお手伝いすることはありますか？</h1>
      <p>左パネルに表示されているローカルツールや外部APIを、AIが自律的に判断して実行します。</p>
    </div>

    <div v-for="(msg, index) in messages" :key="index" :class="['message', msg.sender]">
      {{ msg.text }}
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue';

const props = defineProps({
  messages: Array
});

const chatHistoryRef = ref(null);

watch(() => props.messages, async () => {
  await nextTick();
  if (chatHistoryRef.value) {
    chatHistoryRef.value.scrollTop = chatHistoryRef.value.scrollHeight;
  }
}, { deep: true });
</script>