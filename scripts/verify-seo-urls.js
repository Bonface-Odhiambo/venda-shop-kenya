const https = require('https');
const http = require('http');

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.vendachain.com';

const urlsToTest = [
  '/',
  '/products',
  '/about',
  '/contact',
  '/become-seller',
  '/become-delivery-person',
  '/request-deal',
  '/privacy-policy',
  '/terms-of-service',
  '/sitemap.xml',
  '/robots.txt',
];

function checkUrl(url) {
  return new Promise((resolve) => {
    const fullUrl = `${BASE_URL}${url}`;
    const protocol = fullUrl.startsWith('https') ? https : http;
    
    const req = protocol.get(fullUrl, (res) => {
      let redirectUrl = null;
      if (res.statusCode === 301 || res.statusCode === 302) {
        redirectUrl = res.headers.location;
      }
      
      resolve({
        url,
        fullUrl,
        status: res.statusCode,
        redirect: redirectUrl,
        ok: res.statusCode >= 200 && res.statusCode < 400,
      });
    });
    
    req.on('error', (err) => {
      resolve({
        url,
        fullUrl,
        status: 'ERROR',
        error: err.message,
        ok: false,
      });
    });
    
    req.setTimeout(10000, () => {
      req.destroy();
      resolve({
        url,
        fullUrl,
        status: 'TIMEOUT',
        ok: false,
      });
    });
  });
}

async function verifyAllUrls() {
  console.log('🔍 Verifying SEO URLs for:', BASE_URL);
  console.log('=' .repeat(80));
  console.log('');
  
  const results = [];
  
  for (const url of urlsToTest) {
    const result = await checkUrl(url);
    results.push(result);
    
    const statusIcon = result.ok ? '✅' : '❌';
    const statusText = result.status;
    const redirectText = result.redirect ? ` → ${result.redirect}` : '';
    
    console.log(`${statusIcon} ${url.padEnd(30)} [${statusText}]${redirectText}`);
    
    if (result.error) {
      console.log(`   Error: ${result.error}`);
    }
  }
  
  console.log('');
  console.log('=' .repeat(80));
  console.log('');
  
  const passed = results.filter(r => r.ok).length;
  const failed = results.filter(r => !r.ok).length;
  
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log('');
  
  if (failed > 0) {
    console.log('⚠️  Issues found:');
    results.filter(r => !r.ok).forEach(r => {
      console.log(`   - ${r.url}: ${r.status}`);
    });
    console.log('');
  }
  
  console.log('📋 Next Steps:');
  console.log('1. Fix any 404 or error URLs');
  console.log('2. Verify sitemap.xml contains correct URLs');
  console.log('3. Check robots.txt is accessible');
  console.log('4. Test product URLs: /product/{id}');
  console.log('5. Submit to Google Search Console');
  console.log('');
  
  return results;
}

if (require.main === module) {
  verifyAllUrls()
    .then(() => {
      console.log('✅ Verification complete!');
      process.exit(0);
    })
    .catch((err) => {
      console.error('❌ Verification failed:', err);
      process.exit(1);
    });
}

module.exports = { verifyAllUrls, checkUrl };
