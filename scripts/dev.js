const { spawn } = require('child_process');
const os = require('os');

// Detect Android / Termux
const isAndroid = os.platform() === 'android' || 
                  !!process.env.ANDROID_ROOT || 
                  (process.env.PREFIX && process.env.PREFIX.includes('com.termux'));

const args = ['dev'];

// Next.js 15+ defaults to Turbopack for next dev, but it does not compile on Android (ARM64 linux environment issues).
if (isAndroid) {
  args.push('--webpack');
  console.log('🤖 Android environment detected. Forcing Next.js Webpack engine instead of Turbopack...');
} else {
  console.log('🚀 Starting Next.js development server...');
}

const child = spawn('npx', ['next', ...args], {
  stdio: 'inherit',
  shell: true,
  env: {
    ...process.env,
    PORT: process.env.PORT || '3000'
  }
});

child.on('exit', (code) => {
  process.exit(code);
});
