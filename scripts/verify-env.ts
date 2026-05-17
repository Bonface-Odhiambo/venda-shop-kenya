/**
 * Verify environment variables are loaded correctly
 */

import { env } from '../env';

console.log('🔍 Environment Variables Check\n');

console.log('M-Pesa Configuration:');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

const config = {
  'MPESA_ENVIRONMENT': env.MPESA_ENVIRONMENT,
  'MPESA_CONSUMER_KEY': env.MPESA_CONSUMER_KEY?.substring(0, 15) + '...',
  'MPESA_CONSUMER_SECRET': env.MPESA_CONSUMER_SECRET ? '***SET*** (length: ' + env.MPESA_CONSUMER_SECRET.length + ')' : '***NOT SET***',
  'MPESA_SHORTCODE': env.MPESA_SHORTCODE || 'NOT SET',
  'MPESA_PASSKEY': env.MPESA_PASSKEY ? '***SET*** (length: ' + env.MPESA_PASSKEY.length + ')' : '***NOT SET***',
  'MPESA_MOCK_MODE': env.MPESA_MOCK_MODE || 'NOT SET',
  'NEXT_PUBLIC_APP_URL': process.env.NEXT_PUBLIC_APP_URL || 'NOT SET',
};

for (const [key, value] of Object.entries(config)) {
  console.log(`${key.padEnd(25)}: ${value}`);
}

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

// Validation
console.log('\n✅ Validation:');
const issues: string[] = [];

if (env.MPESA_ENVIRONMENT !== 'production') {
  issues.push('⚠️  MPESA_ENVIRONMENT should be "production"');
}

if (!env.MPESA_CONSUMER_KEY || env.MPESA_CONSUMER_KEY.length < 10) {
  issues.push('❌ MPESA_CONSUMER_KEY is missing or invalid');
}

if (!env.MPESA_CONSUMER_SECRET || env.MPESA_CONSUMER_SECRET.length < 10) {
  issues.push('❌ MPESA_CONSUMER_SECRET is missing or invalid');
}

if (!env.MPESA_SHORTCODE) {
  issues.push('⚠️  MPESA_SHORTCODE is not set (will use default)');
}

if (!env.MPESA_PASSKEY) {
  issues.push('⚠️  MPESA_PASSKEY is not set (will use default)');
}

if (issues.length === 0) {
  console.log('✅ All required environment variables are set correctly!');
} else {
  console.log('Issues found:');
  issues.forEach(issue => console.log(`   ${issue}`));
}

console.log('\n🔗 API Endpoint:');
const baseUrl = env.MPESA_ENVIRONMENT === 'production'
  ? 'https://api.safaricom.co.ke'
  : 'https://sandbox.safaricom.co.ke';
console.log(`   ${baseUrl}`);
