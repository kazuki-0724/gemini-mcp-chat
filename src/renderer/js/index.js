const chatHistory = document.getElementById('chatHistory');
const messageInput = document.getElementById('messageInput');
const apiKeyInput = document.getElementById('apiKeyInput');
const sendBtn = document.getElementById('sendBtn');

function appendMessage(sender, text) {
  const div = document.createElement('div');
  div.className = `message ${sender}`;
  div.textContent = text;
  chatHistory.appendChild(div);
  chatHistory.scrollTop = chatHistory.scrollHeight;
}

async function sendMessage() {
  const text = messageInput.value.trim();
  const apiKey = apiKeyInput.value.trim();
  
  if (!text) return;
  
  appendMessage('user', text);
  messageInput.value = '';
  sendBtn.disabled = true;

  // メインプロセスへ送信。APIキーは初回入力時、または変更された場合のみ使用される
  const response = await window.api.sendChat({ message: text, apiKey });

  console.log('Response from main process:', response);

  if (response.error) {
    appendMessage('system-error', `Error: ${response.error}`);
  } else {
    appendMessage('ai', response.text);
  }
  
  sendBtn.disabled = false;
  messageInput.focus();
}

sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') sendMessage();
});