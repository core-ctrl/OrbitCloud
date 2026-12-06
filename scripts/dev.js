/* eslint-disable @typescript-eslint/no-require-imports */
const { spawn } = require('child_process');
const os = require('os');

const args = ['dev'];

console.log('🚀 Starting Next.js development server...');


const child = spawn('npx', ['next', ...args], {
  stdio: 'inherit',
  shell: true,
  env: {
    ...process.env,
    PORT: '3000' // Hardcoded so it always stays on 3000 even if system PORT is set
  }
});

child.on('exit', (code) => {
  process.exit(code);
});
