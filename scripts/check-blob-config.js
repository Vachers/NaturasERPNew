// Check Vercel Blob configuration
console.log('🔍 Checking Vercel Blob Configuration...\n');

const token = process.env.BLOB_READ_WRITE_TOKEN;

if (!token) {
  console.log('❌ BLOB_READ_WRITE_TOKEN is NOT configured');
  console.log('\n📋 To fix this:');
  console.log('1. Go to https://vercel.com/dashboard');
  console.log('2. Select your project (pareto-erp)');
  console.log('3. Go to Storage tab');
  console.log('4. Create a new Blob store (if not exists)');
  console.log('5. Name it: paretoerp-files-public');
  console.log('6. Access Control: PUBLIC');
  console.log('7. Connect to your project');
  console.log('8. Vercel will auto-add BLOB_READ_WRITE_TOKEN');
  console.log('9. Redeploy your app\n');
} else {
  console.log('✅ BLOB_READ_WRITE_TOKEN is configured');
  console.log(`Token: ${token.substring(0, 20)}...${token.substring(token.length - 10)}\n`);
}

console.log('📝 Current environment:', process.env.NODE_ENV || 'development');
console.log('🌐 Vercel URL:', process.env.VERCEL_URL || 'Not set');
