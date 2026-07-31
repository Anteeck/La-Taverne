const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const ASSETS_DIR = path.join(__dirname, '..', 'assets');

async function compressAll() {
  const files = fs.readdirSync(ASSETS_DIR).filter(f => f.endsWith('.png'));
  let totalBefore = 0;
  let totalAfter = 0;

  for (const file of files) {
    const filePath = path.join(ASSETS_DIR, file);
    const before = fs.statSync(filePath).size;
    totalBefore += before;

    const tmpPath = filePath + '.tmp';
    try {
      await sharp(filePath)
        .png({ compressionLevel: 9, effort: 10 })
        .toFile(tmpPath);

      const after = fs.statSync(tmpPath).size;

      if (after < before) {
        fs.renameSync(tmpPath, filePath);
        const saved = Math.round((before - after) / 1024);
        const pct = Math.round((1 - after / before) * 100);
        console.log(`✓ ${file}: ${Math.round(before/1024)} Ko → ${Math.round(after/1024)} Ko (-${saved} Ko, -${pct}%)`);
        totalAfter += after;
      } else {
        fs.unlinkSync(tmpPath);
        console.log(`= ${file}: déjà optimisé (${Math.round(before/1024)} Ko)`);
        totalAfter += before;
      }
    } catch (e) {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      console.log(`✗ ${file}: erreur - ${e.message}`);
      totalAfter += before;
    }
  }

  console.log('\n─────────────────────────────────');
  console.log(`Total avant : ${Math.round(totalBefore / 1024)} Ko`);
  console.log(`Total après : ${Math.round(totalAfter / 1024)} Ko`);
  console.log(`Économie    : ${Math.round((totalBefore - totalAfter) / 1024)} Ko (-${Math.round((1 - totalAfter / totalBefore) * 100)}%)`);
}

compressAll();
