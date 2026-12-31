// The forecast beside the picture: hour by hour, ten days, 24-hour chart and tiles.
// Pure drawing; app.js supplies the data.

const EZPanels = (() => {
  const { t } = EZI18n;
  const $ = (id) => document.getElementById(id);
  const make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const svg = (inner, box = "0 0 48 48", cls = "") => `<svg viewBox="${box}" class="${cls}" aria-hidden="true">${inner}</svg>`;

  const ltr = (text) => `\u2066${text}\u2069`; // keeps "9 mph" in order inside Arabic and Urdu
  const units = {
    f: { speed: (k) => ltr(`${Math.round(k * 0.621371)} mph`), rain: (mm) => ltr(`${(mm / 25.4).toFixed(2)} in`), snow: (cm) => ltr(`${(cm / 2.54).toFixed(1)} in`), far: (m) => ltr(`${m >= 16000 ? "10+" : (m / 1609.34).toFixed(1)} mi`), press: (h) => ltr(`${(h * 0.02953).toFixed(2)} inHg`) },
    c: { speed: (k) => ltr(`${Math.round(k)} km/h`), rain: (mm) => ltr(`${mm.toFixed(1)} mm`), snow: (cm) => ltr(`${cm.toFixed(1)} cm`), far: (m) => ltr(`${m >= 16000 ? "16+" : (m / 1000).toFixed(1)} km`), press: (h) => ltr(`${Math.round(h)} hPa`) },
  };

  // ---- Clock of the place on screen ----
  const at = (iso) => new Date(iso + "Z");
  const hour = (iso) => at(iso).toLocaleTimeString(EZI18n.locale, { hour: "numeric", timeZone: "UTC" });
  const clock = (iso) => at(iso).toLocaleTimeString(EZI18n.locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
  const dayName = (day, weekday = "short") => at(day + "T12:00").toLocaleDateString(EZI18n.locale, { weekday, timeZone: "UTC" });
  const dayDate = (day) => at(day + "T12:00").toLocaleDateString(EZI18n.locale, { month: "short", day: "numeric", timeZone: "UTC" });
  const deg = (v) => `${Math.round(v)}°`;

  // Colour of a temperature, cold blue to hot red.
  const HEAT = [[-15, 108, 92, 231], [-2, 64, 130, 246], [6, 45, 178, 226], [13, 56, 196, 140], [20, 250, 204, 50], [27, 251, 146, 40], [34, 239, 68, 58], [42, 190, 24, 93]];
  let unitNow = "f";
  function heat(v) {
    const c = unitNow === "f" ? (v - 32) / 1.8 : v;
    if (c <= HEAT[0][0]) return `rgb(${HEAT[0].slice(1)})`;
    for (let i = 1; i < HEAT.length; i++) if (c <= HEAT[i][0]) { const a = HEAT[i - 1], b = HEAT[i], k = (c - a[0]) / (b[0] - a[0]); return `rgb(${[1, 2, 3].map((j) => Math.round(a[j] + (b[j] - a[j]) * k))})`; }
    return `rgb(${HEAT.at(-1).slice(1)})`;
  }

  // ---- Moving icons ----
  const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b9cdea"/></linearGradient><linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7c6de"/><stop offset="1" stop-color="#6f84a8"/></linearGradient><radialGradient id="gs"><stop offset="0" stop-color="#fff0a0"/><stop offset="1" stop-color="#ffae1f"/></radialGradient><linearGradient id="gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6cf"/><stop offset="1" stop-color="#f0c95a"/></linearGradient></defs></svg>';
  document.body.insertAdjacentHTML("afterbegin", DEFS);
  const cloud = (g) => `<path d="M14 34h21a8 8 0 0 0 1-15.900A11.500 11.500 0 0 0 14.300 17 8.600 8.600 0 0 0 14 34z" fill="url(#${g})"/>`;
  const SUN = '<g class="spin" stroke="#ffb92e" stroke-width="3.200" stroke-linecap="round"><path d="M24 4v5M24 39v5M4 24h5M39 24h5M9.900 9.900l3.500 3.500M34.600 34.600l3.500 3.500M9.900 38.100l3.500-3.500M34.600 13.400l3.500-3.500"/></g><circle cx="24" cy="24" r="10" fill="url(#gs)"/>';
  const MOON = '<path class="rock" d="M31 8a17 17 0 1 0 10 24A14 14 0 0 1 31 8z" fill="url(#gm)"/>';
  const peek = (orb) => `<g transform="translate(17 0) scale(.64)">${orb}</g><g class="sway"><g transform="translate(-3 7)">${cloud("gc")}</g></g>`;
  const up = (g) => `<g class="sway" transform="translate(0 -5)">${cloud(g)}</g>`;
  const rain = (n) => [15, 24, 33].slice(0, n).map((x, i) => `<path class="fall" style="animation-delay:${-i * 0.37}s" d="M${x} 34l-2.500 7" stroke="#48b0ff" stroke-width="3.200" stroke-linecap="round"/>`).join("");
  const flakes = [14, 24, 34].map((x, i) => `<g class="float" style="animation-delay:${-i * 0.8}s"><path d="M${x} 34v7M${x - 3} 35.700l6 3.600M${x + 3} 35.700l-6 3.600" stroke="#fff" stroke-width="1.700" stroke-linecap="round"/></g>`).join("");

  const isSnow = (c) => [71, 73, 75, 77, 85, 86].includes(c), isIce = (c) => [56, 57, 66, 67].includes(c);
  function icon(code, isDay) {
    let s;
    if (code <= 1) s = isDay ? SUN : MOON;
    else if (code === 2) s = peek(isDay ? SUN : MOON);
    else if (code === 3) s = `<g class="sway">${cloud("gc")}</g>`;
    else if (code === 45 || code === 48) s = up("gc") + '<path class="sway" d="M9 36h28M14 42h22" stroke="#d3deec" stroke-width="3" stroke-linecap="round"/>';
    else if (isIce(code)) s = up("gd") + rain(1) + flakes;
    else if (isSnow(code)) s = up(code === 75 || code === 86 ? "gd" : "gc") + flakes;
    else if (code >= 95) s = up("gd") + rain(1) + '<path class="blink" d="M28 26l-8 10h5.500l-2.500 9 10-12h-5.500l3-7z" fill="#ffd02e"/>';
    else s = up(code >= 63 ? "gd" : "gc") + rain([51, 53, 61, 80].includes(code) ? 2 : 3);
    return svg(s, "0 0 48 48", "wi");
  }

  const kind = (c) => (isSnow(c) ? "snow" : isIce(c) ? "freezing_rain" : c >= 95 ? "storms" : c >= 51 ? "steady_rain" : null);
  const startIndex = (wx) => Math.max(0, wx.hourly.time.indexOf(wx.current.time.slice(0, 13) + ":00"));

  function summary(wx) {
    const h = wx.hourly, i0 = startIndex(wx), out = [], now = kind(wx.current.weather_code), soon = (wx.minutely_15?.precipitation || []).findIndex((v) => v >= 0.1);
    let j = i0 + 1;
    if (now) {
      while (j < i0 + 24 && kind(h.weather_code[j])) j++;
      out.push(j < i0 + 24 ? t("easing", { k: t(now), t: hour(h.time[j]) }) : t("onoff", { k: t(now) }));
    } else if (soon > 0) out.push(t("soon", { k: t(kind(h.weather_code[i0 + 1]) || "steady_rain"), n: soon * 15 }));
    else {
      while (j < i0 + 24 && !(kind(h.weather_code[j]) && h.precipitation_probability[j] >= 40)) j++;
      out.push(j < i0 + 24 ? t("likely", { k: t(kind(h.weather_code[j])), t: hour(h.time[j]) }) : t("dry"));
    }
    const next = h.temperature_2m.slice(i0, i0 + 24), lo = Math.min(...next);
    out.push(t("coldest", { t: hour(h.time[i0 + next.indexOf(lo)]), v: deg(lo) }));
    $("summary").textContent = out.join(" ");
  }

  function hourItem(label, code, isDay, temp, pop) {
    const n = make("div", "hour-item"), ic = make("div", "ic"), v = make("div", "v", deg(temp));
    ic.innerHTML = icon(code, isDay); ic.title = t(EZConditions.codeBase(code));
    v.style.setProperty("--heat", heat(temp));
    n.append(make("div", "t", label), ic, v, make("div", "p", pop >= 10 ? `${pop}%` : ""));
    return n;
  }
  function hourly(wx) {
    const h = wx.hourly, i0 = startIndex(wx), list = [];
    for (let i = i0; i < Math.min(i0 + 24, h.time.length); i++) list.push(hourItem(i === i0 ? t("now") : hour(h.time[i]), i === i0 ? wx.current.weather_code : h.weather_code[i], h.is_day[i], i === i0 ? wx.current.temperature_2m : h.temperature_2m[i], h.precipitation_probability[i] || 0));
    $("hourly").replaceChildren(...list); $("hourly").scrollLeft = 0;
  }

  // ---- Today's sky: the sun's path from sunrise to sunset, with the sun or moon where it is now ----
  function sky(wx) {
    const d = wx.daily, zero = +at(d.time[0] + "T00:00"), DAY = 864e5, W = 480, H = 118, hz = 82;
    const r = (+at(d.sunrise[0]) - zero) / DAY, s = (+at(d.sunset[0]) - zero) / DAY, f = Math.max(0, Math.min(1, (EZWeather.placeNow(wx) - zero) / DAY));
    if (!(r > 0 && s > r && s < 1)) { $("sky").innerHTML = ""; return; } // places with no sunrise or sunset today
    const high = (k) => (k >= r && k <= s ? Math.sin(Math.PI * (k - r) / (s - r)) * 58 : -Math.sin(Math.PI * (k > s ? k - s : k + 1 - s) / (1 - s + r)) * 24), X = (k) => k * W, Y = (k) => hz - high(k);
    const path = (a, b) => Array.from({ length: 61 }, (_, i) => { const k = a + (b - a) * i / 60; return `${X(k).toFixed(1)},${Y(k).toFixed(1)}`; }).join(" L");
    const stop = (k, c) => `<stop offset="${Math.max(0, Math.min(1, k)).toFixed(3)}" stop-color="${c}"/>`, isDay = f >= r && f <= s;
    const mark = (k, name, iso) => `<circle cx="${X(k)}" cy="${hz}" r="26" fill="url(#skg)"/><path d="M${X(k) - 9} ${hz}a9 9 0 0 1 18 0z" fill="#ffd45c"/><text x="${X(k)}" y="${hz + 15}" text-anchor="middle" class="skl">${name}</text><text x="${X(k)}" y="${hz + 30}" text-anchor="middle" class="skv">${clock(iso)}</text>`;
    const stars = Array.from({ length: 26 }, (_, i) => { const k = (i * 0.618) % 1, off = k > r - 0.04 && k < s + 0.04; return off ? "" : `<circle cx="${X(k)}" cy="${6 + (i * 37) % 58}" r="${i % 3 ? 0.9 : 1.4}" fill="#fff" class="tw" style="animation-delay:${-i * 0.7}s"/>`; }).join("");
    $("sky").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t("sunrise")} ${clock(d.sunrise[0])}. ${t("sunset")} ${clock(d.sunset[0])}"><defs><linearGradient id="skb">${stop(0, "#0b1440")}${stop(r - 0.07, "#22306e")}${stop(r, "#f08a4b")}${stop(r + 0.09, "#58b4ee")}${stop((r + s) / 2, "#2c93e6")}${stop(s - 0.09, "#5aa9e6")}${stop(s, "#f2703f")}${stop(s + 0.07, "#3a2a72")}${stop(1, "#0b1440")}</linearGradient><radialGradient id="skg"><stop offset="0" stop-color="#ffd98a" stop-opacity=".9"/><stop offset="1" stop-color="#ffb14a" stop-opacity="0"/></radialGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#skb)"/>${stars}<path d="M0 ${hz}q40 -16 84 -5t92 -6 96 4 88 -8 120 6V${H}H0z" fill="#0c2747" opacity=".62"/><path d="M0 ${hz}H${W}V${H}H0z" fill="#0a2140" opacity=".72"/>
      <path d="M${path(r, s)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"/>${isDay ? `<path d="M${path(r, f)}" fill="none" stroke="#ffd34d" stroke-width="3" stroke-linecap="round"/>` : ""}${mark(r, t("sunrise"), d.sunrise[0])}${mark(s, t("sunset"), d.sunset[0])}
      ${isDay ? `<g transform="translate(${X(f)} ${Y(f)})"><circle r="26" fill="url(#skg)" class="glow"/><circle r="10" fill="url(#gs)"/></g>` : `<g transform="translate(${Math.min(W - 18, Math.max(18, X(f)))} 34)"><circle r="22" fill="#cfe0ff" opacity=".18" class="glow"/><path d="M4 -10a11 11 0 1 0 6 15A9 9 0 0 1 4 -10z" fill="url(#gm)"/></g>`}</svg>`;
  }

  // ---- 24-hour chart: temperature on top, chance of rain below, one shared clock ----
  let chartWx = null;
  function chart(wx) {
    chartWx = wx || chartWx;
    const box = $("chart");
    if (!chartWx || !box.clientWidth) return;
    const h = chartWx.hourly, i0 = startIndex(chartWx), n = Math.min(25, h.time.length - i0), T = h.temperature_2m.slice(i0, i0 + n), P = h.precipitation_probability.slice(i0, i0 + n).map((v) => v || 0);
    const W = Math.max(260, box.clientWidth), L = 8, H = 232, x = (i) => L + (i * (W - 2 * L)) / (n - 1), hi = Math.max(...T), lo = Math.min(...T), span = Math.max(4, hi - lo), y = (v) => 112 - ((v - lo) / span) * 74, base = 204, bar = (p) => (p / 100) * 48;
    const line = T.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" L"), near = (i) => Math.min(W - 18, Math.max(18, x(i)));
    const tag = (v, dy) => { const i = T.indexOf(v); return `<circle cx="${x(i)}" cy="${y(v)}" r="5" fill="${heat(v)}" stroke="#fff" stroke-width="2"/><text x="${near(i)}" y="${y(v) + dy}" text-anchor="middle" class="val">${deg(v)}</text>`; };
    let g = `<defs><linearGradient id="hl" gradientUnits="userSpaceOnUse" x1="${L}" x2="${W - L}" y1="0" y2="0">${T.map((v, i) => `<stop offset="${i / (n - 1)}" stop-color="${heat(v)}"/>`).join("")}</linearGradient><linearGradient id="hf" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="hm"><rect y="30" width="${W}" height="100" fill="url(#hf)"/></mask></defs>`;
    g += `<text x="${L}" y="13" class="lab">${t("temperature")}</text><path d="M${line} L${W - L},128 L${L},128z" fill="url(#hl)" mask="url(#hm)"/><path d="M${line}" fill="none" stroke="url(#hl)" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"/>${tag(hi, -11)}${hi === lo ? "" : tag(lo, 21)}`;
    g += `<text x="${L}" y="150" class="lab">${t("chance")}</text><path d="M${L} ${base}H${W - L}" stroke="rgba(255,255,255,.3)"/>`;
    const bw = Math.max(4, (W - 2 * L) / (n - 1) - 3), top = Math.max(...P);
    P.forEach((p, i) => { if (p < 1) return; const x0 = Math.max(L, x(i) - bw / 2), w = Math.min(bw, W - L - x0), b = bar(p), r = Math.min(3, b, w / 2); g += `<path d="M${x0} ${base}v${-(b - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${b - r}z" fill="#3fb0ff"/>`; });
    g += top >= 10 ? `<text x="${near(P.indexOf(top))}" y="${base - bar(top) - 6}" text-anchor="middle" class="val">${top}%</text>` : `<text x="${W / 2}" y="${base - 14}" text-anchor="middle" class="lab">${t("under10")}</text>`;
    for (let i = 0; i < n; i += 6) g += `<text x="${x(i)}" y="${H - 9}" text-anchor="${i === 0 ? "start" : i >= n - 1 ? "end" : "middle"}" class="lab">${i === 0 ? t("now") : hour(h.time[i0 + i])}</text>`;
    box.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="${t("temperature")} ${deg(lo)} - ${deg(hi)}. ${t("chance")} ${top}%">${g}<path class="cross" stroke="#fff" stroke-width="1.500"/></svg>`;
    const s = box.firstChild, cross = s.querySelector(".cross"), read = $("chart-read");
    s.addEventListener("pointermove", (e) => { const i = Math.max(0, Math.min(n - 1, Math.round(((e.clientX - s.getBoundingClientRect().left - L) / (W - 2 * L)) * (n - 1)))); cross.setAttribute("d", `M${x(i)} 22V${base}`); read.textContent = `${i === 0 ? t("now") : hour(h.time[i0 + i])}: ${deg(T[i])}, ${P[i]}%`; });
    s.addEventListener("pointerleave", () => { cross.setAttribute("d", ""); read.textContent = ""; });
  }

  // ---- Ten days: a picture for each, and everything about the day when opened ----
  const fact = (name, value) => { const n = make("div"); n.append(make("span", "k", name), make("span", "fv", value)); return n; };
  function daily(wx, u, onPick) {
    const d = wx.daily, h = wx.hourly, wrap = $("daily"), max = Math.max(...d.temperature_2m_max), min = Math.min(...d.temperature_2m_min), span = Math.max(1, max - min), rows = [];
    d.time.forEach((day, i) => {
      const lo = d.temperature_2m_min[i], hi = d.temperature_2m_max[i], pop = d.precipitation_probability_max[i] || 0, base = EZConditions.codeBase(d.weather_code[i]), name = i ? dayName(day) : t("today");
      const row = make("details", "day"), head = make("summary"), pic = make("span", "pic"), mid = make("span", "mid"), ic = make("span", "ic"), track = make("span", "track"), fill = make("span", "fill");
      pic.style.backgroundImage = `url('assets/thumbs/${base}_day.webp')`; ic.innerHTML = icon(d.weather_code[i], true); pic.append(ic);
      fill.style.left = `${((lo - min) / span) * 100}%`; fill.style.right = `${((max - hi) / span) * 100}%`; fill.style.background = `linear-gradient(90deg, ${heat(lo)}, ${heat((lo + hi) / 2)}, ${heat(hi)})`; track.append(fill);
      const line1 = make("span", "l1"), line2 = make("span", "l2");
      line1.append(make("b", "", name), make("span", "date", dayDate(day)), make("span", "c", t(base)));
      line2.append(make("span", "lo", deg(lo)), track, make("span", "hi", deg(hi)));
      const chips = make("span", "chips"); chips.append(make("span", "rainy", `${pop}%`), make("span", "", u.speed(d.wind_speed_10m_max[i] || 0)));
      mid.append(line1, line2); head.append(pic, mid, chips);

      const more = make("div", "more"), banner = make("div", "banner"), hours = make("div", "hours"), facts = make("div", "facts");
      banner.append(make("strong", "", t(base)), make("span", "", `${t("hi", { v: deg(hi) })}  ${t("lo", { v: deg(lo) })}`));
      const s0 = h.time.indexOf(`${day}T00:00`);
      let wetness = 0, count = 0;
      for (let k = 0; k < 24; k++) { const j = s0 + k; if (s0 < 0 || h.temperature_2m[j] == null) continue; wetness += h.relative_humidity_2m[j] || 0; count++; if (k % 3 === 0) hours.append(hourItem(hour(h.time[j]), h.weather_code[j], h.is_day[j], h.temperature_2m[j], h.precipitation_probability[j] || 0)); }
      const light = Math.round((d.daylight_duration?.[i] || 0) / 60), m = moon(Date.parse(day + "T21:00Z"));
      const list = [[t("feels"), `${deg(d.apparent_temperature_max[i])} / ${deg(d.apparent_temperature_min[i])}`], [t("steady_rain"), u.rain(d.precipitation_sum[i] || 0)], [t("wind"), `${u.speed(d.wind_speed_10m_max[i] || 0)} ${COMPASS[Math.round((d.wind_direction_10m_dominant[i] || 0) / 45) % 8]}`], [t("gusts"), u.speed(d.wind_gusts_10m_max[i] || 0)], [t("uv"), d.uv_index_max[i] == null ? "—" : `${Math.round(d.uv_index_max[i])}, ${uvWord(d.uv_index_max[i])}`], [t("humidity"), count ? `${Math.round(wetness / count)}%` : "—"], [t("sunrise"), clock(d.sunrise[i])], [t("sunset"), clock(d.sunset[i])], [t("daylight"), `${Math.floor(light / 60)}:${String(light % 60).padStart(2, "0")}`], [t("moon"), m.name]];
      if (d.snowfall_sum[i] > 0) list.splice(2, 0, [t("snow"), u.snow(d.snowfall_sum[i])]);
      facts.append(...list.map(([a, b]) => fact(a, b))); more.append(banner, hours, facts); row.append(head, more);
      row.addEventListener("toggle", () => {
        if (row.open) { banner.style.backgroundImage = `url('assets/backgrounds/${base}_day.webp')`; wrap.querySelectorAll("details[open]").forEach((o) => { if (o !== row) o.open = false; }); onPick(i); }
        else if (!wrap.querySelector("details[open]")) onPick(0);
      });
      rows.push(row);
    });
    const open = [...wrap.children].findIndex((r) => r.open);
    wrap.replaceChildren(...rows);
    if (open >= 0) rows[open].open = true;
  }

  // ---- Tiles ----
  const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const pick = (v, steps) => steps.find(([top]) => v <= top)[1];
  const uvWord = (v) => t(pick(v, [[2.5, "low"], [5.5, "moderate"], [7.5, "high"], [10.5, "veryHigh"], [99, "extreme"]]));
  const meter = (f, cls) => `<div class="meter ${cls}"><i style="left:${Math.max(0, Math.min(1, f)) * 100}%"></i></div>`;

  function moon(ms) {
    const syn = 29.530588853, f = ((((ms - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % syn) + syn) % syn / syn, lit = (1 - Math.cos(2 * Math.PI * f)) / 2, r = 26, rx = Math.abs(Math.cos(2 * Math.PI * f)) * r, wax = f < 0.5;
    const art = svg(`<circle cx="30" cy="30" r="${r}" fill="#1c2947"/><path d="M30 4A${r} ${r} 0 0 ${wax ? 1 : 0} 30 56A${rx} ${r} 0 0 ${(lit > 0.5) === wax ? 1 : 0} 30 4z" fill="url(#gm)"/>`, "0 0 60 60", "art");
    return { name: t(`m${Math.round(f * 8) % 8}`), lit: Math.round(lit * 100), art };
  }
  function sunArc(wx) {
    const d = wx.daily, rise = +at(d.sunrise[0]), set = +at(d.sunset[0]), now = EZWeather.placeNow(wx), f = (now - rise) / (set - rise), a = Math.PI * (1 - Math.max(0, Math.min(1, f))), len = Math.round((set - rise) / 60000);
    const art = svg(`<path d="M12 52A48 42 0 0 1 108 52" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2" stroke-dasharray="3 5"/><path d="M4 52H116" stroke="rgba(255,255,255,.5)"/>${f >= 0 && f <= 1 ? `<circle cx="${60 + 48 * Math.cos(a)}" cy="${52 - 42 * Math.sin(a)}" r="8" fill="url(#gs)"/>` : ""}`, "0 0 120 60", "art wide");
    const next = now < rise ? ["sunrise", d.sunrise[0]] : now < set ? ["sunset", d.sunset[0]] : ["sunrise", d.sunrise[1]];
    return { art, title: t(next[0]), value: clock(next[1]), note: `${t("daylight")}: ${Math.floor(len / 60)}:${String(len % 60).padStart(2, "0")}` };
  }

  const LOGO = {
    wind: '<path class="sway" d="M4 18h24a6 6 0 1 0-6-6M4 26h34a6 6 0 1 1-6 6M4 34h18a5 5 0 1 1-5 5" fill="none" stroke="#c9f4ff" stroke-width="3.400" stroke-linecap="round"/>',
    feel: '<path d="M19 8a5 5 0 0 1 10 0v19a10 10 0 1 1-10 0z" fill="#fff"/><path d="M24 15v17" stroke="#f04a2e" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="35" r="6.500" fill="#f04a2e"/>',
    sun: SUN, moon: MOON, uv: SUN,
    air: '<path d="M8 32C8 16 22 8 41 8c0 19-8 32-23 32-6 0-10-3-10-8z" fill="#8ff0a8"/><path d="M7 42c6-12 14-19 24-25" stroke="#1d7a4c" stroke-width="3" fill="none" stroke-linecap="round"/>',
    wet: '<path d="M24 5c8 11 13 17 13 25a13 13 0 0 1-26 0c0-8 5-14 13-25z" fill="#8fd8ff"/><path d="M17 30a7 7 0 0 0 6 7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
    press: '<path d="M7 34a17 17 0 1 1 34 0" fill="none" stroke="#dbe6ff" stroke-width="5" stroke-linecap="round"/><g class="needle"><path d="M24 34l8-13" stroke="#ffd34d" stroke-width="4" stroke-linecap="round"/></g><circle cx="24" cy="34" r="4" fill="#fff"/>',
    see: '<path d="M3 24c6-9 13-13 21-13s15 4 21 13c-6 9-13 13-21 13S9 33 3 24z" fill="#fff"/><circle cx="24" cy="24" r="8.500" fill="#2f9bd6"/><circle cx="24" cy="24" r="4" fill="#0b2a4a"/>',
    rain: up("gc") + rain(3),
  };
  function tiles(wx, air, u) {
    const c = wx.current, i0 = startIndex(wx), out = [], add = (tone, title, value, note, art = "") => out.push({ tone, title, value, note, art });
    add("wind", t("wind"), u.speed(c.wind_speed_10m), `${COMPASS[Math.round(c.wind_direction_10m / 45) % 8]}, ${t("gusts")} ${u.speed(c.wind_gusts_10m)}`, svg(`<circle cx="30" cy="30" r="26" fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.5)" stroke-width="2"/><text x="30" y="13" text-anchor="middle" class="lab">N</text><g transform="rotate(${c.wind_direction_10m + 180} 30 30)"><g class="needle"><path d="M30 13l8 15h-5.500v18h-5V28H22z" fill="#ffd34d"/></g></g>`, "0 0 60 60", "art"));
    const diff = c.apparent_temperature - c.temperature_2m;
    add("feel", t("feels"), deg(c.apparent_temperature), t(Math.abs(diff) < 2 ? "sameFeel" : diff < 0 ? "windColder" : "humidWarmer"));
    const sun = sunArc(wx); add("sun", sun.title, sun.value, sun.note, sun.art);
    const m = moon(Date.now()); add("moon", t("moon"), m.name, t("lit", { n: m.lit }), m.art);
    add("uv", t("uv"), String(Math.round(c.uv_index ?? 0)), `${uvWord(c.uv_index ?? 0)}. ${t("today")}: ${t("hi", { v: Math.round(wx.daily.uv_index_max[0] || 0) })}`, meter((c.uv_index ?? 0) / 11, "m-uv"));
    if (air?.us_aqi != null) add("air", t("air"), String(Math.round(air.us_aqi)), t(pick(air.us_aqi, [[50, "good"], [100, "moderate"], [150, "sensitive"], [200, "unhealthy"], [300, "veryUnhealthy"], [9999, "hazardous"]])), meter(air.us_aqi / 300, "m-air"));
    add("wet", t("humidity"), `${Math.round(c.relative_humidity_2m)}%`, `${t("dew")} ${deg(c.dew_point_2m)}`, meter(c.relative_humidity_2m / 100, "m-wet"));
    const was = i0 >= 3 ? wx.hourly.pressure_msl[i0 - 3] : null, move = was == null ? 0 : c.pressure_msl - was;
    add("press", t("pressure"), u.press(c.pressure_msl), t(move > 1 ? "rising" : move < -1 ? "falling" : "steady"));
    add("see", t("visibility"), u.far(c.visibility), t(c.visibility >= 10000 ? "good" : c.visibility >= 4000 ? "moderate" : "low"));
    add("rain", t("steady_rain"), u.rain(wx.daily.precipitation_sum[0] || 0), `${t("today")}. ${dayName(wx.daily.time[1])}: ${u.rain(wx.daily.precipitation_sum[1] || 0)}`);
    $("tiles").replaceChildren(...out.map((x) => {
      const card = make("section", `card tile tone-${x.tone}`), row = make("div", "tile-row"), bar = x.art.includes("meter");
      row.append(make("div", "big", x.value)); if (x.art && !bar) row.insertAdjacentHTML("beforeend", x.art);
      const title = make("h2"); title.innerHTML = svg(LOGO[x.tone], "0 0 48 48", "logo wi"); title.append(make("span", "", x.title)); card.append(title, row); if (bar) card.insertAdjacentHTML("beforeend", x.art); card.append(make("p", "", x.note));
      return card;
    }));
  }

  function render(wx, air, unit, when, onPick) {
    const u = units[(unitNow = unit)];
    summary(wx); sky(wx); hourly(wx); chart(wx); daily(wx, u, onPick); tiles(wx, air, u);
    const time = new Date(when).toLocaleTimeString(EZI18n.locale, { hour: "numeric", minute: "2-digit" });
    $("updated").textContent = `${t("updated", { t: time })}. Open-Meteo, National Weather Service, Wikimedia Commons.`;
  }

  return { render, icon, redrawChart: () => chart(), units, deg, dayName };
})();

window.EZPanels = EZPanels;
