// @ts-expect-error node built-in without @types/node
import { execSync } from 'node:child_process';
// @ts-expect-error node built-in without @types/node
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function getAppVersion(): string {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as {
    version: string;
    versionBaseCommit?: number;
  };
  const [major = '1', minor = '0', basePatch = '0'] = pkg.version.split('.');
  const baseCommit = pkg.versionBaseCommit ?? 79;
  let commitCount = baseCommit + 1;
  try {
    commitCount = Number(execSync('git rev-list --count HEAD', { encoding: 'utf8' }).trim());
  } catch {
    // fallback if git is unavailable
  }
  const patch = Math.max(Number(basePatch), Number(basePatch) + (commitCount - baseCommit));
  return `v${major}.${minor}.${patch}`;
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __APP_VERSION__: JSON.stringify(getAppVersion()),
  },
  optimizeDeps: {
    exclude: ['@grame/faustwasm'],
  },
  esbuild: {
    minifyIdentifiers: false,
  },
  build: {
    target: 'es2022',
  },
  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },
});
