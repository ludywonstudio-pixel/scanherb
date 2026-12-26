import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[i] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function createSplashPng(width, height) {
  const bgR = 245, bgG = 245, bgB = 247; // #F5F5F7
  const grR = 31, grG = 111, grB = 74;   // #1F6F4A
  const softR = 234, softG = 244, softB = 238; // #EAF4EE

  const cx = width / 2;
  const cy = height / 2;
  const base = Math.min(width, height);
  const haloRadius = base * 0.24;
  const emblemHalf = base * 0.145;
  const cornerRadius = emblemHalf * 0.44;
  const leafScale = emblemHalf * 0.58;

  const stride = 1 + width * 3;
  const raw = Buffer.alloc(stride * height);

  for (let y = 0; y < height; y++) {
    const rowOff = y * stride;
    raw[rowOff] = 0;
    const dy = y - cy;
    for (let x = 0; x < width; x++) {
      const dx = x - cx;
      const dist = Math.hypot(dx, dy);

      let r = bgR, g = bgG, b = bgB;

      // Soft botanical halo circle
      if (dist < haloRadius) {
        const edge = Math.min(1, Math.max(0, haloRadius - dist));
        r = Math.round(bgR + (softR - bgR) * edge);
        g = Math.round(bgG + (softG - bgG) * edge);
        b = Math.round(bgB + (softB - bgB) * edge);
      }

      // Rounded-square emblem (#1F6F4A)
      const qx = Math.abs(dx) - (emblemHalf - cornerRadius);
      const qy = Math.abs(dy) - (emblemHalf - cornerRadius);
      const sdf = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - cornerRadius;

      if (sdf < 1.0) {
        const alpha = Math.min(1, Math.max(0, 1.0 - sdf));
        r = Math.round(r + (grR - r) * alpha);
        g = Math.round(g + (grG - g) * alpha);
        b = Math.round(b + (grB - b) * alpha);

        // Simple white botanical leaf silhouette rotated 45 deg
        const lx = (dx * 0.7071 + dy * 0.7071) / leafScale;
        const ly = (-dx * 0.7071 + dy * 0.7071) / leafScale;
        const leafDist = Math.hypot(lx * 1.45, ly) - (1 - Math.abs(ly) * 0.35) * 0.78;
        const stem = Math.abs(lx) < 0.065 && ly > -0.78 && ly < 0.85;

        if (leafDist < 0.02 && Math.abs(ly) < 0.92) {
          const isVein = Math.abs(lx) < 0.045 && ly > -0.58 && ly < 0.78;
          if (!isVein) {
            const la = Math.min(1, Math.max(0, (0.02 - leafDist) * 18));
            r = Math.round(r + (255 - r) * la);
            g = Math.round(g + (255 - g) * la);
            b = Math.round(b + (255 - b) * la);
          }
        } else if (stem) {
          r = 255;
          g = 255;
          b = 255;
        }
      }

      const px = rowOff + 1 + x * 3;
      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const idat = zlib.deflateSync(raw, { level: 6 });

  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const targets = [
  ['android/app/src/main/res/drawable/splash.png', 480, 320],
  ['android/app/src/main/res/drawable-port-mdpi/splash.png', 320, 480],
  ['android/app/src/main/res/drawable-port-hdpi/splash.png', 480, 800],
  ['android/app/src/main/res/drawable-port-xhdpi/splash.png', 720, 1280],
  ['android/app/src/main/res/drawable-port-xxhdpi/splash.png', 960, 1600],
  ['android/app/src/main/res/drawable-port-xxxhdpi/splash.png', 1280, 1920],
  ['android/app/src/main/res/drawable-land-mdpi/splash.png', 480, 320],
  ['android/app/src/main/res/drawable-land-hdpi/splash.png', 800, 480],
  ['android/app/src/main/res/drawable-land-xhdpi/splash.png', 1280, 720],
  ['android/app/src/main/res/drawable-land-xxhdpi/splash.png', 1600, 960],
  ['android/app/src/main/res/drawable-land-xxxhdpi/splash.png', 1920, 1280],
  ['ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732.png', 1024, 1024],
  ['ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732-1.png', 1024, 1024],
  ['ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732-2.png', 1024, 1024],
];

for (const [relPath, w, h] of targets) {
  const fullPath = path.resolve(relPath);
  if (!fs.existsSync(path.dirname(fullPath))) continue;
  const buf = createSplashPng(w, h);
  fs.writeFileSync(fullPath, buf);
  console.log(`Generated ${relPath} (${w}x${h}, ${(buf.length / 1024).toFixed(1)} KB)`);
}
