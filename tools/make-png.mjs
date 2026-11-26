// Writes samples/images/swatch.png: a small 48 × 48 gradient tile, so the samples have a PNG to
// preview. No dependencies: the PNG is assembled by hand (zlib from Node).
//   node tools/make-png.mjs
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const W = 48
const H = 48
const raw = Buffer.alloc((W * 3 + 1) * H)
for (let y = 0; y < H; y++) {
  raw[y * (W * 3 + 1)] = 0 // no filter
  for (let x = 0; x < W; x++) {
    const o = y * (W * 3 + 1) + 1 + x * 3
    const t = (x + y) / (W + H - 2)
    raw[o] = Math.round(47 + (124 - 47) * t) // #2f6fde to #7c4dff
    raw[o + 1] = Math.round(111 + (77 - 111) * t)
    raw[o + 2] = Math.round(222 + (255 - 222) * t)
    if ((x - 24) ** 2 + (y - 24) ** 2 < 100) { raw[o] = 255; raw[o + 1] = 255; raw[o + 2] = 255 }
  }
}
const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data])
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(td))
  return Buffer.concat([len, td, c])
}
const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2 // 8-bit RGB
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
writeFileSync(fileURLToPath(new URL('../samples/images/swatch.png', import.meta.url)), png)
console.log('samples/images/swatch.png', png.length, 'bytes')
