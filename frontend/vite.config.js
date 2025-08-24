import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
    plugins: [react()],
    server: {
        port: 3001,
        strictPort: true,
        allowedHosts: [
            '.k8s.best'
        ],
        proxy: {
            '/api': {
                target: 'http://localhost:3002',
                changeOrigin: true,
                secure: false
            },
            '/socket.io': {
                target: 'http://localhost:3002',
                changeOrigin: true,
                ws: true
            }
        }
    },
    base: './',
    build: {
        // Ensure assets are copied and paths are relative
        assetsDir: 'assets',
        // Copy public files to dist
        copyPublicDir: true
    }
});
