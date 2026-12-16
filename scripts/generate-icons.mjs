import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const source = 'public/branding/itala-logo.png';
const directory = 'public/icons';

// Match the background color of the original logo.
const pixel = await sharp(source)
  .extract({ left: 0, top: 0, width: 1, height: 1 })
  .removeAlpha()
  .raw()
  .toBuffer();

const background = {
  r: pixel[0],
  g: pixel[1],
  b: pixel[2]
};

await mkdir(directory, { recursive: true });

const icons = [
  { name: 'icon-192x192.png', size: 192 },
  { name: 'icon-512x512.png', size: 512 },
  { name: 'maskable-512x512.png', size: 512, maskable: true },
  { name: 'apple-touch-icon.png', size: 180 },
  { name: 'favicon.png', size: 32 }
];

for (const icon of icons) {

  const inner = icon.maskable
    ? Math.floor(icon.size * 0.64)
    : icon.size;

  const resizedLogo = await sharp(source)
    .resize(inner, inner, {
      fit: 'contain',
      background
    })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: icon.size,
      height: icon.size,
      channels: 3,
      background
    }
  })
    .composite([
      {
        input: resizedLogo,
        gravity: 'centre'
      }
    ])
    .png()
    .toFile(`${directory}/${icon.name}`);

  console.log(`Generated: ${icon.name}`);
}

console.log('iTala branded icons generated!');