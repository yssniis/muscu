// Small SVG charts returned as strings.
const W = 320, H = 160, L = 36, R = 10, T = 10, B = 22;

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const r1 = n => Math.round(n * 10) / 10;
const fr = n => String(r1(n)).replace('.', ',');
const day = x => new Date(x).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });

export function lineChart(points, { bands = [], unit = '' } = {}) {
  if (!points.length) return '';
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const span = Math.max(...ys) - Math.min(...ys) || Math.abs(ys[0]) * 0.1 || 1;
  const y0 = Math.min(...ys) - span * 0.15, y1 = Math.max(...ys) + span * 0.15;
  const sx = x => (x1 === x0 ? (L + W - R) / 2 : L + ((x - x0) / (x1 - x0)) * (W - L - R));
  const sy = y => T + (1 - (y - y0) / (y1 - y0)) * (H - T - B);
  const pts = points.map(p => `${r1(sx(p.x))},${r1(sy(p.y))}`);
  const bandLines = bands.filter(b => b > y0 && b < y1).map(b =>
    `<line class="band" x1="${L}" x2="${W - R}" y1="${r1(sy(b))}" y2="${r1(sy(b))}"/><text class="bl" x="${W - R}" y="${r1(sy(b)) - 2}" text-anchor="end">${fr(b)}</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart">`
    + `<text class="ax" x="${L - 4}" y="${T + 8}" text-anchor="end">${fr(y1)}</text>`
    + `<text class="ax" x="${L - 4}" y="${H - B}" text-anchor="end">${fr(y0)}</text>`
    + `<text class="ax" x="${L}" y="${H - 6}">${day(x0)}</text>`
    + (x1 !== x0 ? `<text class="ax" x="${W - R}" y="${H - 6}" text-anchor="end">${day(x1)}</text>` : '')
    + bandLines
    + (pts.length > 1 ? `<polyline class="ln" points="${pts.join(' ')}"/>` : '')
    + pts.map((p, i) => `<circle class="pt" cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="${i === pts.length - 1 ? 4 : 2.5}"/>`).join('')
    + `<text class="lv" x="${W - R}" y="${T + 8}" text-anchor="end">${fr(ys[ys.length - 1])}${esc(unit)}</text>`
    + '</svg>';
}

export function barChart(items) {
  const h = 140, max = Math.max(...items.map(i => i.value), 1);
  const bw = (W - 20) / items.length;
  return `<svg viewBox="0 0 ${W} ${h}" class="chart">` + items.map((it, i) => {
    const bh = (it.value / max) * (h - 40), x = 10 + i * bw;
    return `<rect class="bar" x="${r1(x + bw * 0.15)}" y="${r1(h - 20 - bh)}" width="${r1(bw * 0.7)}" height="${r1(bh)}" rx="3"/>`
      + (it.value ? `<text class="ax" x="${r1(x + bw / 2)}" y="${r1(h - 24 - bh)}" text-anchor="middle">${esc(it.text ?? it.value)}</text>` : '')
      + `<text class="ax" x="${r1(x + bw / 2)}" y="${h - 6}" text-anchor="middle">${esc(it.label)}</text>`;
  }).join('') + '</svg>';
}

// Progress ring: frac 0–1 of the circle, text in the middle.
export function ring(frac, text) {
  const C = 2 * Math.PI * 42, f = Math.min(1, Math.max(0, frac || 0));
  return `<svg class="ring" viewBox="0 0 100 100" role="img" aria-label="${esc(text)}"><circle class="ring-bg" cx="50" cy="50" r="42"/>`
    + `<circle class="ring-fg" cx="50" cy="50" r="42" stroke-dasharray="${(C * f).toFixed(1)} ${C.toFixed(1)}"${f ? ' stroke-linecap="round"' : ''} transform="rotate(-90 50 50)"/>`
    + `<text class="ring-t" x="50" y="50" text-anchor="middle" dominant-baseline="central">${esc(text)}</text></svg>`;
}
