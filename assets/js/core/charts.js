/* Hand-written SVG charts (no libraries). Each function returns an HTML/SVG string. */
(function (I) {
  const esc = I.esc;
  const PAL = ["#0ea5e9", "#14b8a6", "#f59e0b", "#ef4444", "#8b5cf6", "#22c55e", "#ec4899", "#64748b"];
  const C = I.charts = { PAL };
  // Axis max chosen so that all four tick steps are whole numbers (1, 2, 5 x 10^k).
  const nice = (m) => { if (m <= 0) return 4; const step = m / 4, p = Math.max(1, Math.pow(10, Math.floor(Math.log10(step)))), n = step / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p * 4; };
  const legend = (items) => `<div class="legend">${items.map((s) => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join("")}</div>`;

  /* Grouped / stacked vertical bars. series: [{name, data:[...], color}] */
  C.bar = (labels, series, { height = 260, stacked = false, width = 640 } = {}) => {
    series = series.map((s, i) => ({ color: PAL[i % PAL.length], ...s }));
    const W = width, H = height, m = { l: 40, r: 10, t: 12, b: 34 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
    const max = nice(stacked ? Math.max(...labels.map((_, i) => series.reduce((s, x) => s + (x.data[i] || 0), 0))) : Math.max(...series.flatMap((s) => s.data), 1));
    const gw = iw / labels.length, bw = stacked ? gw * .56 : Math.min(30, (gw * .72) / series.length);
    let g = ""; for (let i = 0; i <= 4; i++) { const y = m.t + ih - (ih * i) / 4; g += `<line class="grid-line" x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}"/><text x="${m.l - 8}" y="${y + 4}" text-anchor="end">${Math.round((max * i) / 4)}</text>`; }
    let bars = "";
    labels.forEach((lb, i) => {
      const cx = m.l + gw * i + gw / 2; let acc = 0;
      series.forEach((s, j) => {
        const v = s.data[i] || 0, h = (v / max) * ih;
        const x = stacked ? cx - bw / 2 : cx - (bw * series.length) / 2 + j * bw, y = stacked ? m.t + ih - ((acc + v) / max) * ih : m.t + ih - h;
        bars += `<rect class="bar" x="${x}" y="${y}" width="${bw - (stacked ? 0 : 2)}" height="${Math.max(h, 0)}" rx="4" fill="${s.color}" style="animation-delay:${i * 40 + j * 80}ms"><title>${esc(s.name)} · ${esc(lb)}: ${v}</title></rect>`; acc += v;
      });
      bars += `<text x="${cx}" y="${H - 12}" text-anchor="middle">${esc(lb)}</text>`;
    });
    return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img">${g}${bars}</svg>${series.length > 1 ? legend(series) : ""}</div>`;
  };

  /* Line / area chart */
  C.line = (labels, series, { height = 260, area = true } = {}) => {
    series = series.map((s, i) => ({ color: PAL[i % PAL.length], ...s }));
    const W = 640, H = height, m = { l: 40, r: 14, t: 14, b: 34 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
    const max = nice(Math.max(...series.flatMap((s) => s.data), 1)), step = iw / Math.max(labels.length - 1, 1);
    let g = ""; for (let i = 0; i <= 4; i++) { const y = m.t + ih - (ih * i) / 4; g += `<line class="grid-line" x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}"/><text x="${m.l - 8}" y="${y + 4}" text-anchor="end">${Math.round((max * i) / 4)}</text>`; }
    let out = labels.map((l, i) => `<text x="${m.l + step * i}" y="${H - 12}" text-anchor="middle">${esc(l)}</text>`).join("");
    series.forEach((s, si) => {
      const pts = s.data.map((v, i) => [m.l + step * i, m.t + ih - (v / max) * ih]);
      const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
      if (area) out += `<defs><linearGradient id="lg${si}${labels.length}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".28"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient></defs><path class="area" d="${d} L${pts[pts.length - 1][0]} ${m.t + ih} L${pts[0][0]} ${m.t + ih}Z" fill="url(#lg${si}${labels.length})"/>`;
      out += `<path class="line" pathLength="1000" d="${d}" fill="none" stroke="${s.color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      out += pts.map((p, i) => `<circle class="dot" cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--surface)" stroke="${s.color}" stroke-width="2.4"><title>${esc(s.name)} · ${esc(labels[i])}: ${s.data[i]}</title></circle>`).join("");
    });
    return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img">${g}${out}</svg>${series.length > 1 ? legend(series) : ""}</div>`;
  };

  /* Donut. items: [{label, value, color?}] */
  C.donut = (items, { center = "", sub = "" } = {}) => {
    items = items.map((s, i) => ({ color: PAL[i % PAL.length], ...s }));
    const tot = items.reduce((s, x) => s + x.value, 0) || 1, R = 70, r = 46, cx = 90, cy = 90; let a0 = -Math.PI / 2, paths = "";
    items.forEach((it, i) => {
      if (!it.value) return; const ang = (it.value / tot) * Math.PI * 2 - (items.length > 1 ? 0.012 : 0), a1 = a0 + Math.min(ang, Math.PI * 2 - .0001), lg = ang > Math.PI ? 1 : 0;
      const p = (rad, a) => [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
      const [x1, y1] = p(R, a0), [x2, y2] = p(R, a1), [x3, y3] = p(r, a1), [x4, y4] = p(r, a0);
      paths += `<path class="slice" style="animation-delay:${i * 90}ms" d="M${x1} ${y1} A${R} ${R} 0 ${lg} 1 ${x2} ${y2} L${x3} ${y3} A${r} ${r} 0 ${lg} 0 ${x4} ${y4}Z" fill="${it.color}"><title>${esc(it.label)}: ${it.value} (${Math.round((it.value / tot) * 100)}%)</title></path>`;
      a0 += (it.value / tot) * Math.PI * 2;
    });
    return `<div class="donut-wrap"><div class="chart"><svg viewBox="0 0 180 180" role="img">${paths}<text class="donut-center" x="90" y="92" text-anchor="middle">${esc(center || tot)}</text><text x="90" y="110" text-anchor="middle">${esc(sub)}</text></svg></div>${legend(items.map((i) => ({ name: `${i.label} (${i.value})`, color: i.color })))}</div>`;
  };

  /* Horizontal meters (HTML). items: [{label, value, color?}] */
  C.meters = (items, { max, suffix = "" } = {}) => {
    const m = max || Math.max(...items.map((i) => i.value), 1);
    return items.map((i, n) => `<div class="meter-row"><span class="truncate" title="${esc(i.label)}">${esc(i.label)}</span><div class="progress"><i data-w="${Math.round((i.value / m) * 100)}" style="${i.color ? `background:${i.color}` : ""};transition-delay:${n * 70}ms"></i></div><strong>${i.value}${suffix}</strong></div>`).join("");
  };

  /* Sparkline */
  C.spark = (vals, color = "var(--accent)") => {
    const W = 120, H = 34, max = Math.max(...vals, 1), min = Math.min(...vals, 0), st = W / Math.max(vals.length - 1, 1);
    const d = vals.map((v, i) => (i ? "L" : "M") + (i * st).toFixed(1) + " " + (H - 3 - ((v - min) / (max - min || 1)) * (H - 6)).toFixed(1)).join(" ");
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path class="line" pathLength="1000" d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" style="stroke-dasharray:1000;stroke-dashoffset:1000;animation:draw 1.2s forwards"/></svg>`;
  };

  C.ring = (percent, label = "") => `<div class="confidence" style="--p:${percent}"><span>${percent}%</span></div>${label ? `<small class="muted" style="display:block;margin-top:6px">${esc(label)}</small>` : ""}`;
})(window.IDDP);
