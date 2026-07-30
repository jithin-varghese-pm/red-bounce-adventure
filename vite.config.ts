import { defineConfig } from 'vite';

// Relative base ('./') makes the built asset URLs work no matter what the
// GitHub Pages sub-path is (e.g. https://<user>.github.io/<repo>/), so the
// same `dist/` output can be deployed to a project site or a custom domain.
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsDir: 'assets',
  },
  server: {
    host: true,
    open: true,
  },
});
