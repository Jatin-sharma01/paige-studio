import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
export default defineConfig({
  root: path.join(here, 'history_viewer'),
  publicDir: path.resolve(here, '..'),
  plugins: [react()],
  server: {host: '127.0.0.1', port: 4332, strictPort: true, fs: {allow: [path.resolve(here, '../../..')]}},
});
