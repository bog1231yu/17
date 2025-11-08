const { spawn } = require('child_process');
const net = require('net');
const path = require('path');

function waitForPort(port, host = '127.0.0.1', timeout = 20000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    (function attempt() {
      const socket = new net.Socket();
      socket.setTimeout(1000);
      socket.once('connect', () => {
        socket.destroy();
        resolve();
      });
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() - start > timeout) return reject(new Error('Timeout waiting for port'));
        setTimeout(attempt, 200);
      });
      socket.once('timeout', () => {
        socket.destroy();
        if (Date.now() - start > timeout) return reject(new Error('Timeout waiting for port'));
        setTimeout(attempt, 200);
      });
      socket.connect(port, host);
    })();
  });
}

async function run() {
  console.log('Starting server (in-memory MongoDB)...');
  const serverProc = spawn(process.execPath, [path.join(__dirname, 'index.js')], {
    env: Object.assign({}, process.env, { USE_MEMORY: 'true' }),
    stdio: ['ignore', 'pipe', 'pipe']
  });

  serverProc.stdout.on('data', d => process.stdout.write(`[server] ${d}`));
  serverProc.stderr.on('data', d => process.stderr.write(`[server-err] ${d}`));

  try {
    await waitForPort(3000, '127.0.0.1', 20000);
  } catch (err) {
    console.error('Server did not start in time:', err.message);
    serverProc.kill();
    process.exit(1);
  }

  console.log('Server appears up on port 3000 — running smoke test...');

  const smoke = spawn(process.execPath, [path.join(__dirname, 'smoke.js')], { stdio: 'inherit' });
  smoke.on('exit', (code) => {
    console.log('Smoke script exited with code', code);
    // shut down server
    serverProc.kill();
    process.exit(code === 0 ? 0 : 1);
  });
  smoke.on('error', (err) => {
    console.error('Smoke process error', err);
    serverProc.kill();
    process.exit(1);
  });
}

run();
