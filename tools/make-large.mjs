// Writes samples/large.json (about 18 MB) to try the viewer on a big file. It is made up, the
// same every time (a seeded random generator), and kept out of git (.gitignore).
//   node tools/make-large.mjs [items]   (default 40000)
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const N = +(process.argv[2] || 40000)
let seed = 20261126
const rnd = () => { // mulberry32
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const pick = (a) => a[Math.floor(rnd() * a.length)]
const first = ['Alex', 'Sam', 'Mira', 'Jonas', 'Ana', 'Tomas', 'Lena', 'Omar', 'Ines', 'Kai', 'Rosa', 'Theo', 'Yara', 'Ivo', 'Nora']
const last = ['Rivera', 'Okafor', 'Novak', 'Berg', 'Silva', 'Horak', 'Meyer', 'Haddad', 'Costa', 'Lind', 'Moreau', 'Kim', 'Dvorak', 'Sato']
const cities = ['Prague', 'Lisbon', 'Oslo', 'Lagos', 'Kyoto', 'Quito', 'Tunis', 'Ghent', 'Brno', 'Porto']
const tags = ['solid', 'pod', 'rdf', 'json', 'panes', 'notes', 'chess', 'media', 'maps', 'books', 'music', 'health']
const colours = ['#2f6fde', '#7c4dff', '#1f9d55', '#d97706', '#dc2626', '#0891b2', '#db2777', 'rgb(80, 96, 120)']
const start = Date.UTC(2024, 0, 1)
const items = []
for (let i = 0; i < N; i++) {
  const f = pick(first); const l = pick(last)
  const created = new Date(start + Math.floor(rnd() * 3 * 365 * 86400000))
  items.push({
    id: i + 1,
    name: f + ' ' + l,
    email: (f + '.' + l + (i % 97)).toLowerCase() + '@example.org',
    active: rnd() > 0.3,
    score: Math.round(rnd() * 10000) / 100,
    created: created.toISOString(),
    lastSeen: Math.floor(created.getTime() / 1000) + Math.floor(rnd() * 864000),
    colour: pick(colours),
    avatar: 'images/' + pick(['notes.svg', 'chess.svg', 'media.svg', 'swatch.png']),
    homepage: 'https://example.org/people/' + (i + 1),
    tags: Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => pick(tags)),
    address: { city: pick(cities), postcode: String(10000 + Math.floor(rnd() * 89999)), country: pick(['CZ', 'PT', 'NO', 'NG', 'JP', 'EC', 'TN', 'BE']) },
    notes: rnd() > 0.85 ? 'Made-up record ' + (i + 1) + ' for testing a large file. '.repeat(1 + Math.floor(rnd() * 6)).trim() : null
  })
}
const doc = {
  generator: 'tools/make-large.mjs',
  generated: '2026-11-26T09:00:00Z',
  description: 'A made-up list of people to test the JSON viewer on a large file.',
  count: N,
  items
}
const out = fileURLToPath(new URL('../samples/large.json', import.meta.url))
const text = JSON.stringify(doc, null, 1)
writeFileSync(out, text)
console.log('samples/large.json', (text.length / 1024 / 1024).toFixed(1), 'MB,', N, 'items')
