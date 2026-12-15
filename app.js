const UI = {
  updateHeaderAndBattery() {
    const now = new Date();
    const days = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
    document.getElementById('date-subtitle').innerText = `${now.getMonth() + 1}月${now.getDate()}日 ${days[now.getDay()]}`;

    if (navigator.getBattery) {
      navigator.getBattery().then(bat => {
        const pct = Math.round(bat.level * 100);
        document.getElementById('status-bat').innerText = `🔋 ${pct}%${bat.charging ? '⚡' : ''}`;
      }).catch(() => {});
    }
  },

  async refresh() {
    this.updateHeaderAndBattery();
    try {
      const { current, hourly, daily, sun } = await WeatherAPI.fetchDashboardData();

      document.getElementById('location-title').innerText = `${current.city} ${current.town}`;
      document.getElementById('main-icon').innerHTML = WeatherIcons.getWeatherSVG(current.wx);
      document.getElementById('val-temp').innerText = current.temp;
      document.getElementById('val-at').innerText = `體感 ${current.apparentTemp}°`;

      document.getElementById('daily-row').innerHTML = daily.map(d => `
        <div class="day-col">
          <div class="day-name">${d.day}</div>
          <div class="day-icon">${WeatherIcons.getWeatherSVG(d.wx)}</div>
          <div class="day-temps">${d.maxT}°|${d.minT}°</div>
        </div>
      `).join('');

      document.getElementById('val-sunrise').innerText = sun.sunrise;
      document.getElementById('val-sunset').innerText = sun.sunset;
      document.getElementById('lbl-wind').innerText = `風速 (${current.windDir})`;
      document.getElementById('val-wind').innerHTML = `${current.windSpeed} <small>m/s</small>`;
      document.getElementById('val-humidity').innerHTML = `${current.humidity}<small>%</small>`;
      document.getElementById('val-uv').innerText = current.uv;
      document.getElementById('val-pop').innerHTML = `${current.pop}<small>%</small>`;
      document.getElementById('val-comfort').innerText = current.comfort;
      document.getElementById('val-wx').innerText = current.wx;
      document.getElementById('val-range').innerText = `${current.minT}° / ${current.maxT}°`;
      document.getElementById('val-dew').innerText = `${current.dewPoint}°`;

      WeatherChart.draw('weather-chart', hourly);

      const now = new Date();
      const timeStr = `${now.getFullYear()}/${String(now.getMonth()+1).padStart(2,'0')}/${String(now.getDate()).padStart(2,'0')} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
      document.getElementById('status-update').innerText = `↻ ${timeStr}`;
      document.getElementById('status-loc').innerText = `⌖ ${current.mode}`;
    } catch (err) {
      let reason = err.message || "未知錯誤";
      if (reason.includes("Failed to fetch")) reason = "網路連線失敗 / API 網址無法存取";
      else if (reason.includes("401")) reason = "CWA 授權碼無效或未填寫 (HTTP 401)";
      else if (reason.includes("429")) reason = "API 請求次數超過上限 (HTTP 429)";
      else if (err instanceof TypeError) reason = `資料欄位結構異常 (${err.message})`;

      document.getElementById('location-title').innerText = `⚠️ ${reason}`;
      document.getElementById('val-wx').innerText = "資料異常";
      document.getElementById('status-update').innerText = `❌ [${err.name}] ${err.message}`;
      console.error("氣象看板更新失敗詳細資訊：", err);
    }
  }
};

// 點擊右上角地區標題可重設本機儲存的 CWA 授權碼
document.getElementById('location-title').addEventListener('click', () => {
  if (confirm("是否要清除並重新輸入 CWA 授權碼？")) {
    WeatherAPI.resetApiKey();
    UI.refresh();
  }
});

WeatherIcons.initMetricIcons();
UI.refresh();
setInterval(() => UI.updateHeaderAndBattery(), 60000);
setInterval(() => UI.refresh(), 1800000);
