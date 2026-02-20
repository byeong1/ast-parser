#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const args = process.argv.slice(2);

// ── Build ──

console.log('\x1b[36m%s\x1b[0m', '[Build] Compiling TypeScript...');

try {
  execSync('tsc', { cwd: rootDir, stdio: 'inherit' });
} catch {
  console.error('\x1b[31m%s\x1b[0m', '[Build] Compilation failed.');
  process.exit(1);
}

console.log('\x1b[32m%s\x1b[0m', '[Build] Done.\n');

// ── Run ──

const target = args.join(' ') || 'temp';
console.log('\x1b[36m%s\x1b[0m', `[Run] node dist/index.js ${target}\n`);

try {
  execSync(`node dist/index.js ${target}`, { cwd: rootDir, stdio: 'inherit' });
} catch (err) {
  const code = err && typeof err === 'object' && 'status' in err ? err.status : 1;
  process.exit(code || 1);
}
