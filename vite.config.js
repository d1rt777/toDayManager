import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' — относительные пути, сайт работает и на github.io/<репозиторий>/, и в корне домена
export default defineConfig({ base: './', plugins: [react()] });
