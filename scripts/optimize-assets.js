const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const ASSETS_DIR = path.join(__dirname, '..', 'assets');
const MAX_BG_W = 1080;
const MAX_BG_H = 1920;
const JPEG_QUALITY = 85;

// Images de fond sans transparence → JPEG
const BACKGROUNDS = [
  'Taverne.png',
  'ExempleWorlds.png',
];

// Images avec transparence → PNG optimisé (pas de conversion)
// Tout le reste

async function hasAlpha(filePath) {
  const { channels, hasAlpha } = await sharp(filePath).metadata();
  return hasAlpha || channels === 4;
}

async function optimizeImage(file) {
  const filePath = path.join(ASSETS_DIR, file);
  if (!fs.existsSync(filePath)) return null;

  const meta = await sharp(filePath).metadata();
  const transparent = await hasAlpha(filePath);
  const isBackground = BACKGROUNDS.includes(file);
  const sizeBefore = fs.statSync(filePath).size;

  if (!transparent || isBackground) {
    // Convertir en JPEG
    const newName = file.replace(/\.png$/i, '.jpg');
    const newPath = path.join(ASSETS_DIR, newName);
    let pipeline = sharp(filePath).flatten({ background: { r: 10, g: 6, b: 0 } });

    if (isBackground) {
      pipeline = pipeline.resize(MAX_BG_W, MAX_BG_H, { fit: 'inside', withoutEnlargement: true });
    }

    await pipeline.jpeg({ quality: JPEG_QUALITY, mozjpeg: true }).toFile(newPath);
    const sizeAfter = fs.statSync(newPath).size;
    return { file, newName, transparent: false, sizeBefore, sizeAfter, converted: true };
  } else {
    // PNG avec transparence → optimiser en place (temp file)
    const tmpPath = filePath + '.tmp.png';
    let pipeline = sharp(filePath);
    if (meta.width > MAX_BG_W) {
      pipeline = pipeline.resize(MAX_BG_W, null, { withoutEnlargement: true });
    }
    await pipeline.png({ compressionLevel: 9, palette: false }).toFile(tmpPath);
    const sizeAfter = fs.statSync(tmpPath).size;
    if (sizeAfter < sizeBefore) {
      fs.renameSync(tmpPath, filePath);
    } else {
      fs.unlinkSync(tmpPath);
    }
    return { file, newName: file, transparent: true, sizeBefore, sizeAfter: Math.min(sizeBefore, sizeAfter), converted: false };
  }
}

async function main() {
  const files = fs.readdirSync(ASSETS_DIR).filter(f => /\.png$/i.test(f));
  console.log(`\n📦 Optimisation de ${files.length} images PNG...\n`);

  const results = [];
  for (const file of files) {
    try {
      const result = await optimizeImage(file);
      if (result) {
        const saved = result.sizeBefore - result.sizeAfter;
        const pct = ((saved / result.sizeBefore) * 100).toFixed(1);
        const action = result.converted ? '→ JPEG' : '→ PNG optimisé';
        console.log(`✓ ${file} ${action} | ${(result.sizeBefore/1024).toFixed(0)}KB → ${(result.sizeAfter/1024).toFixed(0)}KB (−${pct}%)`);
        results.push(result);
      }
    } catch (e) {
      console.log(`✗ ${file}: ${e.message}`);
    }
  }

  const converted = results.filter(r => r.converted);
  if (converted.length > 0) {
    console.log('\n⚠️  Fichiers convertis en JPEG (mettre à jour les require()) :');
    converted.forEach(r => console.log(`  ${r.file} → ${r.newName}`));
  }

  const total = results.reduce((a, r) => a + r.sizeBefore, 0);
  const after = results.reduce((a, r) => a + r.sizeAfter, 0);
  console.log(`\n✅ Total : ${(total/1024).toFixed(0)}KB → ${(after/1024).toFixed(0)}KB (−${(((total-after)/total)*100).toFixed(1)}%)\n`);
}

main();
