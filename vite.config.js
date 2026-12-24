import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite 构建配置：开发端口 3000，构建产物输出到 build/（与部署指南一致）
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    open: false,
  },
  preview: {
    port: 4173,
  },
  build: {
    outDir: 'build',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1500,
  },
});
