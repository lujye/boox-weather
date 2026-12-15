const WeatherChart = {
  draw(svgId, hourly) {
    const svg = document.getElementById(svgId);
    const count = hourly ? hourly.length : 0;
    if (!svg || count < 2) return;

    const temps = hourly.map(h => h.temp);
    const minT = Math.floor(Math.min(...temps) - 2);
    const maxT = Math.ceil(Math.max(...temps) + 2);
    const rangeT = Math.max(4, maxT - minT);

    // 縮小頂部邊距 (padT = 10)，加高底部邊距 (padB = 42) 以容納下方圖例
    const padL = 36, padR = 40, padT = 10, padB = 42;
    const w = 540 - padL - padR;
    const h = 210 - padT - padB;

    let html = `<defs>
      <pattern id="bw-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="6" stroke="#000000" stroke-width="1.2" />
      </pattern>
    </defs>`;

    // 網格與左右 Y 軸刻度
    for (let step = 0; step <= 4; step++) {
      const y = padT + (h * step) / 4;
      const tTick = Math.round(maxT - (rangeT * step) / 4);
      const pTick = 100 - step * 25;

      html += `<line x1="${padL}" y1="${y}" x2="${padL + w}" y2="${y}" stroke="#000" stroke-width="0.8" stroke-dasharray="2,4"/>`;
      html += `<text x="${padL - 6}" y="${y + 4}" font-size="11.5" font-weight="900" fill="#000" text-anchor="end">${tTick}°</text>`;
      html += `<text x="${padL + w + 6}" y="${y + 4}" font-size="11.5" font-weight="900" fill="#000" text-anchor="start">${pTick}%</text>`;
    }

    // 外框座標軸
    html += `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + h}" stroke="#000" stroke-width="1.8"/>`;
    html += `<line x1="${padL + w}" y1="${padT}" x2="${padL + w}" y2="${padT + h}" stroke="#000" stroke-width="1.8"/>`;
    html += `<line x1="${padL}" y1="${padT + h}" x2="${padL + w}" y2="${padT + h}" stroke="#000" stroke-width="1.8"/>`;

    // 1. 降雨機率長條圖
    const stepW = w / (count - 1);
    const barW = stepW * 0.56;
    for (let i = 0; i < count; i++) {
      const cx = padL + stepW * i;
      const barH = (hourly[i].pop / 100) * h;
      if (barH > 0) {
        const bx = Math.max(padL, cx - barW / 2);
        const bw = Math.min(padL + w - bx, (cx + barW / 2) - bx);
        html += `<rect x="${bx}" y="${padT + h - barH}" width="${bw}" height="${barH}" fill="url(#bw-hatch)" stroke="#000" stroke-width="1"/>`;
      }
      html += `<text x="${cx}" y="${padT + h + 16}" font-size="11.5" font-weight="900" fill="#000" text-anchor="middle">${hourly[i].time}</text>`;
    }

    // 2. 相對濕度虛線
    const rhPoints = hourly.map((item, i) => `${padL + stepW * i},${padT + h - (item.rh / 100) * h}`);
    html += `<polyline points="${rhPoints.join(' ')}" fill="none" stroke="#000" stroke-width="2.2" stroke-dasharray="4,3" stroke-linejoin="round"/>`;
    for (const pt of rhPoints) {
      const [cx, cy] = pt.split(',').map(Number);
      html += `<rect x="${cx - 2.8}" y="${cy - 2.8}" width="5.6" height="5.6" fill="#000"/>`;
    }

    // 3. 氣溫實線
    const tempPoints = hourly.map((item, i) => `${padL + stepW * i},${padT + h - ((item.temp - minT) / rangeT) * h}`);
    html += `<polyline points="${tempPoints.join(' ')}" fill="none" stroke="#000" stroke-width="3.2" stroke-linejoin="round"/>`;
    for (const pt of tempPoints) {
      const [cx, cy] = pt.split(',');
      html += `<circle cx="${cx}" cy="${cy}" r="3.6" fill="#FFF" stroke="#000" stroke-width="2.2"/>`;
    }

    // 4. 底部置中線條說明（圖例）
    const legY = padT + h + 33;
    const startX = padL + (w - 250) / 2;
    html += `
      <line x1="${startX}" y1="${legY}" x2="${startX + 20}" y2="${legY}" stroke="#000" stroke-width="3"/>
      <circle cx="${startX + 10}" cy="${legY}" r="3.2" fill="#fff" stroke="#000" stroke-width="2"/>
      <text x="${startX + 26}" y="${legY + 4}" font-size="11.5" font-weight="900" fill="#000">氣溫</text>

      <line x1="${startX + 75}" y1="${legY}" x2="${startX + 95}" y2="${legY}" stroke="#000" stroke-width="2.2" stroke-dasharray="4,3"/>
      <rect x="${startX + 82.5}" y="${legY - 2.5}" width="5" height="5" fill="#000"/>
      <text x="${startX + 101}" y="${legY + 4}" font-size="11.5" font-weight="900" fill="#000">相對濕度</text>

      <rect x="${startX + 168}" y="${legY - 5}" width="15" height="10" fill="url(#bw-hatch)" stroke="#000" stroke-width="1.2"/>
      <text x="${startX + 189}" y="${legY + 4}" font-size="11.5" font-weight="900" fill="#000">降雨機率</text>
    `;

    svg.innerHTML = html;
  }
};
