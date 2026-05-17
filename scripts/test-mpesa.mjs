import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Load environment variables from .env file
 */
function loadEnv() {
  try {
    const envPath = join(__dirname, '..', '.env');
    const envFile = readFileSync(envPath, 'utf8');
    const env = {};
    
    envFile.split('\n').forEach(line => {
      line = line.trim();
      if (line && !line.startsWith('#')) {
        const [key, ...valueParts] = line.split('=');
        const value = valueParts.join('=').replace(/^["']|["']$/g, '');
        if (key && value) {
          env[key.trim()] = value.trim();
        }
      }
    });
    
    return env;
  } catch (error) {
    console.log('❌ Error loading .env file:', error.message);
    process.exit(1);
  }
}

/**
 * Test M-Pesa Production Credentials
 */
async function testProductionCredentials() {
  console.log("🔍 Testing M-Pesa Production Credentials...\n");

  // Load environment variables
  const env = loadEnv();

  const consumerKey = env.MPESA_CONSUMER_KEY;
  const consumerSecret = env.MPESA_CONSUMER_SECRET;
  const environment = env.MPESA_ENVIRONMENT || "sandbox";
  const shortcode = env.MPESA_SHORTCODE;
  const passkey = env.MPESA_PASSKEY;
  const mockMode = env.MPESA_MOCK_MODE;
  const appUrl = env.NEXT_PUBLIC_APP_URL;

  console.log("📋 Environment Configuration:");
  console.log(`   Environment: ${environment}`);
  console.log(`   Shortcode: ${shortcode || "Not set"}`);
  console.log(`   Consumer Key: ${consumerKey ? "✓ Set (" + consumerKey.substring(0, 10) + "...)" : "✗ Not set"}`);
  console.log(`   Consumer Secret: ${consumerSecret ? "✓ Set" : "✗ Not set"}`);
  console.log(`   Passkey: ${passkey ? "✓ Set" : "✗ Not set"}`);
  console.log(`   Mock Mode: ${mockMode || "false"}`);
  console.log(`   App URL: ${appUrl || "Not set"}\n`);

  if (!consumerKey || !consumerSecret) {
    console.log("❌ Missing required credentials!");
    console.log("   Please set MPESA_CONSUMER_KEY and MPESA_CONSUMER_SECRET in .env\n");
    process.exit(1);
  }

  // Determine base URL
  const baseUrl =
    environment === "production"
      ? "https://api.safaricom.co.ke"
      : "https://sandbox.safaricom.co.ke";

  console.log(`🌐 API Base URL: ${baseUrl}\n`);

  // Test OAuth token generation
  console.log("🔐 Testing OAuth Token Generation...");

  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");

  try {
    const response = await fetch(
      `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
      {
        method: "GET",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
          Accept: "application/json",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      }
    );

    const responseText = await response.text();

    if (!response.ok) {
      console.log(`❌ OAuth Failed (${response.status})`);
      console.log(`   Response: ${responseText}\n`);

      if (response.status === 401) {
        console.log("💡 Troubleshooting:");
        console.log("   - Verify your Consumer Key and Consumer Secret");
        console.log("   - Ensure credentials are for production (not sandbox)");
        console.log("   - Check for extra spaces in .env file");
        console.log("   - Verify credentials in Daraja portal\n");
      }

      process.exit(1);
    }

    const data = JSON.parse(responseText);

    if (data.access_token) {
      console.log("✅ OAuth Token Generated Successfully!");
      console.log(`   Token: ${data.access_token.substring(0, 20)}...`);
      console.log(`   Expires in: ${data.expires_in} seconds\n`);
    } else {
      console.log("❌ No access token in response");
      console.log(`   Response: ${JSON.stringify(data, null, 2)}\n`);
      process.exit(1);
    }
  } catch (error) {
    console.log("❌ Network Error:");
    console.log(`   ${error.message}\n`);

    console.log("💡 Troubleshooting:");
    console.log("   - Check your internet connection");
    console.log("   - Verify Safaricom API is accessible");
    console.log("   - Check firewall settings\n");

    process.exit(1);
  }

  // Verify callback URL setup
  console.log("🔗 Callback URL Configuration:");

  if (!appUrl) {
    console.log("⚠️  NEXT_PUBLIC_APP_URL not set");
    console.log("   Callbacks will use localhost (won't work in production)");
    console.log("   Set NEXT_PUBLIC_APP_URL=https://yourdomain.com in .env\n");
  } else if (appUrl.includes("localhost")) {
    console.log("⚠️  App URL is localhost");
    console.log(`   Current: ${appUrl}`);
    console.log("   Production requires HTTPS domain for callbacks");
    console.log("   Update NEXT_PUBLIC_APP_URL to your production domain\n");
  } else if (!appUrl.startsWith("https://")) {
    console.log("⚠️  App URL is not HTTPS");
    console.log(`   Current: ${appUrl}`);
    console.log("   Production requires HTTPS for callbacks");
    console.log("   Update to https://yourdomain.com\n");
  } else {
    console.log(`✅ Callback URL: ${appUrl}/api/mpesa/callback`);
    console.log("   Remember to register this URL in Daraja portal\n");
  }

  // Production checklist
  console.log("📝 Production Checklist:");
  const checks = [
    {
      name: "Environment set to production",
      pass: environment === "production",
    },
    {
      name: "Consumer Key configured",
      pass: !!consumerKey,
    },
    {
      name: "Consumer Secret configured",
      pass: !!consumerSecret,
    },
    {
      name: "Shortcode configured",
      pass: !!shortcode,
    },
    {
      name: "Passkey configured",
      pass: !!passkey,
    },
    {
      name: "Mock mode disabled",
      pass: mockMode !== "true",
    },
    {
      name: "HTTPS app URL configured",
      pass: !!appUrl && appUrl.startsWith("https://") && !appUrl.includes("localhost"),
    },
  ];

  checks.forEach((check) => {
    console.log(`   ${check.pass ? "✅" : "❌"} ${check.name}`);
  });

  const allPassed = checks.every((check) => check.pass);

  console.log("\n" + "=".repeat(50));

  if (allPassed) {
    console.log("🎉 All checks passed! Ready for production!");
    console.log("\nNext steps:");
    console.log("1. Deploy your app to production with HTTPS");
    console.log("2. Register callback URL in Daraja portal");
    console.log("3. Test with a small amount (e.g., KES 10)");
    console.log("4. Monitor first transactions closely");
  } else {
    console.log("⚠️  Some checks failed. Please fix before going live.");
    console.log("\nRefer to MPESA-PRODUCTION-SETUP.md for detailed guide.");
  }

  console.log("=".repeat(50) + "\n");
}

testProductionCredentials();
