import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

/** Vite 构建配置 */
export default defineConfig({
  plugins: [vue(), tailwindcss()],
})
