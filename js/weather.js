// All network access: browser geolocation (with IP fallback), Open-Meteo
// weather + air quality (free, no API key), reverse geocoding, and US
// government severe-weather alerts (api.weather.gov, free, no key, US-only).

const EZWeather = (() => {
  async function getPosition() {
    if ("geolocation" in navigator) {
      try {
        const pos = await new Promise((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: false,
            timeout: 8000,
            maximumAge: 10 * 60 * 1000,
          })
        );
        return { lat: pos.coords.latitude, lon: pos.coords.longitude, source: "gps" };
      } catch (e) {
        // fall through to IP-based lookup
      }
    }
    try {
      const r = await fetch("https://ipapi.co/json/");
      if (r.ok) {
        const j = await r.json();
        if (j.latitude && j.longitude) {
          return {
            lat: j.latitude, lon: j.longitude, source: "ip",
            city: j.city, region: j.region, country: j.country_name,
          };
        }
      }
    } catch (e) { /* try the next provider */ }
    // ipapi.co rejects pages opened from disk (origin "null"); this one allows them.
    try {
      const r = await fetch("https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=en");
      if (r.ok) {
        const j = await r.json();
        if (j.latitude && j.longitude) {
          return {
            lat: j.latitude, lon: j.longitude, source: "ip",
            city: j.city || j.locality, region: j.principalSubdivision, country: j.countryName,
          };
        }
      }
    } catch (e) { /* caller handles null */ }
    return null;
  }

  async function reverseGeocode(lat, lon) {
    try {
      const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
      if (r.ok) {
        const j = await r.json();
        const city = j.city || j.locality || j.localityInfo?.administrative?.[0]?.name || "Unknown";
        return { city, region: j.principalSubdivision || "", country: j.countryName || "" };
      }
    } catch (e) { /* ignore */ }
    return { city: "Unknown location", region: "", country: "" };
  }

  // County and nearby area names, used to find pictures for very small places.
  async function areaNames(lat, lon) {
    try {
      const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
      const j = await r.json();
      return (j.localityInfo?.administrative || []).filter((a) => a.adminLevel >= 5).reverse().map((a) => a.name);
    } catch (e) { return []; }
  }

  // Every town in the world, typed the way people type: with the country, with or without a
  // comma, in its own alphabet, or with a small slip. Two free sources, asked together.
  const SCRIPTS = [[/[\u0600-\u06ff]/, "ar"], [/[\u0400-\u04ff]/, "ru"], [/[\u3040-\u30ff]/, "ja"], [/[\uac00-\ud7af]/, "ko"], [/[\u4e00-\u9fff]/, "zh"], [/[\u0900-\u097f]/, "hi"], [/[\u0980-\u09ff]/, "bn"], [/[\u0e00-\u0e7f]/, "th"], [/[\u0370-\u03ff]/, "el"], [/[\u0590-\u05ff]/, "he"], [/[\u1200-\u137f]/, "am"]];
  const get = async (url) => { const c = new AbortController(), stop = setTimeout(() => c.abort(), 7000); try { const r = await fetch(url, { signal: c.signal }); return r.ok ? await r.json() : null; } finally { clearTimeout(stop); } };
  const GEO = "https://geocoding-api.open-meteo.com/v1";
  const toPlace = (it) => ({ lat: it.latitude, lon: it.longitude, city: it.name, region: it.admin1 || "", country: it.country || "", big: it.population || 0 });

  async function fromNames(query) {
    const script = SCRIPTS.find(([re]) => re.test(query))?.[1], ask = async (name, lang) => ((await get(`${GEO}/search?name=${encodeURIComponent(name)}&count=8&language=${lang}&format=json`))?.results || []).filter((r) => /^(PPL|ISL|ADM)/.test(r.feature_code || "PPL"));
    if (script) {
      const hits = (await ask(query, script)).slice(0, 5);
      // English names too, so its pictures can be found.
      return Promise.all(hits.map(async (h) => toPlace((await get(`${GEO}/get?id=${h.id}&language=en`).catch(() => null)) || h)));
    }
    let hits = await ask(query, "en");
    // "Paris France": try the last words as the country or state.
    const words = query.split(/\s+/);
    if (!query.includes(",")) for (let n = 1; !hits.length && n < Math.min(4, words.length); n++) hits = await ask(`${words.slice(0, -n).join(" ")}, ${words.slice(-n).join(" ")}`, "en");
    return hits.map(toPlace);
  }

  async function fromMap(query) {
    const kinds = ["city", "town", "village", "municipality", "hamlet", "suburb", "island", "borough", "county", "locality"].map((k) => `&osm_tag=place:${k}`).join("");
    const j = await get(`https://photon.komoot.io/api/?limit=10&lang=en&q=${encodeURIComponent(query)}${kinds}`);
    return (j?.features || []).map(({ properties: p, geometry: g }) => ({ lat: g.coordinates[1], lon: g.coordinates[0], city: p.name, region: p.state || p.county || "", country: p.country || "", big: { city: 100000, town: 10000 }[p.osm_value] || 0 })).filter((p) => p.city);
  }

  async function searchCity(query) {
    const q = query.replace(/\s+/g, " ").trim(), got = await Promise.allSettled([fromNames(q), fromMap(q)]);
    const home = EZPlaces.find(q);
    if (!home.places.length && got.every((r) => r.status === "rejected")) throw new Error("Search unavailable");
    const [names, map] = got.map((r) => (r.status === "fulfilled" ? r.value : [])), out = [];
    const plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f'’.-]/g, "").toLowerCase();
    const near = (a, b) => Math.abs(a.lat - b.lat) < 0.25 && Math.abs(a.lon - b.lon) < 0.35;
    const twin = (a, b) => near(a, b) && plain(a.city) === plain(b.city);
    // Well-known places first, then the rest in the order they were found.
    // A country or state brings up its main cities, unless a big city has that very name.
    const own = names.filter((n) => n.big > 400000 && n.city !== n.country && `${plain(n.city)} `.startsWith(`${plain(q)} `)), most = home.sure ? Math.max(8, home.places.length) : 10;
    for (const p of [...(home.sure ? [...own, ...home.places] : []), ...names.filter((n) => n.big > 5000), ...map.filter((n) => n.big && plain(q).startsWith(plain(n.city))), ...home.places, ...names, ...map]) if (out.length < most && !out.some((o) => twin(o, p))) out.push(p);
    return out.map(({ big, ...p }) => p);
  }

  async function fetchWeather(lat, lon, unit) {
    const tempUnit = unit === "f" ? "fahrenheit" : "celsius";
    const windUnit = "kmh";
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.search = new URLSearchParams({
      latitude: lat, longitude: lon,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m,dew_point_2m,pressure_msl,visibility,cloud_cover,uv_index",
      hourly: "temperature_2m,precipitation,weather_code,precipitation_probability,is_day,pressure_msl,relative_humidity_2m,wind_speed_10m",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,precipitation_sum,snowfall_sum,wind_speed_10m_max,wind_gusts_10m_max,uv_index_max,apparent_temperature_max,apparent_temperature_min,precipitation_hours,wind_direction_10m_dominant,daylight_duration",
      minutely_15: "precipitation",
      forecast_minutely_15: 12,
      temperature_unit: tempUnit,
      wind_speed_unit: windUnit,
      timezone: "auto",
      forecast_days: 10,
    }).toString();

    const aqiUrl = new URL("https://air-quality-api.open-meteo.com/v1/air-quality");
    aqiUrl.search = new URLSearchParams({
      latitude: lat, longitude: lon, current: "us_aqi,pm2_5,ozone", timezone: "auto",
    }).toString();

    const [wxRes, aqiRes] = await Promise.allSettled([fetch(url), fetch(aqiUrl)]);

    if (wxRes.status !== "fulfilled" || !wxRes.value.ok) {
      throw new Error("Weather service unavailable");
    }
    const wx = await wxRes.value.json();
    let aqiUS = null, air = null;
    if (aqiRes.status === "fulfilled" && aqiRes.value.ok) {
      try {
        const aqiJson = await aqiRes.value.json();
        air = aqiJson.current || null;
        aqiUS = air?.us_aqi ?? null;
      } catch (e) { /* ignore */ }
    }
    return { wx, aqiUS, air };
  }

  // The weather right now in several places, in one request.
  async function fetchGlance(list, unit) {
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.search = new URLSearchParams({
      latitude: list.map((p) => p.lat).join(","), longitude: list.map((p) => p.lon).join(","),
      current: "temperature_2m,weather_code,is_day", daily: "temperature_2m_max,temperature_2m_min",
      temperature_unit: unit === "f" ? "fahrenheit" : "celsius", timezone: "auto", forecast_days: 1,
    }).toString();
    const r = await fetch(url);
    if (!r.ok) throw new Error("Weather service unavailable");
    return [].concat(await r.json()).map((w) => ({
      temp: w.current.temperature_2m, code: w.current.weather_code, isDay: !!w.current.is_day,
      hi: w.daily.temperature_2m_max[0], lo: w.daily.temperature_2m_min[0],
    }));
  }

  // US National Weather Service active alerts — free, no key, US points only.
  async function fetchUSAlerts(lat, lon) {
    const inUS = lat >= 18 && lat <= 72 && lon >= -180 && lon <= -65;
    if (!inUS) return [];
    try {
      const r = await fetch(`https://api.weather.gov/alerts/active?point=${lat.toFixed(4)},${lon.toFixed(4)}`, {
        headers: { Accept: "application/geo+json" },
      });
      if (!r.ok) return [];
      const j = await r.json();
      return (j.features || []).map((f) => ({
        event: f.properties.event,
        headline: f.properties.headline,
        severity: f.properties.severity,
        onset: f.properties.onset || f.properties.effective,
        description: f.properties.event,
      }));
    } catch (e) {
      return [];
    }
  }

  // Times come back in the place's own clock with no offset, so compare them to that clock.
  function placeNow(wx) {
    return Date.now() + (wx.utc_offset_seconds || 0) * 1000;
  }

  function minutesSince(isoLocal, wx) {
    return (placeNow(wx) - Date.parse(isoLocal + "Z")) / 60000;
  }

  function buildContext(wx, aqiUS, alerts) {
    const c = wx.current;
    const now = new Date();
    const daily = wx.daily;
    const hourIdx = wx.hourly.time.indexOf(c.time.slice(0, 13) + ":00");
    const precipLastHourMm = hourIdx >= 0 ? wx.hourly.precipitation[hourIdx] || 0 : 0;
    return {
      code: c.weather_code,
      isDay: !!c.is_day,
      tempC: wx.current_units.temperature_2m === "°F" ? (c.temperature_2m - 32) / 1.8 : c.temperature_2m,
      tempDisplay: c.temperature_2m,
      tempUnit: wx.current_units.temperature_2m,
      feelsLike: c.apparent_temperature,
      humidity: c.relative_humidity_2m,
      windKmh: c.wind_speed_10m,
      gustKmh: c.wind_gusts_10m,
      precipLastHourMm,
      aqiUS,
      alerts: alerts.filter((a) => !a.onset || new Date(a.onset) <= now).map((a) => a.event || ""),
      alertDetails: alerts,
      minutesFromSunrise: daily?.sunrise?.[0] ? minutesSince(daily.sunrise[0], wx) : null,
      minutesFromSunset: daily?.sunset?.[0] ? minutesSince(daily.sunset[0], wx) : null,
    };
  }

  return { areaNames, getPosition, reverseGeocode, searchCity, fetchWeather, fetchGlance, fetchUSAlerts, buildContext, placeNow };
})();

window.EZWeather = EZWeather;
