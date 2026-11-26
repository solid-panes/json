// Writes samples/large.json (about 18 MB) to try the viewer on a big file. It is made up, the
// same every time (a seeded random generator), and kept out of git (.gitignore).
//   node tools/make-large.mjs [items]   (default 40000)
// With --jsonl it writes samples/large.jsonl instead: log-style records, one a line (JSON Lines),
// with a blank line and a broken line now and then, also made up and also kept out of git.
//   node tools/make-large.mjs --jsonl [lines]   (default 50000, about 11 MB)
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const args = process.argv.slice(2)
const JSONL = args.includes('--jsonl')
const N = +(args.find(a => /^\d+$/.test(a)) || (JSONL ? 50000 : 40000))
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
if (JSONL) {
  const methods = ['GET', 'GET', 'GET', 'GET', 'PUT', 'PATCH', 'DELETE', 'HEAD']
  const folders = ['profile', 'notes', 'inbox', 'photos', 'public', 'settings', 'chess', 'health']
  const files = ['card.jsonld', 'index.ttl', 'todo.md', 'harbour.jpg', 'plan.md', 'data.json', 'game.pgn', '']
  let t = Date.UTC(2026, 10, 26, 9, 0, 0)
  const lines = []
  let bad = 0
  for (let i = 0; i < N; i++) {
    t += Math.floor(rnd() * 900)
    const who = pick(first).toLowerCase()
    const status = rnd() > 0.93 ? pick([403, 404, 500]) : pick([200, 200, 200, 201, 204, 304])
    const rec = {
      ts: new Date(t).toISOString(),
      level: status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info',
      service: pick(['pod', 'pod', 'pod', 'auth', 'notify']),
      event: 'request',
      method: pick(methods),
      path: '/' + who + '/' + pick(folders) + '/' + pick(files),
      status,
      ms: Math.round(rnd() * rnd() * 400),
      bytes: status === 204 || status === 304 ? 0 : Math.floor(rnd() * 200000),
      webid: rnd() > 0.1 ? 'https://' + who + '.example/profile/card.jsonld#me' : null,
      req: i + 1
    }
    if (status >= 500) rec.error = { name: 'ServerError', message: 'Made-up failure ' + (i + 1), stack: ['at handle (ldp.js:' + Math.floor(rnd() * 900) + ')', 'at next (router.js:' + Math.floor(rnd() * 200) + ')'] }
    if (rnd() > 0.8) rec.tags = Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => pick(tags))
    let line = JSON.stringify(rec)
    if (i % 9973 === 5000) { line = line.slice(0, Math.floor(line.length * 0.6)); bad++ } // a line cut short, as when a writer is killed
    lines.push(line)
    if (i % 12500 === 12499) lines.push('') // a blank line
  }
  const text = lines.join('\n') + '\n'
  writeFileSync(fileURLToPath(new URL('../samples/large.jsonl', import.meta.url)), text)
  console.log('samples/large.jsonl', (text.length / 1024 / 1024).toFixed(1), 'MB,', N, 'lines,', bad, 'broken on purpose')
  process.exit(0)
}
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
