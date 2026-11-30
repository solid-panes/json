// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Melvin Carvalho
//
// host/viewer.js — the kernel's entry: show a JSON, JSON-LD or JSON Lines page with the JSON pane.
// It is the last of the kernel's modules:
//   host/detect.js    what kind of page this is        host/panes.js     asking the pane, mounting it
//   host/shim.js      the subject and context it gets  host/controls.js  Viewer / Raw, "Open in SolidOS"
//   host/styles.js    CSS under a strict page policy
// Owns: H.start(options), the order of events, hiding the page until the viewer is ready, and the
// one pane this build knows (the JSON pane). Nothing happens until start() is called with
// enabled: true; then it acts only when the page is JSON shown as text.
// Options: enabled (must be true), maxMB (largest page taken over, default 50), solidosLink
// (show "Open in SolidOS", default false).
// Must not: read storage (the carrier passes the options), make a request, or hold detail that
// belongs to a module above. A host with several panes and tabs has an entry of its own.
(() => {
  const H = globalThis.SOLID_PANE_HOST
  H.version = '0.0.2'
  const JSON_PANE = {
    name: 'json-viewer',
    file: 'json-pane.js',
    title: 'JSON',
    opens: 'JSON, JSON-LD and JSON Lines: tree, table and raw text',
    kind: 'json',
    trustKind: true,
    licence: 'AGPL-3.0-or-later',
    source: 'https://github.com/solid-panes/json'
  }

  let started = false
  H.start = options => {
    if (started || !options || options.enabled !== true) return false
    started = true
    const opts = { enabled: true, maxMB: Number(options.maxMB) || 50, solidosLink: options.solidosLink === true, panes: {} }
    H.config = { panes: [JSON_PANE], kinds: ['json'], features: { tabs: false, rawSwitch: true, solidosLink: true } }
    H.settings = { paneOn: () => true }
    run(opts)
    return true
  }

  function run (opts) {
    const page = H.detect.page()
    if (!page) return

    const html = document.documentElement
    // hide a page that is certainly wanted at once, so the raw text does not flash; plain text waits until it is known to be wanted
    if (page.hide && html) html.style.visibility = 'hidden'
    const show = () => { if (html) html.style.visibility = '' }

    const ready = new Promise(resolve => {
      if (document.readyState !== 'loading') resolve()
      else document.addEventListener('DOMContentLoaded', () => resolve(), { once: true })
    })

    ;(async () => {
      await ready
      const pre = H.detect.onlyPre()
      if (!pre) return show()
      const text = pre.textContent
      if (text.length > Math.max(0.1, opts.maxMB) * 1048576) return show()
      const kind = H.detect.kindOf(page, text)
      if (!kind) return show()

      const wanted = H.panes.wanted(kind, text, opts)
      if (!wanted.length) return show()
      const { subject, context } = H.shim(text, kind, page.type)
      const [fit] = await H.panes.fitting(wanted, subject, context)
      if (!fit) return show()

      // Keep the browser's own page, for Raw
      const raw = document.createElement('div')
      raw.append(...document.body.childNodes)
      raw.hidden = true
      document.body.style.margin = '0'
      document.body.append(raw)

      fit.el = H.panes.mount(fit)
      fit.el.id = 'pane-' + fit.info.name
      document.body.insertBefore(fit.el, raw)
      const corner = H.controls.corner(mode => { fit.el.hidden = mode === 'raw'; raw.hidden = mode !== 'raw' }, { link: opts.solidosLink, rawSwitch: true, topic: opts.solidosLink && kind === 'json' ? H.detect.topic(text) : null })
      if (corner) document.body.append(corner)
      show()
    })().catch(e => { show(); console.warn('JSON viewer:', e) })
  }
})()
