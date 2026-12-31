import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'react-router-dom',
        'lucide-react',
        'motion/react',
        'firebase/app',
        'firebase/auth',
        'firebase/firestore',
        'firebase/storage',
        'pdfjs-dist',
        'html2canvas',
        'html-to-image',
        'jspdf',
        'jszip',
      ],
    },
    server: {
      // Allow Cloud Run / AI Studio preview hostnames in Vite 8+
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var or Cloud Run preview runtime.
      // Do not modify—file watching is disabled to prevent flickering and WS errors.
      hmr:
        process.env.DISABLE_HMR === 'true' ||
        Boolean(process.env.APP_URL || process.env.K_SERVICE)
          ? false
          : true,
      // Disable Vite 8 standalone WebSocket listener on port 24678 when HMR is disabled.
      ws:
        process.env.DISABLE_HMR === 'true' ||
        Boolean(process.env.APP_URL || process.env.K_SERVICE)
          ? (false as const)
          : undefined,
      // Disable file watching when HMR is disabled to save CPU during agent edits.
      watch:
        process.env.DISABLE_HMR === 'true' ||
        Boolean(process.env.APP_URL || process.env.K_SERVICE)
          ? null
          : {},
    },
    build: {
      // server.ts serves public/assets and public/favicon.ico directly in production,
      // so skipping copyPublicDir eliminates ~54 MB of duplicate static PDFs/images in dist/.
      copyPublicDir: false,
      sourcemap: false,
    },
  };
});
