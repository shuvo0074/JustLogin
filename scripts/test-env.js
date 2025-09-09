// Test script to verify environment variables from .env.local
// Run with: node scripts/test-env.js

const fs = require('fs');
const path = require('path');

console.log('=== Environment Variables Test ===');

// Check if .env.local exists
const envLocalPath = path.join(__dirname, '..', '.env.local');
if (!fs.existsSync(envLocalPath)) {
  console.log('❌ .env.local file not found!');
  process.exit(1);
}

// Read .env.local file
const envContent = fs.readFileSync(envLocalPath, 'utf8');
console.log('📄 .env.local content:');
console.log(envContent);

// Parse environment variables
const envVars = {};
envContent.split('\n').forEach(line => {
  const trimmed = line.trim();
  if (trimmed && !trimmed.startsWith('#')) {
    const [key, ...valueParts] = trimmed.split('=');
    if (key && valueParts.length > 0) {
      envVars[key] = valueParts.join('=');
    }
  }
});

console.log('🔍 Parsed environment variables:');
Object.entries(envVars).forEach(([key, value]) => {
  console.log(`  ${key}: ${value}`);
});

// Test specific variables
console.log('\n🧪 Testing key variables:');

const requiredVars = ['API_BASE_URL', 'REACT_NATIVE_BACKEND_IP', 'API_KEY'];
let allPresent = true;

requiredVars.forEach(varName => {
  if (envVars[varName]) {
    console.log(`✅ ${varName}: ${envVars[varName]}`);
  } else {
    console.log(`❌ ${varName}: NOT FOUND`);
    allPresent = false;
  }
});

console.log('\n' + '='.repeat(50));

if (allPresent) {
  console.log('✅ All required environment variables are present!');
  console.log('📱 The app should be able to connect to:', envVars.API_BASE_URL);
} else {
  console.log('❌ Some required environment variables are missing!');
  console.log('💡 Run: make auto-set-ip');
}

console.log('='.repeat(50));
