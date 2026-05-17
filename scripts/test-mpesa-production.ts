import { env } from "../env";

/**
 * Test M-Pesa Production Credentials
 * This script verifies that your production credentials are working
 */

async function testProductionCredentials() {
  console.log("🔍 Testing M-Pesa Production Credentials...\n");

  // Check environment
  console.log("📋 Environment Configuration:");
  console.log(`   Environment: ${env.MPESA_ENVIRONMENT}`);
  console.log(`   Shortcode: ${env.MPESA_SHORTCODE || "Not set"}`);
  console.log(`   Consumer Key: ${env.MPESA_CONSUMER_KEY ? "✓ Set" : "✗ Not set"}`);
  console.log(`   Consumer Secret: ${env.MPESA_CONSUMER_SECRET ? "✓ Set" : "✗ Not set"}`);
  console.log(`   Passkey: ${env.MPESA_PASSKEY ? "✓ Set" : "✗ Not set"}`);
  console.log(`   Mock Mode: ${env.MPESA_MOCK_MODE || "false"}\n`);

  // Determine base URL
  const baseUrl =
    env.MPESA_ENVIRONMENT === "production"
      ? "https://api.safaricom.co.ke"
      : "https://sandbox.safaricom.co.ke";

  console.log(`🌐 API Base URL: ${baseUrl}\n`);

  // Test OAuth token generation
  console.log("🔐 Testing OAuth Token Generation...");

  const auth = Buffer.from(
    `${env.MPESA_CONSUMER_KEY}:${env.MPESA_CONSUMER_SECRET}`
  ).toString("base64");

  try {
    const response = await fetch(
      `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
      {
        method: "GET",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
          Accept: "application/json",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.log(`❌ OAuth Failed (${response.status})`);
      console.log(`   Response: ${errorText}\n`);
      
      if (response.status === 401) {
        console.log("💡 Troubleshooting:");
        console.log("   - Verify your Consumer Key and Consumer Secret");
        console.log("   - Ensure credentials are for production (not sandbox)");
        console.log("   - Check for extra spaces in .env file");
        console.log("   - Verify credentials in Daraja portal\n");
      }
      
      process.exit(1);
    }

    const data = await response.json();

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
    console.log(`   ${error instanceof Error ? error.message : String(error)}\n`);
    
    console.log("💡 Troubleshooting:");
    console.log("   - Check your internet connection");
    console.log("   - Verify Safaricom API is accessible");
    console.log("   - Check firewall settings\n");
    
    process.exit(1);
  }

  // Verify callback URL setup
  console.log("🔗 Callback URL Configuration:");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  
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
      pass: env.MPESA_ENVIRONMENT === "production",
    },
    {
      name: "Consumer Key configured",
      pass: !!env.MPESA_CONSUMER_KEY,
    },
    {
      name: "Consumer Secret configured",
      pass: !!env.MPESA_CONSUMER_SECRET,
    },
    {
      name: "Shortcode configured",
      pass: !!env.MPESA_SHORTCODE,
    },
    {
      name: "Passkey configured",
      pass: !!env.MPESA_PASSKEY,
    },
    {
      name: "Mock mode disabled",
      pass: env.MPESA_MOCK_MODE !== "true",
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
