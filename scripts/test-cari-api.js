// Test current accounts API
async function testCariAPI() {
  try {
    console.log('Testing /api/current-accounts endpoint...\n');
    
    const response = await fetch('http://localhost:3000/api/current-accounts');
    const data = await response.json();
    
    console.log('Response Status:', response.status);
    console.log('Success:', data.success);
    
    if (data.success && data.data) {
      console.log('\nTotal Accounts:', data.data.length);
      
      // Group by type
      const byType = {};
      data.data.forEach(account => {
        byType[account.type] = (byType[account.type] || 0) + 1;
      });
      
      console.log('\nBy Type:');
      Object.entries(byType).forEach(([type, count]) => {
        console.log(`  ${type}: ${count}`);
      });
      
      // Show first 5
      console.log('\nFirst 5 Accounts:');
      data.data.slice(0, 5).forEach(account => {
        console.log(`  ${account.code} - ${account.name} (${account.type})`);
      });
    } else {
      console.log('\nError:', data.error);
    }
  } catch (error) {
    console.error('Fetch Error:', error.message);
  }
}

testCariAPI();
