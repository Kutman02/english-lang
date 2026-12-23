import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Больше половины файла — слова, уроки и тексты: они нужны офлайн сразу.
  build: { chunkSizeWarningLimit: 700 },
})
