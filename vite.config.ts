import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setupTests.ts',
    css: true,
    restoreMocks: true,
    clearMocks: true,
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  
});
