const https = require('https');

const data = JSON.stringify({
  email: 'superadmin@naturasfeed.com',
  password: 'Admin123!',
  rememberMe: false
});

const options = {
  hostname: 'pareto-erp.vercel.app',
  port: 443,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

console.log('🔄 Testing production login...');
console.log('URL: https://pareto-erp.vercel.app/api/auth/login');
console.log('Email: superadmin@naturasfeed.com');
console.log('');

const req = https.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  console.log('Headers:', JSON.stringify(res.headers, null, 2));
  console.log('');

  let responseData = '';

  res.on('data', (chunk) => {
    responseData += chunk;
  });

  res.on('end', () => {
    console.log('Response Body:');
    try {
      const parsed = JSON.parse(responseData);
      console.log(JSON.stringify(parsed, null, 2));
      
      if (res.statusCode === 200 && parsed.success) {
        console.log('\n✅ Login successful!');
      } else {
        console.log('\n❌ Login failed!');
      }
    } catch (e) {
      console.log(responseData);
      console.log('\n❌ Failed to parse response');
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Request error:', error);
});

req.write(data);
req.end();
