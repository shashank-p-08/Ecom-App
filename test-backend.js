// Quick test script to check if backend is reachable
const http = require('http');

const testUrls = [
  'http://localhost:5000/api/docs',
  'http://127.0.0.1:5000/api/docs',
  'http://192.168.1.10:5000/api/docs',
];

function testUrl(url) {
  return new Promise((resolve) => {
    console.log(`\n🔍 Testing: ${url}`);

    const req = http.get(url, (res) => {
      console.log(`✅ SUCCESS! Status: ${res.statusCode}`);
      console.log(`   Headers:`, res.headers);
      resolve(true);
    });

    req.on('error', (err) => {
      console.log(`❌ FAILED: ${err.message}`);
      resolve(false);
    });

    req.setTimeout(5000, () => {
      console.log(`⏱️  TIMEOUT: No response after 5 seconds`);
      req.destroy();
      resolve(false);
    });
  });
}

async function runTests() {
  console.log('='.repeat(60));
  console.log('🧪 BACKEND CONNECTION TEST');
  console.log('='.repeat(60));

  for (const url of testUrls) {
    await testUrl(url);
  }

  console.log('\n' + '='.repeat(60));
  console.log('💡 TIPS:');
  console.log('='.repeat(60));
  console.log('1. Make sure NestJS backend is running:');
  console.log('   cd backend-nestjs && npm run start:dev');
  console.log('');
  console.log('2. Check if port 5000 is in use:');
  console.log('   netstat -ano | findstr :5000');
  console.log('');
  console.log('3. Check Windows Firewall allows Node.js');
  console.log('');
  console.log('4. Verify your computer IP:');
  console.log('   ipconfig');
  console.log('='.repeat(60));
}

runTests();
