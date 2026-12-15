const WeatherAPI = {
  FALLBACK: { city: "新竹縣", town: "竹北市", lat: 24.839, lon: 121.011 },

  COUNTY_MAP: {
    "宜蘭縣": 1,  "桃園市": 5,  "新竹縣": 9,  "苗栗縣": 13, "彰化縣": 17,
    "南投縣": 21, "雲林縣": 25, "嘉義縣": 29, "屏東縣": 33, "臺東縣": 37,
    "花蓮縣": 41, "澎湖縣": 45, "基隆市": 49, "新竹市": 53, "嘉義市": 57,
    "臺北市": 61, "高雄市": 65, "新北市": 69, "臺中市": 73, "臺南市": 77,
    "連江縣": 81, "金門縣": 85
  },

  // 1. 從瀏覽器 localStorage 讀取或要求輸入授權碼
  getApiKey() {
    let key = localStorage.getItem("CWA_API_KEY");
    if (!key) {
      key = prompt("首次使用請輸入中央氣象署 CWA 授權碼（輸入後將儲存於本機）：");
      if (key && key.trim()) {
        localStorage.setItem("CWA_API_KEY", key.trim());
      }
    }
    return key ? key.trim() : "";
  },

  // 2. 清除本機儲存的授權碼（供重設使用）
  resetApiKey() {
    localStorage.removeItem("CWA_API_KEY");
  },

  // 3. 取得定位（含 4.5 秒強制逾時保護）
  getLocation() {
    return new Promise((resolve) => {
      let resolved = false;
      const timer = setTimeout(() => {
        if (!resolved) { resolved = true; resolve({ ...this.FALLBACK, mode: "預設位置" }); }
      }, 4500);

      if (!navigator.geolocation) {
        clearTimeout(timer);
        return resolve({ ...this.FALLBACK, mode: "預設位置" });
      }

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          if (resolved) return;
          resolved = true;
          clearTimeout(timer);
          const { latitude: lat, longitude: lon } = pos.coords;
          try {
            const geoHost = "https://" + "api.bigdatacloud.net/data/reverse-geocode-client";
            const url = `${geoHost}?latitude=${lat}&longitude=${lon}&localityLanguage=zh`;
            const geo = await (await fetch(url)).json();
            let city = (geo.principalSubdivision || this.FALLBACK.city).replace(/台/g, '臺').trim();
            let town = (geo.locality || geo.city || this.FALLBACK.town).replace(/台/g, '臺').trim();
            if (!this.COUNTY_MAP[city]) {
              return resolve({ ...this.FALLBACK, mode: "預設位置" });
            }
            resolve({ city, town, lat, lon, mode: "GPS 定位" });
          } catch {
            resolve({ ...this.FALLBACK, mode: "預設位置" });
          }
        },
        () => {
          if (!resolved) { resolved = true; clearTimeout(timer); resolve({ ...this.FALLBACK, mode: "預設位置" }); }
        },
        { enableHighAccuracy: false, timeout: 4000, maximumAge: 600000 }
      );
    });
  },

  // 4. 抓取並整合氣象資料
  async fetchDashboardData() {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new Error("未輸入授權碼，請點擊此標題重新輸入");
    }

    const loc = await this.getLocation();
    const baseNum = this.COUNTY_MAP[loc.city] || 9;
    const id3Hr = `F-D0047-${String(baseNum).padStart(3, '0')}`;
    const id1Wk = `F-D0047-${String(baseNum + 2).padStart(3, '0')}`;
    const cwaHost = "https://" + "opendata.cwa.gov.tw/api/v1/rest/datastore/";

    const [res3Hr, res1Wk] = await Promise.all([
      fetch(`${cwaHost}${id3Hr}?Authorization=${apiKey}`),
      fetch(`${cwaHost}${id1Wk}?Authorization=${apiKey}`)
    ]);

    // 若回傳 401 代表授權碼錯誤，自動清除快取方便下次重設
    if (res3Hr.status === 401) {
      this.resetApiKey();
      throw new Error("HTTP 401");
    }
    if (!res3Hr.ok) throw new Error(`HTTP ${res3Hr.status}`);

    const data3Hr = await res3Hr.json();
    const data1Wk = res1Wk.ok ? await res1Wk.json() : null;

    const wrap3 = (data3Hr.records || data3Hr.Records).Locations || (data3Hr.records || data3Hr.Records).locations;
    const list3 = wrap3[0].Location || wrap3[0].location || [];
    const town3 = list3.find(t => (t.LocationName || t.locationName) === loc.town) || list3[0];
    const actualTown = town3.LocationName || town3.locationName;

    const getEl = (townObj, name) => {
      const els = townObj.WeatherElement || townObj.weatherElement;
      const found = els.find(e => (e.ElementName || e.elementName) === name);
      return found ? (found.Time || found.time) : [];
    };
    const getVal = (item, keys) => {
      if (!item) return "--";
      const ev = item.ElementValue?.[0] || item.elementValue?.[0] || {};
      for (const k of keys) if (ev[k] !== undefined) return ev[k];
      return ev.value ?? "--";
    };

    const tList = getEl(town3, "溫度");
    const rhList = getEl(town3, "相對濕度");
    const popList = getEl(town3, "3小時降雨機率").length > 0 ? getEl(town3, "3小時降雨機率") : getEl(town3, "6小時降雨機率");
    const tempsToday = tList.slice(0, 8).map(x => Number(getVal(x, ["Temperature"]))).filter(n => !isNaN(n));

    const slotCount = Math.min(12, tList.length);
    const hourly = [];
    for (let i = 0; i < slotCount; i++) {
      const timeStr = (tList[i].DataTime || tList[i].StartTime || tList[i].dataTime || "").substring(11, 16);
      const tempVal = Number(getVal(tList[i], ["Temperature"]));
      const rhVal = Number(getVal(rhList[i], ["RelativeHumidity"]));
      const popItem = popList[i] || popList[Math.floor(i / 2)] || popList[0];
      const popVal = Number(getVal(popItem, ["ProbabilityOfPrecipitation"]));
      hourly.push({
        time: timeStr,
        temp: isNaN(tempVal) ? 20 : tempVal,
        rh: isNaN(rhVal) ? 50 : rhVal,
        pop: isNaN(popVal) ? 0 : popVal
      });
    }

    const current = {
      city: loc.city,
      town: actualTown,
      mode: loc.mode,
      temp: getVal(tList[0], ["Temperature"]),
      apparentTemp: getVal(getEl(town3, "體感溫度")[0], ["ApparentTemperature"]),
      humidity: getVal(rhList[0], ["RelativeHumidity"]),
      wx: getVal(getEl(town3, "天氣現象")[0], ["Weather"]),
      windSpeed: getVal(getEl(town3, "風速")[0], ["WindSpeed"]),
      windDir: getVal(getEl(town3, "風向")[0], ["WindDirection"]),
      comfort: getVal(getEl(town3, "舒適度指數")[0], ["ComfortIndexDescription", "ComfortIndex"]),
      dewPoint: getVal(getEl(town3, "露點溫度")[0], ["DewPoint"]),
      pop: getVal(popList[0], ["ProbabilityOfPrecipitation"]),
      minT: tempsToday.length ? Math.min(...tempsToday) : "--",
      maxT: tempsToday.length ? Math.max(...tempsToday) : "--",
      uv: "--"
    };

    const daily = [];
    if (data1Wk) {
      const wrap1 = (data1Wk.records || data1Wk.Records).Locations || (data1Wk.records || data1Wk.Records).locations;
      const list1 = wrap1[0].Location || wrap1[0].location || [];
      const town1 = list1.find(t => (t.LocationName || t.locationName) === actualTown) || list1[0];

      const maxT1 = getEl(town1, "最高溫度");
      const minT1 = getEl(town1, "最低溫度");
      const wx1 = getEl(town1, "天氣現象");
      const uv1 = getEl(town1, "紫外線指數");

      if (uv1[0]) {
        const uvVal = getVal(uv1[0], ["UVIndex"]);
        const uvDesc = getVal(uv1[0], ["UVExposureLevel"]);
        current.uv = `${uvVal} ${uvDesc}`;
      }

      const weekDays = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];
      for (let d = 0; d < 5; d++) {
        const idx = d * 2 + 1;
        if (!maxT1[idx]) break;
        const dtStr = (maxT1[idx].StartTime || maxT1[idx].startTime || "").substring(0, 10);
        const dObj = new Date(dtStr);
        daily.push({
          day: isNaN(dObj) ? `Day${d+1}` : weekDays[dObj.getDay()],
          wx: getVal(wx1[idx], ["Weather"]),
          maxT: getVal(maxT1[idx], ["MaxTemperature"]),
          minT: getVal(minT1[idx], ["MinTemperature"])
        });
      }
    }

    return { current, hourly, daily, sun: this.calcSun(loc.lat, loc.lon) };
  },

  calcSun(lat, lon) {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((now - start) / 86400000);
    const rad = Math.PI / 180;
    const decl = 23.44 * Math.sin(rad * (360 / 365) * (dayOfYear - 81));
    const cosH = (Math.cos(rad * 90.833) - Math.sin(rad * lat) * Math.sin(rad * decl)) / (Math.cos(rad * lat) * Math.cos(rad * decl));
    const H = Math.acos(Math.max(-1, Math.min(1, cosH))) / rad / 15;
    const solarNoon = 12 - (4 * (lon - 120)) / 60;
    const fmt = (h) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
    return { sunrise: fmt(solarNoon - H), sunset: fmt(solarNoon + H) };
  }
};
