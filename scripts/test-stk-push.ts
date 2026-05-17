/**
 * Test STK Push with a real phone number
 * Use this AFTER fixing the API subscription issue
 */

import * as dotenv from 'dotenv';
import * as path from 'path';
import * as readline from 'readline';

dotenv.config({ path: path.join(process.cwd(), '.env.local') });
dotenv.config({ path: path.join(process.cwd(), '.env') });

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query: string): Promise<string> {
  return new Promise(resolve => rl.question(query, resolve));
}

async function testSTKPush() {
  console.log('🧪 M-Pesa STK Push Test\n');
  console.log('This will send a REAL STK Push to a phone number.');
  console.log('Make sure you have fixed the API subscription issue first!\n');
  
  const consumerKey = process.env.MPESA_CONSUMER_KEY;
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
  const environment = process.env.MPESA_ENVIRONMENT || 'sandbox';
  const shortcode = process.env.MPESA_SHORTCODE;
  const passkey = process.env.MPESA_PASSKEY;
  
  if (!consumerKey || !consumerSecret || !shortcode || !passkey) {
    console.error('❌ Missing M-Pesa credentials in environment variables');
    rl.close();
    process.exit(1);
  }
  
  console.log(`Environment: ${environment}`);
  console.log(`Shortcode: ${shortcode}\n`);
  
  // Get phone number from user
  const phoneInput = await question('Enter phone number (e.g., 0712345678 or 254712345678): ');
  
  // Format phone number
  let phone = phoneInput.replace(/[\s\-\+]/g, '');
  if (phone.startsWith('0')) {
    phone = '254' + phone.slice(1);
  } else if (!phone.startsWith('254')) {
    phone = '254' + phone;
  }
  
  // Get amount
  const amountInput = await question('Enter amount (KES, e.g., 10): ');
  const amount = parseInt(amountInput);
  
  if (isNaN(amount) || amount < 1) {
    console.error('❌ Invalid amount');
    rl.close();
    process.exit(1);
  }
  
  console.log(`\n📱 Sending STK Push to: ${phone}`);
  console.log(`💰 Amount: KES ${amount}\n`);
  
  const confirm = await question('Continue? (yes/no): ');
  if (confirm.toLowerCase() !== 'yes') {
    console.log('Cancelled.');
    rl.close();
    return;
  }
  
  rl.close();
  
  console.log('\n🔄 Processing...\n');
  
  const baseUrl = environment === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke';
  
  try {
    // Step 1: Get OAuth token
    console.log('Step 1: Getting OAuth token...');
    const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
    
    const tokenResponse = await fetch(
      `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
      }
    );
    
    if (!tokenResponse.ok) {
      const error = await tokenResponse.text();
      console.error('❌ OAuth failed:', error);
      process.exit(1);
    }
    
    const tokenData = await tokenResponse.json();
    console.log('✅ OAuth token received\n');
    
    // Step 2: Send STK Push
    console.log('Step 2: Sending STK Push...');
    
    const timestamp = new Date()
      .toISOString()
      .replace(/[^0-9]/g, '')
      .slice(0, 14);
    
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');
    
    const payload = {
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: amount,
      PartyA: phone,
      PartyB: shortcode,
      PhoneNumber: phone,
      CallBackURL: 'https://www.vendachain.com/api/mpesa/callback',
      AccountReference: 'TEST' + Date.now(),
      TransactionDesc: 'Test Payment',
    };
    
    const stkResponse = await fetch(
      `${baseUrl}/mpesa/stkpush/v1/processrequest`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${tokenData.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }
    );
    
    const stkData = await stkResponse.json();
    
    if (!stkResponse.ok || stkData.ResponseCode !== '0') {
      console.error('❌ STK Push failed:');
      console.error(JSON.stringify(stkData, null, 2));
      
      if (stkData.errorCode === '404.001.03') {
        console.error('\n🔴 Still getting "Invalid Access Token" error!');
        console.error('   The API subscription is still not active.');
        console.error('   Please check Daraja portal and wait longer, or contact support.');
      }
      
      process.exit(1);
    }
    
    console.log('✅ STK Push sent successfully!\n');
    console.log('Response:', JSON.stringify(stkData, null, 2));
    console.log('\n📱 Check your phone for the M-Pesa prompt!');
    console.log('   You should receive an STK Push notification.');
    console.log('   Enter your M-Pesa PIN to complete the payment.\n');
    
    console.log('CheckoutRequestID:', stkData.CheckoutRequestID);
    console.log('\n💡 Tip: You can query this transaction status using the CheckoutRequestID');
    
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

testSTKPush();
