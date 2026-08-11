import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/karyawan': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/komponen-gaji': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/periode-gaji': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/payroll': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/slip-gaji': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/detail-pph21': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/laporan': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/email': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
