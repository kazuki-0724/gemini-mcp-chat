// vite.config.js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

export default defineConfig({
  plugins: [vue()],
  root: path.resolve(__dirname, 'src/renderer'), // Rendererディレクトリをルートに
  base: './', // ビルド時のパスを相対パスにする（Electronで必須）
  build: {
    outDir: '../../dist', // ルート(src/renderer)から見た出力先
    emptyOutDir: true,
  },
  server: {
    port: 5173, // main.jsで指定しているポートと合わせる
  }
});