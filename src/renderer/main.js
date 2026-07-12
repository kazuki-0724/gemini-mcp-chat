import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { router } from './router';
import App from './App.vue';
import './assets/css/style.css';

const app = createApp(App);

app.use(createPinia()); // 状態管理の有効化
app.use(router);        // ルーティングの有効化

app.mount('#app');