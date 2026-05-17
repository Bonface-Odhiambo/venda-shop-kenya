const sharp = require('../node_modules/.pnpm/sharp@0.34.3/node_modules/sharp');
const fs = require('fs');
const path = require('path');

const sourceImage = path.join(__dirname, '../public/venda-logo.png');
const outputFavicon = path.join(__dirname, '../app/favicon.ico');
const outputAppleIcon = path.join(__dirname, '../app/apple-icon.png');

async function generateFavicon() {
  console.log('Generating favicon and app icons...');
  
  if (!fs.existsSync(sourceImage)) {
    console.error(`Source image not found: ${sourceImage}`);
    process.exit(1);
  }

  try {
    // Generate 32x32 favicon (ICO format is just a renamed PNG for modern browsers)
    await sharp(sourceImage)
      .resize(32, 32, {
        fit: 'contain',
        background: { r: 255, g: 255, b: 255, alpha: 0 }
      })
      .png()
      .toFile(outputFavicon);
    console.log('✓ Generated: favicon.ico (32x32)');

    // Generate 180x180 Apple touch icon
    await sharp(sourceImage)
      .resize(180, 180, {
        fit: 'contain',
        background: { r: 255, g: 255, b: 255, alpha: 1 }
      })
      .png()
      .toFile(outputAppleIcon);
    console.log('✓ Generated: apple-icon.png (180x180)');

    console.log('\nFavicon generation complete!');
  } catch (error) {
    console.error('Error generating favicon:', error.message);
    process.exit(1);
  }
}

generateFavicon();
