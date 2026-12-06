import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/qasas-al-noor/',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        manualChunks: {
          'data-prophets-1': ['./src/data/prophetsPart1.ts'],
          'data-prophets-2': ['./src/data/prophetsPart2.ts'],
          'data-seerah': ['./src/data/seerahData.ts'],
          'data-caliphs': ['./src/data/caliphsData.ts'],
          'data-companions': ['./src/data/companionsData.ts'],
          'data-tabiin': ['./src/data/tabiinData.ts'],
        },
      },
    },
  },
});
