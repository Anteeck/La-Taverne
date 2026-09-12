const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const ASSETS_DIR = path.join(__dirname, '..', 'assets');
const THRESHOLD = 8;
const TARGET_W = 471;
const TARGET_H = 530;

async function processAvatar(inputPath, outputPath) {
  // 1. Flood-fill black corners → transparent
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const visited = new Uint8Array(width * height);
  const queue = [];

  function enqueue(x, y) {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const pos = y * width + x;
    if (visited[pos]) return;
    const idx = pos * channels;
    if (data[idx] < THRESHOLD && data[idx + 1] < THRESHOLD && data[idx + 2] < THRESHOLD) {
      visited[pos] = 1;
      queue.push(pos);
    }
  }

  enqueue(0, 0);
  enqueue(width - 1, 0);
  enqueue(0, height - 1);
  enqueue(width - 1, height - 1);

  while (queue.length > 0) {
    const pos = queue.pop();
    const x = pos % width;
    const y = Math.floor(pos / width);
    data[pos * channels + 3] = 0;
    enqueue(x - 1, y);
    enqueue(x + 1, y);
    enqueue(x, y - 1);
    enqueue(x, y + 1);
  }

  // 2. Normalise à TARGET_W x TARGET_H (contain + padding transparent)
  const intermediate = await sharp(Buffer.from(data), { raw: { width, height, channels } })
    .png()
    .toBuffer();

  await sharp(intermediate)
    .resize(TARGET_W, TARGET_H, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile(outputPath);

  console.log(`✓ ${path.basename(outputPath)} (${width}x${height} → ${TARGET_W}x${TARGET_H})`);
}

async function main() {
  for (let i = 1; i <= 20; i++) {
    const jpg = path.join(ASSETS_DIR, `avatar${i}.jpg`);
    const png = path.join(ASSETS_DIR, `avatar${i}.png`);
    if (fs.existsSync(jpg)) {
      await processAvatar(jpg, png);
    } else {
      console.log(`⚠ avatar${i}.jpg introuvable`);
    }
  }
  console.log('Terminé !');
}

main().catch(console.error);
