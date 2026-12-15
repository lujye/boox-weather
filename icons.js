const WeatherIcons = {
  getWeatherSVG(wxText) {
    const t = wxText || "";
    if (t.includes("雷")) {
      return `<svg viewBox="0 0 64 64" stroke="#000" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M18 38h28a10 10 0 0 0 2-19.8A14 14 0 0 0 21 14a11 11 0 0 0-3 24z" fill="#fff"/>
        <polyline points="33 32 26 44 34 44 29 56"/>
      </svg>`;
    }
    if (t.includes("雨")) {
      return `<svg viewBox="0 0 64 64" stroke="#000" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M18 38h28a10 10 0 0 0 2-19.8A14 14 0 0 0 21 14a11 11 0 0 0-3 24z" fill="#fff"/>
        <line x1="22" y1="44" x2="19" y2="54"/><line x1="32" y1="44" x2="29" y2="54"/><line x1="42" y1="44" x2="39" y2="54"/>
      </svg>`;
    }
    if (t.includes("晴") && (t.includes("雲") || t.includes("陰"))) {
      return `<svg viewBox="0 0 64 64" stroke="#000" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <circle cx="42" cy="22" r="9" fill="#fff"/>
        <line x1="42" y1="6" x2="42" y2="10"/><line x1="54" y1="10" x2="51" y2="13"/>
        <line x1="58" y1="22" x2="54" y2="22"/><line x1="30" y1="10" x2="33" y2="13"/>
        <path d="M15 46h28a10 10 0 0 0 2-19.8A14 14 0 0 0 18 22a11 11 0 0 0-3 24z" fill="#fff"/>
      </svg>`;
    }
    if (t.includes("陰") || t.includes("雲")) {
      return `<svg viewBox="0 0 64 64" stroke="#000" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M16 44h30a11 11 0 0 0 2-21.8A15 15 0 0 0 19 18a12 12 0 0 0-3 26z" fill="#fff"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 64 64" stroke="#000" stroke-width="3.4" stroke-linecap="round" fill="none">
      <circle cx="32" cy="32" r="12" fill="#fff"/>
      <line x1="32" y1="8" x2="32" y2="14"/><line x1="32" y1="50" x2="32" y2="56"/>
      <line x1="8" y1="32" x2="14" y2="32"/><line x1="50" y1="32" x2="56" y2="32"/>
      <line x1="15" y1="15" x2="19" y2="19"/><line x1="45" y1="45" x2="49" y2="49"/>
      <line x1="49" y1="15" x2="45" y2="19"/><line x1="19" y1="45" x2="15" y2="49"/>
    </svg>`;
  },

  initMetricIcons() {
    const icons = {
      "ico-sunrise": `<path d="M5 22h22M16 6v4M9 12l2 2M23 12l-2 2M10 22a6 6 0 0 1 12 0"/><polyline points="13 9 16 6 19 9"/>`,
      "ico-sunset": `<path d="M5 22h22M16 6v4M9 12l2 2M23 12l-2 2M10 22a6 6 0 0 1 12 0"/><polyline points="13 7 16 10 19 7"/>`,
      "ico-wind": `<path d="M4 11h16a3 3 0 1 0-3-3M4 17h20a3 3 0 1 1-3 3M4 23h11"/>`,
      "ico-humidity": `<path d="M16 5s-8 9-8 14a8 8 0 0 0 16 0c0-5-8-14-8-14z"/>`,
      "ico-uv": `<circle cx="16" cy="16" r="6"/><line x1="16" y1="4" x2="16" y2="7"/><line x1="16" y1="25" x2="16" y2="28"/><line x1="4" y1="16" x2="7" y2="16"/><line x1="25" y1="16" x2="28" y2="16"/>`,
      "ico-pop": `<path d="M6 16a10 10 0 0 1 20 0H6zM16 16v9a2 2 0 0 1-4 0"/>`,
      "ico-comfort": `<circle cx="16" cy="16" r="10"/><path d="M12 19s1.5 2 4 2 4-2 4-2"/><circle cx="12.5" cy="13" r="1.2" fill="#000"/><circle cx="19.5" cy="13" r="1.2" fill="#000"/>`,
      "ico-wx": `<path d="M8 22h15a5 5 0 0 0 1-9.9A7 7 0 0 0 10 10a5.5 5.5 0 0 0-2 12z"/>`,
      "ico-range": `<path d="M14 6v12.5a4.5 4.5 0 1 0 4 0V6a2 2 0 0 0-4 0z"/>`,
      "ico-dew": `<circle cx="16" cy="18" r="6"/><path d="M16 6v6"/>`
    };
    for (const [id, path] of Object.entries(icons)) {
      const el = document.getElementById(id);
      if (el) el.innerHTML = `<svg viewBox="0 0 32 32" stroke-width="2.4" stroke-linecap="round">${path}</svg>`;
    }
  }
};
