<template>
  <footer id="chat-input-area">
    <div class="input-container-wrapper">
      <textarea
        id="messageInput"
        v-model="inputText" 
        @keydown.enter.prevent="handleSend"
        :disabled="isSending"
        placeholder="メッセージを入力... (Shift+Enterで改行)" 
        rows="1"
      ></textarea>
      <button @click="handleSend" :disabled="isSending || !inputText.trim()" title="送信" id="sendBtn">
        <i class="fa-solid fa-paper-plane"></i>
      </button>
    </div>
  </footer>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
  isSending: Boolean
});

const emit = defineEmits(['send-message']);
const inputText = ref('');

const handleSend = () => {
  const text = inputText.value.trim();
  if (!text || props.isSending) return;

  emit('send-message', text);
  inputText.value = '';
};
</script>