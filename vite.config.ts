import { defineConfig } from 'vite';

export default defineConfig({
  root: 'source',
  publicDir: '../public',
  input: {
    principal: 'index.html',
    privacidade: 'privacidade/index.html',
    obrigado: 'obrigado/index.html',
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    target: 'baseline-widely-available',
    cssCodeSplit: false,
  },
});
