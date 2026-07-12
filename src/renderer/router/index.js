// src/renderer/router/index.js
import { createRouter, createWebHashHistory } from 'vue-router';
import ChatView from '../views/ChatView.vue';

const routes = [
  { path: '/', component: ChatView },
  // 将来画面が増えたらここに追加するだけ
  // { path: '/settings', component: () => import('../views/SettingsView.vue') }
];

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
});