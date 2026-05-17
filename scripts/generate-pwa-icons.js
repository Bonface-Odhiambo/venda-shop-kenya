const sharp = require('../node_modules/.pnpm/sharp@0.34.3/node_modules/sharp');
const fs = require('fs');
const path = require('path');

const sourceImage = path.join(__dirname, '../public/venda-logo.png');
const outputDir = path.join(__dirname, '../public');

// Icon sizes to generate
const icons = [
  { size: 192, name: 'icon-192.png', maskable: false },
  { size: 512, name: 'icon-512.png', maskable: false },
  { size: 192, name: 'icon-192-maskable.png', maskable: true },
  { size: 512, name: 'icon-512-maskable.png', maskable: true },
];

async function generateIcons() {
  console.log('Starting PWA icon generation...');
  
  if (!fs.existsSync(sourceImage)) {
    console.error(`Source image not found: ${sourceImage}`);
    process.exit(1);
  }

  for (const icon of icons) {
    const outputPath = path.join(outputDir, icon.name);
    
    try {
      let pipeline = sharp(sourceImage).resize(icon.size, icon.size, {
        fit: 'contain',
        background: { r: 255, g: 255, b: 255, alpha: 1 }
      });

      // For maskable icons, add padding (safe zone)
      if (icon.maskable) {
        const padding = Math.floor(icon.size * 0.1); // 10% padding
        const innerSize = icon.size - (padding * 2);
        
        pipeline = sharp(sourceImage)
          .resize(innerSize, innerSize, {
            fit: 'contain',
            background: { r: 255, g: 255, b: 255, alpha: 0 }
          })
          .extend({
            top: padding,
            bottom: padding,
            left: padding,
            right: padding,
            background: { r: 255, g: 255, b: 255, alpha: 1 }
          });
      }

      await pipeline.png().toFile(outputPath);
      console.log(`✓ Generated: ${icon.name} (${icon.size}x${icon.size})`);
    } catch (error) {
      console.error(`✗ Failed to generate ${icon.name}:`, error.message);
    }
  }

  console.log('\nPWA icon generation complete!');
}

generateIcons().catch(console.error);
