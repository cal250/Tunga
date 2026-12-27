/* Runs inside the page. Redraws an element as a clean SVG that Figma can open: real text, real shapes, named layers. */
window.materialize = () => {
  const jobs = []
  document.querySelectorAll('.cut, .cut *').forEach((el) => {
    if (el instanceof SVGElement) return
    for (const which of ['::before', '::after']) {
      const s = getComputedStyle(el, which)
      if (s.content === 'none' || s.content === 'normal' || s.display === 'none') continue
      const css = []
      for (let i = 0; i < s.length; i++) css.push(`${s[i]}:${s.getPropertyValue(s[i])}`)
      jobs.push([el, which, css.join(';'), s.content])
    }
  })
  document.head.insertAdjacentHTML('beforeend', '<style>.no-pseudo::before,.no-pseudo::after{content:none!important;display:none!important}</style>')
  for (const [el, which, css, content] of jobs) {
    const x = document.createElement('span')
    x.style.cssText = css
    const m = content.match(/^"(.*)"$/)
    if (m && m[1]) x.textContent = m[1]
    if (which === '::before') el.prepend(x); else el.append(x)
    el.classList.add('no-pseudo')
  }
}
window.toSvg = async (root) => {
  const O = root.getBoundingClientRect(), W = Math.round(O.width), H = Math.round(O.height)
  const defs = []; let uid = 0
  const f = (n) => String(Math.round(n * 100) / 100)
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const canvas = document.createElement('canvas').getContext('2d')
  const color = (c) => { // [hex, opacity]
    let v, a = 1
    const p = c.match(/[-\d.e]+/g)?.map(Number) ?? [0, 0, 0, 0]
    if (c.startsWith('color(srgb')) { v = p.slice(0, 3).map((x) => x * 255); a = p[3] ?? 1 } else { v = p.slice(0, 3); a = p[3] ?? 1 }
    return ['#' + v.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join(''), a]
  }
  const paint = (k, c, grey) => { let [h, a] = color(c); if (grey) { const g = Math.round(parseInt(h.slice(1, 3), 16) * 0.21 + parseInt(h.slice(3, 5), 16) * 0.72 + parseInt(h.slice(5, 7), 16) * 0.07).toString(16).padStart(2, '0'); h = '#' + g + g + g } return `${k}="${h}"${a < 1 ? ` ${k}-opacity="${f(a)}"` : ''}` }
  const split = (s) => { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur.trim()); cur = '' } else cur += ch } out.push(cur.trim()); return out }
  const gradient = (src, r) => {
    const parts = split(src.slice(src.indexOf('(') + 1, -1)); let ang = 180
    if (/deg$/.test(parts[0])) ang = parseFloat(parts.shift())
    else if (/^to /.test(parts[0])) { const t = parts.shift(); ang = { 'to top': 0, 'to right': 90, 'to bottom': 180, 'to left': 270 }[t] ?? (Math.atan2(/right/.test(t) ? r.h : -r.h, /top/.test(t) ? r.w : -r.w) * 180) / Math.PI }
    const t = (ang * Math.PI) / 180, len = Math.abs(r.w * Math.sin(t)) + Math.abs(r.h * Math.cos(t)), cx = r.x + r.w / 2, cy = r.y + r.h / 2
    const dx = (Math.sin(t) * len) / 2, dy = (-Math.cos(t) * len) / 2
    const stops = parts.map((p) => { const m = p.match(/^(.*?\)|#\w+|\w+)\s*(.*)$/), c = m[1] === 'transparent' ? 'rgba(0,0,0,0)' : m[1]; return [c, /%/.test(m[2]) ? parseFloat(m[2]) / 100 : /px/.test(m[2]) ? parseFloat(m[2]) / len : null] })
    if (stops[0][1] === null) stops[0][1] = 0; if (stops.at(-1)[1] === null) stops.at(-1)[1] = 1
    stops.forEach((s, i) => { if (s[1] === null) s[1] = stops[i - 1][1] + (stops.at(-1)[1] - stops[i - 1][1]) / (stops.length - i) })
    // A fully clear stop takes its neighbour's colour, so it doesn't turn grey
    const id = `fill-${++uid}`
    defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(cx - dx)}" y1="${f(cy - dy)}" x2="${f(cx + dx)}" y2="${f(cy + dy)}">${stops.map(([c, o], i) => { let [h, a] = color(c); if (!a) h = color((stops[i - 1] ?? stops[i + 1])[0])[0]; return `<stop offset="${f(Math.max(0, Math.min(1, o)))}" stop-color="${h}"${a < 1 ? ` stop-opacity="${f(a)}"` : ''}/>` }).join('')}</linearGradient>`)
    return `fill="url(#${id})"`
  }
  const radii = (s, r) => ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map((k) => { const v = s[`border${k}Radius`].split(' ')[0]; return Math.min(/%/.test(v) ? (parseFloat(v) / 100) * r.w : parseFloat(v) || 0, r.w / 2, r.h / 2) })
  const shape = (r, q, attrs) => {
    if (r.w <= 0 || r.h <= 0) return ''
    if (q.every((x) => Math.abs(x - q[0]) < 0.1)) return `<rect x="${f(r.x)}" y="${f(r.y)}" width="${f(r.w)}" height="${f(r.h)}"${q[0] > 0.1 ? ` rx="${f(q[0])}"` : ''} ${attrs}/>`
    const [a, b, c, d] = q, { x, y, w, h } = r
    return `<path d="M${f(x + a)} ${f(y)}H${f(x + w - b)}${b ? `A${f(b)} ${f(b)} 0 0 1 ${f(x + w)} ${f(y + b)}` : ''}V${f(y + h - c)}${c ? `A${f(c)} ${f(c)} 0 0 1 ${f(x + w - c)} ${f(y + h)}` : ''}H${f(x + d)}${d ? `A${f(d)} ${f(d)} 0 0 1 ${f(x)} ${f(y + h - d)}` : ''}V${f(y + a)}${a ? `A${f(a)} ${f(a)} 0 0 1 ${f(x + a)} ${f(y)}` : ''}Z" ${attrs}/>`
  }
  const box = (el) => { const b = el.getBoundingClientRect(); return { x: b.left - O.left, y: b.top - O.top, w: b.width, h: b.height } }
  const clip = (r, q, inner) => { const id = `clip-${++uid}`; defs.push(`<clipPath id="${id}">${shape(r, q, '')}</clipPath>`); return `<g clip-path="url(#${id})">${inner}</g>` }
  const NAMES = [['.status', 'Status bar'], ['.tabbar', 'Bottom bar'], ['.topbar,.learn-top,.lesson-top,.run-top,.home-bar', 'Top bar'], ['.balance', 'Balance'], ['.sheet', 'Sheet'], ['.body,.lesson-body,.learn-body', 'Content'], ['.foot,.lesson-foot', 'Actions'], ['.cheer-card', 'Congratulations card'], ['.unit', 'Unit'], ['.spot', 'Path place'], ['.choice', 'Choice card'], ['.option-card,.card,.loan-box,.goal-box', 'Card'], ['.tap', 'Answer'], ['.proverb', 'Proverb'], ['.quests', 'Quests'], ['.podium', 'Podium'], ['.ranks', 'Ranking list'], ['.home-scene', 'Hills'], ['.moment-art', 'Badge'], ['.select-list', 'Region list'], ['.select', 'Dropdown'], ['.header', 'Header'], ['.hero', 'Hero'], ['.journey,.still-stage', 'Journey'], ['.coin-path', 'Coin path'], ['.band', 'Pattern band'], ['.own', 'What you can own'], ['.pledge', 'Pledge'], ['.levels', 'Three levels'], ['.contract', 'Pledge contract'], ['.closing', 'Closing'], ['.footer', 'Footer'], ['.asset-grid', 'Assets'], ['.badge-list', 'Badges'], ['.welcome-art', 'Picture'], ['.run-panel', 'Question']]
  const nameOf = (el) => {
    if (el === root) return ''
    const t = el.textContent.trim().replace(/\s+/g, ' ').slice(0, 32)
    if (el.matches('button,a.button')) return `${el.matches('.button') ? 'Button' : el.matches('.choice') ? 'Choice card' : el.matches('.tap,.option') ? 'Answer' : el.matches('.node') ? 'Path place' : 'Button'}: ${el.getAttribute('aria-label') ?? t}`
    for (const [q, n] of NAMES) if (el.matches(q)) return n
    if (el instanceof SVGSVGElement) return el.matches('.gaju') ? 'Gaju' : el.matches('.brand') ? 'Tunga logo' : el.matches('.bank') ? 'Bank of Kigali logo' : el.matches('.coin') ? 'Coin' : el.matches('.avatar') ? 'Avatar' : el.matches('.pattern-hill') ? 'Pattern hill' : el.getAttribute('aria-label') ?? 'Icon'
    if (el.matches('img')) return `Photo: ${el.alt || 'picture'}`
    if (el.matches('.piece')) return `Variant ${[...el.parentElement.children].indexOf(el) + 1}`
    if (el.matches('section,nav,header,footer,ul,ol,li,figure,table')) return el.getAttribute('aria-label') ?? (t || el.tagName.toLowerCase())
    return ''
  }
  const wrap = (el, inner, extra = '') => { const n = nameOf(el); return !inner ? '' : n || extra ? `<g${n ? ` id="${esc(n)}"` : ''}${extra}>${inner}</g>` : inner }

  const icon = (svg, grey) => {
    let out = ''
    svg.querySelectorAll('path,circle,ellipse,rect,line,polygon,polyline').forEach((n) => {
      if (n.closest('defs,clipPath,mask')) return
      const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden') return
      const m = n.getScreenCTM(); let op = 1; for (let p = n; p && p !== svg; p = p.parentElement) op *= Number(getComputedStyle(p).opacity)
      if (op < 0.01 || !m.a && !m.b) return
      const geo = { path: ['d'], circle: ['cx', 'cy', 'r'], ellipse: ['cx', 'cy', 'rx', 'ry'], rect: ['x', 'y', 'width', 'height', 'rx'], line: ['x1', 'y1', 'x2', 'y2'], polygon: ['points'], polyline: ['points'] }[n.tagName].map((k) => (n.getAttribute(k) ? `${k}="${n.getAttribute(k)}"` : '')).join(' ')
      const fill = s.fill === 'none' ? 'fill="none"' : paint('fill', s.fill, grey) + (s.fillOpacity !== '1' ? ` fill-opacity="${s.fillOpacity}"` : ''), none = s.fill === 'none' || color(s.fill)[1] === 0
      const stroked = s.stroke !== 'none' && parseFloat(s.strokeWidth) > 0
      if (none && !stroked) return
      const stroke = stroked ? ` ${paint('stroke', s.stroke, grey)} stroke-width="${f(parseFloat(s.strokeWidth))}"${s.strokeLinecap !== 'butt' ? ` stroke-linecap="${s.strokeLinecap}"` : ''}${s.strokeLinejoin !== 'miter' ? ` stroke-linejoin="${s.strokeLinejoin}"` : ''}${s.strokeDasharray !== 'none' && !n.getAttribute('pathLength') ? ` stroke-dasharray="${s.strokeDasharray.replace(/px/g, '')}"` : ''}` : ''
      const M = [m.a, m.b, m.c, m.d].map((v) => Math.round(v * 10000) / 10000).concat([f(m.e - O.left), f(m.f - O.top)])
      out += `<${n.tagName} ${geo} transform="matrix(${M.join(' ')})" ${none ? 'fill="none"' : fill}${stroke}${s.fillRule === 'evenodd' ? ' fill-rule="evenodd"' : ''}${op < 1 ? ` opacity="${f(op)}"` : ''}/>`
    })
    return out
  }
  const texts = (node, s) => {
    const raw = node.textContent; if (!raw.trim()) return ''
    const range = document.createRange(), lines = []
    for (let i = 0; i < raw.length; i++) {
      range.setStart(node, i); range.setEnd(node, i + 1)
      const r = [...range.getClientRects()].at(-1); if (!r) continue
      const last = lines.at(-1)
      if (!raw[i].trim() && (!last || Math.abs(r.top - last.top) > 3)) continue // a space never starts a line
      if (!last || Math.abs(r.top - last.top) > 3 || r.left < last.right - 40) lines.push({ t: raw[i], left: r.left, right: r.right, top: r.top, h: r.height })
      else { last.t += raw[i]; last.right = Math.max(last.right, r.right) }
    }
    canvas.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`
    const m = canvas.measureText('x'), fam = s.fontFamily.split(',')[0].replace(/["']/g, '')
    const host = node.parentElement.closest('.phone .moment h1, .phone .welcome-text h1')
    return lines.map((l) => {
      let t = l.t.replace(/\s+/g, ' '); const lead = t.length - t.trimStart().length; t = t.trim(); if (!t) return ''
      if (s.textTransform === 'uppercase') t = t.toUpperCase()
      const x = l.left - O.left + (lead ? canvas.measureText(' ').width : 0), y = l.top - O.top + (l.h - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent
      const ls = parseFloat(s.letterSpacing) || 0
      const under = /underline/.test(s.textDecorationLine) || node.parentElement.closest('button,a') && /underline/.test(getComputedStyle(node.parentElement.closest('button,a')).textDecorationLine)
      return `<text id="${esc(t.slice(0, 40))}" x="${f(x)}" y="${f(y)}" font-family="${fam}" font-size="${f(parseFloat(s.fontSize))}" font-weight="${s.fontWeight}"${s.fontStyle === 'italic' ? ' font-style="italic"' : ''}${ls ? ` letter-spacing="${f(ls)}"` : ''}${under ? ' text-decoration="underline"' : ''} ${host ? gradient('linear-gradient(95deg, rgb(255,255,255) 35%, rgb(255,216,143) 75%)', box(host)) : paint('fill', s.color)}>${esc(t)}</text>`
    }).join('')
  }
  const visit = async (el, grey) => {
    const s = getComputedStyle(el)
    if (s.display === 'none') return ''
    if (s.display === 'contents') { let o = ''; for (const c of el.children) o += await visit(c, grey); return o }
    const op = Number(s.opacity); if (op < 0.01) return ''
    grey ||= /grayscale\(1\)/.test(s.filter)
    if (el instanceof SVGSVGElement) {
      let i = icon(el, grey); if (i && s.overflow !== 'visible') i = clip(box(el), radii(s, box(el)), i)
      return wrap(el, i, op < 1 ? ` opacity="${f(op)}"` : '')
    }
    if (s.transform !== 'none') { // Turned or scaled parts are measured straight, then turned as a group
      const m = new DOMMatrix(s.transform)
      if (Math.abs(m.b) > 0.001 || Math.abs(m.a - 1) > 0.001 || Math.abs(m.d - 1) > 0.001) {
        const old = el.style.transform; el.style.setProperty('transform', 'none', 'important')
        const b = box(el), [tx, ty] = s.transformOrigin.split(' ').map(parseFloat), cx = b.x + tx, cy = b.y + ty, inner = await visit(el, grey)
        el.style.removeProperty('transform'); if (old) el.style.transform = old
        return inner && `<g transform="translate(${f(cx)} ${f(cy)}) matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map((v) => Math.round(v * 10000) / 10000).join(' ')}) translate(${f(-cx)} ${f(-cy)})">${inner}</g>`
      }
    }
    const r = box(el), q = radii(s, r), seen = s.visibility !== 'hidden' && r.w > 0 && r.h > 0
    let back = '', inside = ''
    if (seen) {
      if (s.boxShadow !== 'none') for (const sh of split(s.boxShadow).reverse()) {
        if (/inset/.test(sh)) continue
        const c = sh.match(/^(\w+\([^)]*\))/)[1], [dx, dy, blur, spread] = sh.slice(c.length).match(/-?[\d.]+px/g).map(parseFloat); if (!color(c)[1]) continue
        const at = { x: r.x + dx - spread, y: r.y + dy - spread, w: r.w + spread * 2, h: r.h + spread * 2 }, qq = q.map((v) => (v ? Math.max(0, v + spread) : 0)); let fx = ''
        if (blur) { const id = `soft-${++uid}`; defs.push(`<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${f(blur / 2)}"/></filter>`); fx = ` filter="url(#${id})"` }
        back += shape(at, qq, paint('fill', c) + fx)
      }
      const bw = ['Top', 'Right', 'Bottom', 'Left'].map((k) => (s[`border${k}Style`] === 'none' ? 0 : parseFloat(s[`border${k}Width`]))), bc = ['Top', 'Right', 'Bottom', 'Left'].map((k) => s[`border${k}Color`])
      if (color(s.backgroundColor)[1]) back += shape(r, q, paint('fill', s.backgroundColor))
      if (s.backgroundImage !== 'none') for (const g of split(s.backgroundImage).reverse()) {
        if (g.startsWith('linear')) back += shape(r, q, gradient(g, r))
        else if (g.startsWith('radial')) for (let x = r.x + 7; x < r.x + r.w; x += 14) back += `<circle cx="${f(x)}" cy="${f(r.y + r.h / 2)}" r="3" fill="#f2b145"/>`
      }
      if (bw.every((v) => v === bw[0]) && bc.every((v) => v === bc[0])) { if (bw[0] && color(bc[0])[1]) back += shape({ x: r.x + bw[0] / 2, y: r.y + bw[0] / 2, w: r.w - bw[0], h: r.h - bw[0] }, q.map((v) => Math.max(0, v - bw[0] / 2)), `fill="none" ${paint('stroke', bc[0])} stroke-width="${f(bw[0])}"`) }
      else if (bw[0] && bw[1] && bw[3] && bc[0] === bc[1] && color(bc[0])[1]) { // same outline with a thicker lower edge
        const lip = bw[2] - bw[0]; back = shape(r, q, paint('fill', bc[2])) + shape({ x: r.x + bw[3], y: r.y + bw[0], w: r.w - bw[3] - bw[1], h: r.h - bw[0] - bw[2] }, q.map((v) => Math.max(0, v - bw[0])), paint('fill', color(s.backgroundColor)[1] ? s.backgroundColor : 'rgb(255,255,255)')); void lip
      } else [[r.x, r.y, r.w, bw[0]], [r.x + r.w - bw[1], r.y, bw[1], r.h], [r.x, r.y + r.h - bw[2], r.w, bw[2]], [r.x, r.y, bw[3], r.h]].forEach(([x, y, w, h], i) => { if (bw[i] && color(bc[i])[1]) back += shape({ x, y, w, h }, [0, 0, 0, 0], paint('fill', bc[i])) })
      if (s.outlineStyle === 'solid' && parseFloat(s.outlineWidth)) { const w = parseFloat(s.outlineWidth), o = parseFloat(s.outlineOffset) + w / 2; back += shape({ x: r.x - o, y: r.y - o, w: r.w + o * 2, h: r.h + o * 2 }, q.map((v) => (v ? Math.max(0, v + o) : 0)), `fill="none" ${paint('stroke', s.outlineColor)} stroke-width="${f(w)}"`) }
    }
    if (el.tagName === 'IMG') {
      await el.decode().catch(() => {}); if (!r.w) return ''
      const k = Math.max(r.w / el.naturalWidth, r.h / el.naturalHeight), sw = r.w / k, sh = r.h / k, z = Math.min(2, 1 / k, 1700 / r.w), c = document.createElement('canvas'); c.width = Math.round(r.w * z); c.height = Math.round(r.h * z)
      c.getContext('2d').drawImage(el, (el.naturalWidth - sw) / 2, (el.naturalHeight - sh) / 2, sw, sh, 0, 0, c.width, c.height)
      const im = `<image id="${esc(nameOf(el))}" x="${f(r.x)}" y="${f(r.y)}" width="${f(r.w)}" height="${f(r.h)}" preserveAspectRatio="none" href="${c.toDataURL('image/jpeg', 0.82)}"/>`
      return q.some((v) => v > 0.1) ? clip(r, q, im) : im
    }
    if (el.tagName === 'INPUT') { const hint = !el.value, t = el.value || el.placeholder, st = hint ? getComputedStyle(el, '::placeholder') : s; canvas.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const m = canvas.measureText('x'); return `<g id="Text field">${back}<text id="${esc(t)}" x="${f(r.x + parseFloat(s.paddingLeft) + parseFloat(s.borderLeftWidth))}" y="${f(r.y + r.h / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2)}" font-family="${s.fontFamily.split(',')[0].replace(/["']/g, '')}" font-size="${f(parseFloat(s.fontSize))}" font-weight="${s.fontWeight}" ${paint('fill', st.color)}>${esc(t)}</text></g>` }
    const rank = (n) => { if (n.nodeType !== 1) return 1; const c = getComputedStyle(n), z = parseInt(c.zIndex); const flex = /flex|grid/.test(s.display); return c.position === 'static' && !(flex && z) && c.transform === 'none' && Number(c.opacity) === 1 ? 1 : isNaN(z) ? 2 : z < 0 ? 0 : 2 + z }
    const kids = [...el.childNodes].map((n, i) => ({ n, i, z: rank(n) })).sort((a, b) => a.z - b.z || a.i - b.i)
    for (const { n } of kids) inside += n.nodeType === 3 ? (s.visibility === 'hidden' ? '' : texts(n, s)) : n.nodeType === 1 ? await visit(n, grey) : ''
    if (inside && seen && /hidden|auto|scroll|clip/.test(s.overflowX + s.overflowY) && el !== root) { // Only clip when something really sticks out
      const out = [...el.querySelectorAll('*')].some((n) => { const b = n.getBoundingClientRect(); return b.width && (b.left < r.x + O.left - 1 || b.right > r.x + O.left + r.w + 1 || b.top < r.y + O.top - 1 || b.bottom > r.y + O.top + r.h + 1) })
      if (out || q.some((v) => v > 0.1)) inside = clip(r, q, inside)
    }
    return wrap(el, back + inside, op < 1 ? ` opacity="${f(op)}"` : '')
  }
  const body = await visit(root)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">${defs.length ? `<defs>${defs.join('')}</defs>` : ''}${body}</svg>`
}
