import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const here = import.meta.dirname;
const fallbackPkg = path.resolve(here, '../pantheon-ops-ui/package.json');
const req = createRequire(
  fs.existsSync(path.join(here, 'node_modules/vite/package.json'))
    ? path.join(here, 'package.json')
    : fallbackPkg,
);

const { defineConfig } = req('vite');
const react = req('@vitejs/plugin-react').default ?? req('@vitejs/plugin-react');
const tailwindcss = req('@tailwindcss/vite').default ?? req('@tailwindcss/vite');
const sharedNm = path.resolve(here, '../pantheon-ops-ui/node_modules');

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(here, '.'),
      ...(!fs.existsSync(path.join(here, 'node_modules/react'))
        ? {
            react: path.join(sharedNm, 'react'),
            'react-dom': path.join(sharedNm, 'react-dom'),
            'lucide-react': path.join(sharedNm, 'lucide-react'),
          }
        : {}),
    },
  },
  server: {
    host: '127.0.0.1',
    port: 3001,
    fs: {
      allow: [path.resolve(here, '..')],
    },
  },
});
