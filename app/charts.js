/* Maple & Main — hand-drawn inline SVG charts (no libraries, no network). */
(function (global) {
  'use strict';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* Donut: segments [{label, value, color}]. Returns an SVG string. */
  function donut(segments, size, thickness) {
    size = size || 220;
    thickness = thickness || 34;
    var total = 0;
    segments.forEach(function (s) { total += s.value; });
    var cx = size / 2, cy = size / 2, r = (size - thickness) / 2;
    var circ = 2 * Math.PI * r;
    var offset = 0;
    var parts = [];
    segments.forEach(function (s) {
      if (s.value <= 0 || total <= 0) return;
      var frac = s.value / total;
      var len = frac * circ;
      parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r.toFixed(1) + '" fill="none" stroke="' + s.color +
        '" stroke-width="' + thickness + '" stroke-dasharray="' + len.toFixed(1) + ' ' + (circ - len).toFixed(1) +
        '" stroke-dashoffset="' + (-offset).toFixed(1) + '"><title>' + esc(s.label) + ': $' +
        s.value.toFixed(2) + '</title></circle>');
      offset += len;
    });
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size +
      '" role="img" aria-label="Spending by category donut chart" style="transform:rotate(-90deg)">' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r.toFixed(1) + '" fill="none" stroke="#eef5ea" stroke-width="' + thickness + '"/>' +
      parts.join('') + '</svg>';
  }

  /* Vertical bar chart: series [{label, value}], with a max for scaling. */
  function bars(series, width, height, color) {
    width = width || 560; height = height || 240;
    var max = 0;
    series.forEach(function (s) { if (s.value > max) max = s.value; });
    if (max <= 0) max = 1;
    var padL = 8, padB = 26, padT = 12, gap = 10;
    var n = series.length;
    var bw = (width - padL * 2 - gap * (n - 1)) / n;
    var chartH = height - padT - padB;
    var out = ['<svg viewBox="0 0 ' + width + ' ' + height + '" width="100%" role="img" aria-label="Monthly spending bar chart">'];
    // gridlines at 25/50/75/100%
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      var y = padT + chartH * (1 - f);
      out.push('<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (width - padL) + '" y2="' + y.toFixed(1) +
        '" stroke="#e2dccb" stroke-width="1"/><text x="' + (width - padL) + '" y="' + (y - 4).toFixed(1) +
        '" font-size="11" fill="#6b7263" text-anchor="end">$' + Math.round(max * f).toLocaleString('en-US') + '</text>');
    });
    series.forEach(function (s, i) {
      var h = (s.value / max) * chartH;
      var x = padL + i * (bw + gap);
      var y = padT + chartH - h;
      out.push('<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) +
        '" rx="6" fill="' + (s.color || color || '#2f7a4e') + '"><title>' + esc(s.label) + ': $' + s.value.toFixed(2) + '</title></rect>');
      out.push('<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" font-size="11" fill="#22301f" text-anchor="middle">$' +
        Math.round(s.value).toLocaleString('en-US') + '</text>');
      out.push('<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (height - 8) + '" font-size="11" fill="#6b7263" text-anchor="middle">' + esc(s.label) + '</text>');
    });
    out.push('</svg>');
    return out.join('');
  }

  /* Progress ring: a single percentage ring with a centre label. */
  function ring(pct, size, thickness, color) {
    size = size || 150; thickness = thickness || 16;
    var r = (size - thickness) / 2;
    var circ = 2 * Math.PI * r;
    var clamped = Math.max(0, Math.min(1, pct));
    var cx = size / 2, cy = size / 2;
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size +
      '" role="img" aria-label="Budget used: ' + Math.round(pct * 100) + ' percent" style="transform:rotate(-90deg)">' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r.toFixed(1) + '" fill="none" stroke="#dcead9" stroke-width="' + thickness + '"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r.toFixed(1) + '" fill="none" stroke="' + (color || '#2f7a4e') +
      '" stroke-width="' + thickness + '" stroke-linecap="round" stroke-dasharray="' + (clamped * circ).toFixed(1) + ' ' + circ.toFixed(1) + '"/>' +
      '<text x="' + cx + '" y="' + (cy - 2) + '" font-size="26" font-weight="700" fill="#123524" text-anchor="middle" transform="rotate(90 ' + cx + ' ' + cy + ')">' +
      Math.round(pct * 100) + '%</text>' +
      '<text x="' + cx + '" y="' + (cy + 18) + '" font-size="11" fill="#6b7263" text-anchor="middle" transform="rotate(90 ' + cx + ' ' + cy + ')">of budget used</text>' +
      '</svg>';
  }

  /* Grouped income-vs-spending bars: two bars per month. */
  function groupedBars(series, width, height) {
    width = width || 560; height = height || 240;
    var max = 0;
    series.forEach(function (s) { if (s.income > max) max = s.income; if (s.spending > max) max = s.spending; });
    if (max <= 0) max = 1;
    var padL = 8, padB = 26, padT = 12, gap = 14;
    var n = series.length;
    var groupW = (width - padL * 2 - gap * (n - 1)) / n;
    var bw = Math.min(26, (groupW - 6) / 2);
    var chartH = height - padT - padB;
    var out = ['<svg viewBox="0 0 ' + width + ' ' + height + '" width="100%" role="img" aria-label="Income versus spending bar chart">'];
    [0.5, 1].forEach(function (f) {
      var y = padT + chartH * (1 - f);
      out.push('<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (width - padL) + '" y2="' + y.toFixed(1) + '" stroke="#e2dccb" stroke-width="1"/>');
    });
    series.forEach(function (s, i) {
      var gx = padL + i * (groupW + gap);
      var cx = gx + groupW / 2;
      var ih = (s.income / max) * chartH, sh = (s.spending / max) * chartH;
      out.push('<rect x="' + (cx - bw - 3).toFixed(1) + '" y="' + (padT + chartH - ih).toFixed(1) + '" width="' + bw + '" height="' + ih.toFixed(1) + '" rx="5" fill="#2f7a4e"><title>' + esc(s.label) + ' income: $' + s.income.toFixed(2) + '</title></rect>');
      out.push('<rect x="' + (cx + 3).toFixed(1) + '" y="' + (padT + chartH - sh).toFixed(1) + '" width="' + bw + '" height="' + sh.toFixed(1) + '" rx="5" fill="#d97706"><title>' + esc(s.label) + ' spending: $' + s.spending.toFixed(2) + '</title></rect>');
      out.push('<text x="' + cx.toFixed(1) + '" y="' + (height - 8) + '" font-size="11" fill="#6b7263" text-anchor="middle">' + esc(s.label) + '</text>');
    });
    out.push('</svg>');
    return out.join('');
  }

  global.BudgetCharts = { donut: donut, bars: bars, ring: ring, groupedBars: groupedBars, esc: esc };
})(window);
