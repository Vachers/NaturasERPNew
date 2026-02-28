const https = require('https');

const data = JSON.stringify({
  name: 'Test Kategori',
  code: 'TEST001',
  description: 'Test açıklaması',
  sortOrder: 1
});

const options = {
  hostname: 'pareto-erp.vercel.app',
  port: 443,
  path: '/api/definitions/categories',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

console.log('🔄 Testing category creation...');
console.log('URL: https://pareto-erp.vercel.app/api/definitions/categories');
console.log('Data:', JSON.parse(data));
console.log('');

const req = https.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  console.log('');

  let responseData = '';

  res.on('data', (chunk) => {
    responseData += chunk;
  });

  res.on('end', () => {
    console.log('Response:');
    try {
      const parsed = JSON.parse(responseData);
      console.log(JSON.stringify(parsed, null, 2));
      
      if (res.statusCode === 200 && parsed.success) {
        console.log('\n✅ Category created successfully!');
      } else {
        console.log('\n❌ Category creation failed!');
        console.log('Error:', parsed.error);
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
