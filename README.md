# json

A dynamic SolidOS pane that shows JSON and JSON-LD files as a tree, a table or the raw text, read-only.

Loads at runtime by link, with no build or release.

**Try it** in the pane runner or in the SolidOS data browser:

| Sample | Pane runner | SolidOS browser |
|---|---|---|
| Pane catalogue (JSON: tree, table, previews) | [open](https://jss.live/pane-runner/?pane=https%3A%2F%2Fsolid-panes.github.io%2Fjson%2Fjson-pane.js&uri=https%3A%2F%2Fsolid-panes.github.io%2Fjson%2Fsamples%2Fpanes.json) | [open](https://solidos.org/docs/browser/?pane=https%3A%2F%2Fsolid-panes.github.io%2Fjson%2Fjson-pane.js&uri=https%3A%2F%2Fsolid-panes.github.io%2Fjson%2Fsamples%2Fpanes.json) |
| Team (JSON-LD with @graph: follow `@id`, peek) | [open](https://jss.live/pane-runner/?pane=https%3A%2F%2Fsolid-panes.github.io%2Fjson%2Fjson-pane.js&uri=https%3A%2F%2Fsolid-panes.github.io%2Fjson%2Fsamples%2Fteam.jsonld) | [open](https://solidos.org/docs/browser/?pane=https%3A%2F%2Fsolid-panes.github.io%2Fjson%2Fjson-pane.js&uri=https%3A%2F%2Fsolid-panes.github.io%2Fjson%2Fsamples%2Fteam.jsonld) |
| Broken file (error card) | [open](https://jss.live/pane-runner/?pane=https%3A%2F%2Fsolid-panes.github.io%2Fjson%2Fjson-pane.js&uri=https%3A%2F%2Fsolid-panes.github.io%2Fjson%2Fsamples%2Fbroken.json) | [open](https://solidos.org/docs/browser/?pane=https%3A%2F%2Fsolid-panes.github.io%2Fjson%2Fjson-pane.js&uri=https%3A%2F%2Fsolid-panes.github.io%2Fjson%2Fsamples%2Fbroken.json) |
| Big numbers (kept exact) | [open](https://jss.live/pane-runner/?pane=https%3A%2F%2Fsolid-panes.github.io%2Fjson%2Fjson-pane.js&uri=https%3A%2F%2Fsolid-panes.github.io%2Fjson%2Fsamples%2Fbignum.json) | [open](https://solidos.org/docs/browser/?pane=https%3A%2F%2Fsolid-panes.github.io%2Fjson%2Fjson-pane.js&uri=https%3A%2F%2Fsolid-panes.github.io%2Fjson%2Fsamples%2Fbignum.json) |

The page asks before it runs a pane from a site it has not seen. Allow it, and the file opens.

## What it does

- Opens `.json` and `.jsonld` files, and files the store knows are `application/json` or `application/ld+json`. Leaves folders alone.
- Fetches the file once as text (with a short `Accept` header, so static hosts answer), parses it once, and shows its size, format and how long the parse took.
- **Tree**: collapsible and lazy (a node's children are built when it opens; arrays and objects over 100 entries open as ranges such as `[0 … 99]`), with type colours, counts on every node (`3 items`, `4 keys`), a one-line preview of closed nodes, indent guides, and long strings cut short with **more**.
- **Copy**: each row has Copy (the value) and Path (its JSONPath, like `$.panes[0].name`); the selected row's path sits under the toolbar with big Copy path / Copy value buttons. **Copy all** copies the whole file as served.
- **Table**: any array of objects opens as a sortable table, its columns the union of the keys, 200 rows a page. From a row in the tree (**Table**), or from the Table tab, which lists every such array near the top of the file. Nested values are buttons that jump to them in the tree.
- **Raw**: numbered, coloured lines, pretty-printed or as served, that wrap on narrow screens; long files show 2,000 lines at a time.
- **Previews** in the tree and the table: dates (shown readably, with the relative time on hover), colours (`#hex`, `rgb()`, `hsl()` get a swatch), links (open in a new tab), pictures (`png`, `jpg`, `gif`, `webp`, `svg`, `avif`, also relative paths: hover for a preview, click to open it inline), e-mail addresses, and numbers that look like Unix times (a hint only).
- **Search** keys and values: matches are highlighted and opened, with next and previous (<kbd>Enter</kbd>, <kbd>Shift</kbd>+<kbd>Enter</kbd>) and a count. **Filter** hides the branches without a match.
- **Path query**: type a JSONPath starting with `$` in the same box: `$.a.b[0]`, `$..name`, `$.list[*].id`, `$['@graph'][1:3]`. Each result shows its value, with Show in tree.
- **Schema**: the inferred types of every path (`$.panes[*].name: string 4×`), array lengths, depth, and counts of keys and values. Click a path to query it.
- **Keyboard**: the tree is an ARIA tree. <kbd>↑</kbd> <kbd>↓</kbd> move, <kbd>→</kbd> opens or goes in, <kbd>←</kbd> closes or goes out, <kbd>Enter</kbd> toggles (on a row that is a reference it follows it), <kbd>Alt</kbd>+<kbd>←</kbd> / <kbd>→</kbd> go back and forward along the jumps, <kbd>Ctrl</kbd>+<kbd>C</kbd> copies the value, <kbd>/</kbd> goes to the search and <kbd>Esc</kbd> clears it.
- **Errors**: a file that cannot be fetched or parsed gets a card with the reason; a parse error shows the line and column and the text around it.
- **Exact big numbers**: integers beyond 2^53 and long decimals (`12345678901234567890`, `0.1234567890123456789`) keep the text they were written with in the tree, the table, the pretty raw view, search, sort and Copy, with a small **big** badge. Uses the `JSON.parse` reviver's `context.source` where the browser has it (Chrome 114+, Firefox 135+), and a rewrite of just the long literals elsewhere. Files without a run of 16 digits skip all of this.
- **JSON-LD**: `@type` values are badges (also on the node that has them), and `@id` is a link you follow in place. The header counts what the file holds (`5 nodes · 16 links`).
  - **Inside the document**: a reference such as `{"@id": "#alex"}` jumps to the node with that `@id`: its branch opens, scrolls into view, flashes and takes the keyboard focus. The definition is marked **defined here** and says how many places point to it (**4 references**); click that, then **Next reference**, to step through them. Works from a table cell too. Ids are resolved against `@base` or the file's own URL, so `#alex`, a relative path and a full URL all match; aliases (`"id": "@id"`), terms typed `"@type": "@id"` and prefixes are read from the `@context` written in the file (remote contexts are not fetched).
  - **Back and forward**: every jump goes on a trail. The Back and Forward buttons appear in the toolbar after the first jump; <kbd>Alt</kbd>+<kbd>←</kbd> and <kbd>Alt</kbd>+<kbd>→</kbd> do the same.
  - **Another document**: a reference to a different file opens it in place: in SolidOS through the outliner, elsewhere through the host (see below), otherwise by its own link in the same tab. It is always a real link, so <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>-click or middle-click opens a new tab, and hover or keyboard focus shows the full URL. A file opened at `…#me` shows that node.
  - **Peek**: the small **peek** button beside such a reference fetches that file (on the click, never before, once) and shows the referenced node right under the reference, marked with where it came from, with **close**. A failure (CORS, 404, not JSON) is one line in the same place.
  - Ids that are not `http(s)` (`urn:`, `mailto:`, anything else) are never links to follow; they are plain text unless the file itself defines them.
- Big files stay quick: an 18 MB sample parses in about 45 ms (25 ms of JSON.parse plus a 15–20 ms scan for long numbers) and the first view is drawn in about 100–130 ms in Chromium; search, table, sort and schema each take well under half a second.
- Light theme, works at 400 px, big touch targets. Writes nothing.

## Load it

```js
panes.register((await import('https://solid-panes.github.io/json/json-pane.js')).default)
```

or `jss start ... --panes https://solid-panes.github.io/json/json-pane.js`.

## Other hosts

The pane runs outside SolidOS too (the browser extension does this). All optional; SolidOS passes none of them, so it behaves as before:

- `context.source = { text, contentType, url }` (or `context.jsonText`): text the host already has, so the pane does not fetch it again.
- `context.css`: a CSS string to use instead of the built-in one, or `false` for none. `pane.css` is the built-in CSS.
- `context.shadow: true`: draw inside an open shadow root, styled with a constructed stylesheet, so a page's strict Content-Security-Policy cannot block the styles.
- `context.imagePreviews: false`: no picture previews, so nothing is loaded even on hover (the extension sets this).
- `context.navigate(url)`: called to open another document in place when a link to it is clicked and the host has no SolidOS outliner (`context.getOutliner(dom).GotoSubject(...)` is used when there is one). With neither, the link's own `href` is followed in the same tab.
- `context.peek: false`: leaves out the **peek** button, the one control that fetches another document, for a host that promises no network requests (the extension sets this). On by default.
- The pane's own icon is drawn as inline SVG; `pane.icon` stays a `data:` URL for the data browser.

## A large file

`samples/large.json` is not in the repository. Make it with `node tools/make-large.mjs` (about 18 MB, 40,000 made-up records) and open it from a local server.

## Early days

- JSON-LD links are followed, but the data is still shown as JSON: remote contexts are not fetched, so only `@id` itself and what the file's own `@context` declares count as links. Expanding contexts, labels and the graph are next.
- Reading a file that needs you to be logged in uses the data browser's own session.

## Licence

[AGPL-3.0-or-later](LICENSE), copyright Melvin Carvalho.

The samples are made up for this repository (`samples/team.jsonld` points into itself and at `samples/people/alex.jsonld` and `samples/people/sam.jsonld`, which point back): `tools/make-png.mjs` draws `samples/images/swatch.png`, `tools/make-large.mjs` writes `samples/large.json`, and the SVG icons are drawn by hand. The share card (`og.png`) is rendered by `tools/og.mjs`; its font, Atkinson Hyperlegible, is under the SIL Open Font License.
