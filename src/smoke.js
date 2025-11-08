const http = require('http');

const data = JSON.stringify({
  fullName: 'Smoke Test',
  email: 'smoke+' + Date.now() + '@example.com',
  password: 'test1234'
});

const opts = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/auth/register',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
};

const req = http.request(opts, res => {
  let d = '';
  res.on('data', c => d += c);
  res.on('end', () => {
    console.log('STATUS', res.statusCode);
    try {
      console.log(JSON.parse(d));
    } catch (e) { console.log(d); }
    process.exit(0);
  });
});

req.on('error', e => {
  console.error('ERR', e.message);
  process.exit(1);
});

req.write(data);
req.end();
