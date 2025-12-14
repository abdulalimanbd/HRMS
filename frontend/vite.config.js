import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3050,      // তোমার চাওয়া অনুযায়ী পোর্ট
    host: true,      // নেটওয়ার্কের অন্য পিসি থেকে এক্সেস করার জন্য
    strictPort: true,
  }
})