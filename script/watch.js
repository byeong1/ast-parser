#!/usr/bin/env node

const { execSync, spawn } = require('child_process');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');

// ── Build ──

console.log('\x1b[36m%s\x1b[0m', '[Build] Compiling TypeScript...');

try {
  execSync('tsc', { cwd: rootDir, stdio: 'inherit' });
} catch {
  console.error('\x1b[31m%s\x1b[0m', '[Build] Compilation failed.');
  process.exit(1);
}

console.log('\x1b[32m%s\x1b[0m', '[Build] Done.\n');

// ── Watch ──

console.log('\x1b[36m%s\x1b[0m', '[Watch] Starting file watcher...\n');

const child = spawn('node', ['dist/watch.js'], {
  cwd: rootDir,
  stdio: 'inherit',
});

child.on('close', (code) => {
  if (code !== 0 && code !== null) {
    console.error('\x1b[31m%s\x1b[0m', `\n[Watch] Process exited with code ${code}`);
    process.exit(code);
  }
});

child.on('error', (err) => {
  console.error('\x1b[31m%s\x1b[0m', `[Watch] Failed to start: ${err.message}`);
  process.exit(1);
});

process.on('SIGINT', () => {
  child.kill('SIGINT');
});

process.on('SIGTERM', () => {
  child.kill('SIGTERM');
});
