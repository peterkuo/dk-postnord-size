// Custom isometric parcel box & postal tag icon for dk-postnord-size.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inDiamond(px, py, cx, cy, rx, ry) {
  return Math.abs(px - cx) / rx + Math.abs(py - cy) / ry <= 1;
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });

for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.032;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n;
      const v = (y + 0.5) / n;

      // Background: Nordic spruce green (#1e5b52)
      let color = 0x1e5b52;

      // Subtle warm card frame
      const margin = 0.09;
      const inBoxTop = inDiamond(x + 0.5, y + 0.5, n * 0.5, n * 0.34, n * 0.31, n * 0.16);
      const inLeftFace =
        u >= 0.19 &&
        u <= 0.5 &&
        v >= 0.34 + (u - 0.19) * (0.16 / 0.31) - 0.005 &&
        v <= 0.66 + (u - 0.19) * (0.16 / 0.31) + 0.005;
      const inRightFace =
        u >= 0.5 &&
        u <= 0.81 &&
        v >= 0.5 - (u - 0.5) * (0.16 / 0.31) - 0.005 &&
        v <= 0.82 - (u - 0.5) * (0.16 / 0.31) + 0.005;

      if (inBoxTop) color = 0xf5f3ec;
      else if (inLeftFace) color = 0xe3dfd2;
      else if (inRightFace) color = 0xc9c3b2;

      // Box wireframe edges & tape seam
      const edges = [
        [0.5, 0.18, 0.81, 0.34],
        [0.81, 0.34, 0.5, 0.5],
        [0.5, 0.5, 0.19, 0.34],
        [0.19, 0.34, 0.5, 0.18],
        [0.19, 0.34, 0.19, 0.66],
        [0.19, 0.66, 0.5, 0.82],
        [0.5, 0.82, 0.81, 0.66],
        [0.81, 0.66, 0.81, 0.34],
        [0.5, 0.5, 0.5, 0.82]
      ];
      for (const [x1, y1, x2, y2] of edges) {
        if (distToSegment(x + 0.5, y + 0.5, x1 * n, y1 * n, x2 * n, y2 * n) < stroke * 0.65) {
          color = 0x1e5b52;
          break;
        }
      }

      // Tape stripe across top face
      if (inBoxTop && distToSegment(x + 0.5, y + 0.5, 0.345 * n, 0.26 * n, 0.655 * n, 0.42 * n) < stroke * 0.9) {
        color = 0x2c786c;
      }

      // Keep outer padding clean
      if (u < margin || u > 1 - margin || v < margin || v > 1 - margin) {
        color = 0x1e5b52;
      }

      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
