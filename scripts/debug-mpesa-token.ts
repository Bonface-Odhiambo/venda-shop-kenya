/**
 * Debug script to test M-Pesa OAuth token generation
 * This will help identify if the issue is with token generation or API subscription
 */

// Load environment variables
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env.local') });
dotenv.config({ path: path.join(process.cwd(), '.env') });

async function testMpesaToken() {
  console.log('🔍 M-Pesa Production Token Debug\n');
  
  // Get credentials from environment
  const consumerKey = process.env.MPESA_CONSUMER_KEY;
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
  const environment = process.env.MPESA_ENVIRONMENT || 'sandbox';
  const shortcode = process.env.MPESA_SHORTCODE;
  const passkey = process.env.MPESA_PASSKEY;
  
  console.log('📋 Configuration:');
  console.log(`   Environment: ${environment}`);
  console.log(`   Consumer Key: ${consumerKey?.substring(0, 10)}...`);
  console.log(`   Consumer Secret: ${consumerSecret ? '***SET***' : '***NOT SET***'}`);
  console.log(`   Shortcode: ${shortcode}`);
  console.log(`   Passkey: ${passkey ? '***SET***' : '***NOT SET***'}`);
  console.log('');
  
  if (!consumerKey || !consumerSecret) {
    console.error('❌ Missing MPESA_CONSUMER_KEY or MPESA_CONSUMER_SECRET');
    process.exit(1);
  }
  
  const baseUrl = environment === 'production' 
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke';
  
  console.log(`🌐 API Base URL: ${baseUrl}\n`);
  
  // Step 1: Test OAuth token generation
  console.log('Step 1: Testing OAuth Token Generation...');
  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
  
  try {
    const tokenResponse = await fetch(
      `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      }
    );
    
    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error(`❌ OAuth Failed (${tokenResponse.status}):`, errorText);
      process.exit(1);
    }
    
    const tokenData = await tokenResponse.json();
    console.log(`✅ OAuth Token Generated Successfully`);
    console.log(`   Token: ${tokenData.access_token.substring(0, 20)}...`);
    console.log(`   Expires In: ${tokenData.expires_in} seconds\n`);
    
    // Step 2: Test STK Push with the token
    console.log('Step 2: Testing STK Push API Access...');
    
    const timestamp = new Date()
      .toISOString()
      .replace(/[^0-9]/g, '')
      .slice(0, 14);
    
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');
    
    const stkPayload = {
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: 1,
      PartyA: '254708374149', // Test number
      PartyB: shortcode,
      PhoneNumber: '254708374149',
      CallBackURL: 'https://www.vendachain.com/api/mpesa/callback',
      AccountReference: 'TEST123',
      TransactionDesc: 'Test Transaction',
    };
    
    console.log('   Payload:', {
      ...stkPayload,
      Password: '***HIDDEN***',
    });
    console.log('');
    
    const stkResponse = await fetch(
      `${baseUrl}/mpesa/stkpush/v1/processrequest`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${tokenData.access_token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(stkPayload),
      }
    );
    
    const stkData = await stkResponse.json();
    
    if (!stkResponse.ok) {
      console.error('❌ STK Push Failed:');
      console.error('   Status:', stkResponse.status);
      console.error('   Response:', JSON.stringify(stkData, null, 2));
      console.error('');
      
      if (stkData.errorCode === '404.001.03' || stkData.errorMessage?.includes('Invalid Access Token')) {
        console.error('🔴 DIAGNOSIS: Invalid Access Token Error');
        console.error('');
        console.error('This error means:');
        console.error('   ✅ Your OAuth token is valid');
        console.error('   ❌ Your production app does NOT have "Lipa Na M-Pesa Online" API subscribed');
        console.error('');
        console.error('SOLUTION:');
        console.error('   1. Go to https://developer.safaricom.co.ke');
        console.error('   2. Navigate to "My Apps" → Your Production App');
        console.error('   3. Check "APIs" or "Subscriptions" section');
        console.error('   4. Ensure "Lipa Na M-Pesa Online" is listed and ACTIVE');
        console.error('   5. If not subscribed, click "Subscribe" or "Add API"');
        console.error('   6. Wait 5-10 minutes for activation');
        console.error('   7. Re-run this test');
        console.error('');
        console.error('If already subscribed, contact: apisupport@safaricom.co.ke');
      }
      
      process.exit(1);
    }
    
    console.log('✅ STK Push API Access Confirmed!');
    console.log('   Response:', JSON.stringify(stkData, null, 2));
    console.log('');
    console.log('🎉 All tests passed! Your M-Pesa production setup is working correctly.');
    
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

testMpesaToken();
