const { t } = EZI18n;
const el = (id) => document.getElementById(id);

const state = {
  unit: localStorage.getItem("ez_unit") || "f",
  flashes: localStorage.getItem("ez_flashes") !== "0",
  coords: null, place: null, photos: [], live: null, view: null, showing: null,
};
const preview = { active: false, index: 0 };

const fx = new WeatherFX(el("fx-canvas"), el("flash"));
fx.setFlashesEnabled(state.flashes);
const live = new EZLive.Live(el("live"), el("ghost"));
fx.live = live;
fx.start();

// ---- Background: pictures of the city, slowly moving, a new one every 45 seconds ----
const backdrop = { front: el("bg-a"), back: el("bg-b"), list: [], at: 0, job: 0, timer: null };

function showCredit(info) {
  const credit = el("credit");
  credit.hidden = !info;
  if (info) { credit.href = info.page; credit.textContent = `${t("photo")}: ${info.title.slice(0, 70)}${info.by ? `, ${info.by}` : ""} (${info.license})`; }
}

// The photo that suits this weather best: enough sky to show it, and trees when there is wind to see.
async function bestFirst(list, view) {
  const windy = Math.min(1.2, view.look.wind), pick = list.slice(0, 16), got = [];
  const worth = ({ p, got: g }) => {
    if (!g) return -9;
    const { sky, veg } = g.info, own = p.time === view.phase && view.phase !== "day" ? 0.5 : 0;
    return Math.min(1, sky / 0.3) * 1.2 + Math.min(1, veg / 0.22) * (0.35 + windy) + own + (p.named ? 0.35 : 0) + p.score * 0.05 - (sky < 0.06 ? 1 : 0) - (g.info.tint < 0.035 ? 1.5 : 0) - Math.min(1, g.info.doubt * 9) - (own ? 0 : Math.min(1.4, g.info.glare * 2)) - (own ? 0 : Math.min(1.4, Math.max(0, g.info.faint - 0.065) * 24));
  };
  // Four at a time. Start once a good one is here, and give a slow connection longer to find it.
  await new Promise((done) => {
    let next = 0, open = 4, patient = false;
    const check = () => { if (patient && got.some((x) => x.got && worth(x) >= 1)) done(); };
    const work = async () => {
      while (next < pick.length) { const p = pick[next++], g = await EZLive.open(p.url); if (!g) p.fails = (p.fails || 0) + 1; got.push({ p, got: g }); check(); }
      if (!--open) done();
    };
    for (let n = 0; n < 4; n++) work();
    setTimeout(() => { patient = true; check(); }, 2500); setTimeout(done, 12000);
  });
  // Photos still on their way, or refused, are looked at again at the next change.
  view.late = pick.filter((p) => !got.some((x) => x.p === p && x.got) && !(p.fails > 2)); view.sorted = !view.late.length;
  const order = got.filter((x) => x.got).sort((a, b) => worth(b) - worth(a)), top = order.length ? worth(order[0]) : 0;
  // Photos that hide the weather are left out when better ones are there.
  return order.filter((x, i) => i < 1 || worth(x) > top * 0.55).map((x) => x.p);
}

async function putLive(p, view) {
  const job = ++backdrop.job, got = await EZLive.open(p.url);
  if (!got || job !== backdrop.job) return !!got;
  live.show(got.img, got.info, view.lookFor(p));
  el("scene").dataset.live = "1";
  fx.setPicture(got.img); showCredit(p);
  return true;
}

function putPicture(url, info, moving) {
  const job = ++backdrop.job, img = new Image();
  return new Promise((done) => {
    img.onerror = () => done(false);
    img.onload = () => {
      if (job !== backdrop.job) return done(true);
      const { front, back } = backdrop, first = !front.style.backgroundImage;
      back.style.transition = first ? "none" : "";
      back.style.backgroundImage = `url("${url}")`;
      back.dataset.dark = info && info.time === "night" ? "1" : "";
      back.dataset.kind = info ? "photo" : "scene";
      back.style.animation = "none"; void back.offsetWidth;
      back.style.animation = moving ? `drift${(Math.random() * 4) | 0} 60s ease-in-out infinite alternate` : "";
      back.style.opacity = "1"; front.style.opacity = "0";
      backdrop.front = back; backdrop.back = front;
      if (live.gl) live.hide();
      delete el("scene").dataset.live;
      fx.setPicture(img); showCredit(info);
      done(true);
    };
    img.src = url;
  });
}

async function nextPicture() {
  clearTimeout(backdrop.timer);
  const view = state.showing;
  if (!view) return;
  // A new city never waits under the last city's picture.
  if (backdrop.stale) { backdrop.stale = false; await putPicture(`assets/backgrounds/${view.id}.webp`, null, true); if (view !== state.showing) return; }
  if (navigator.onLine) {
    if (live.gl && !view.sorted) {
      view.sorted = true;
      const best = await bestFirst(backdrop.list, view);
      if (view !== state.showing) return;
      if (best.length) { backdrop.list = [...best, ...view.late]; backdrop.at = 0; }
    }
    for (let tries = 0; tries < Math.min(4, backdrop.list.length); tries++) {
      const p = backdrop.list[backdrop.at++ % backdrop.list.length];
      if (await (live.gl ? putLive(p, view) : putPicture(p.url, p, true))) { backdrop.timer = setTimeout(nextPicture, 45000); return; }
      if (view !== state.showing) return;
    }
  }
  // No internet, or no pictures for this place: the painted scene stands still until we are back online.
  await putPicture(`assets/backgrounds/${view.id}.webp`, null, navigator.onLine);
}

function show(view) {
  const same = state.showing && state.showing.key === view.key;
  state.showing = view;
  if (same) return;
  const base = EZConditions.baseFromSceneId(view.id), effect = EZConditions.effectForScene(view.id), wet = ["rain", "hail"].includes(effect.kind), snowy = effect.kind === "snow";
  const env = {
    phase: view.phase, feelsC: view.feelsC, windKmh: Math.max(view.windKmh, base === "high_winds" ? 45 : base === "hurricane" ? 80 : base === "blizzard" ? 48 : 0),
    wet, snowy, heavy: ["heavy_rain", "thunderstorm", "flash_flood", "hurricane", "heavy_snow", "blizzard", "sleet"].includes(base),
    danger: EZConditions.DANGER.has(base), sunny: EZConditions.CLEAR_SKY.has(base), lat: state.coords?.lat ?? 40, month: view.month ?? new Date().getMonth(),
  };
  view.lookFor = (p) => EZLive.lookOf(base, view.phase, env.windKmh, p.time === view.phase && (view.phase !== "day"));
  view.look = EZLive.lookOf(base, view.phase, env.windKmh, false);
  const scene = el("scene");
  scene.dataset.phase = view.phase;
  scene.dataset.sky = env.sunny ? "clear" : snowy ? "snow" : env.heavy ? "storm" : wet ? "rain" : ["fog", "smoke_haze", "poor_air_quality", "dust_storm"].includes(base) ? "haze" : "cloud";
  document.body.dataset.tone = view.phase === "night" ? "night" : scene.dataset.sky === "clear" && view.phase !== "day" ? view.phase : scene.dataset.sky;
  fx.setScene(effect, view.phase === "night", env);
  backdrop.list = EZPhotos.choose(state.photos, view.phase, snowy);
  backdrop.at = 0;
  nextPicture();
}

const toC = (v) => (state.unit === "f" ? (v - 32) / 1.8 : v);

function phaseOf(ctx) {
  const up = ctx.minutesFromSunrise, down = ctx.minutesFromSunset;
  if (up !== null && up > -35 && up < 170) return "morning";
  if (down !== null && down > -80 && down < 35) return "evening";
  return ctx.isDay ? "day" : "night";
}

function liveView() {
  const { ctx } = state.live, id = EZConditions.resolveScene(ctx).id, phase = phaseOf(ctx);
  return { key: `live-${id}-${phase}-${Math.round(ctx.windKmh / 8)}-${Math.round(toC(ctx.feelsLike) / 4)}-${state.photos.length}-${navigator.onLine}`, id, phase, feelsC: toC(ctx.feelsLike), windKmh: ctx.windKmh };
}

// Looking at another day turns the big picture into that day's weather.
function dayView(i) {
  const d = state.live.wx.daily, base = EZConditions.codeBase(d.weather_code[i]);
  return { key: `day-${i}-${state.photos.length}-${navigator.onLine}`, id: `${base}_day`, phase: "day", feelsC: toC(d.apparent_temperature_max[i]), windKmh: (d.wind_speed_10m_max[i] || 0) * 0.8, month: +d.time[i].slice(5, 7) - 1 };
}

function refreshView() {
  if (!state.live || preview.active) return;
  show(state.view ? dayView(state.view) : liveView());
}

function selectDay(i) {
  state.view = i || null;
  renderNow(); refreshView();
}

function renderNow() {
  if (!state.live) return;
  const { ctx, wx } = state.live, deg = EZPanels.deg, u = EZPanels.units[state.unit], d = wx.daily, i = state.view;
  el("loc-name").textContent = state.place.city;
  el("loc-sub").textContent = [state.place.region, state.place.country].filter(Boolean).join(", ");
  const base = i ? EZConditions.codeBase(d.weather_code[i]) : EZConditions.baseFromSceneId(EZConditions.resolveScene(ctx).id);
  el("now-temp").textContent = deg(i ? d.temperature_2m_max[i] : ctx.tempDisplay);
  el("now-cond").textContent = i ? `${EZPanels.dayName(d.time[i], "long")}: ${t(base)}` : t(base);
  el("now-hilo").textContent = `${t("hi", { v: deg(d.temperature_2m_max[i || 0]) })}  ${t("lo", { v: deg(d.temperature_2m_min[i || 0]) })}`;
  el("now-meta").textContent = `${t("feels")} ${deg(i ? d.apparent_temperature_max[i] : ctx.feelsLike)} · ${t("wind")} ${u.speed(i ? d.wind_speed_10m_max[i] : ctx.windKmh)}`;
  document.title = `${deg(ctx.tempDisplay)} ${state.place.city} | EZ Weather`;
}

function renderAlert(alerts) {
  const banner = el("alert-banner");
  const isWarning = (a) => /warning/i.test(a.event);
  // Life-threatening warnings open in full; cold, frost, fog and the like stay a small tag.
  const isSevere = (a) => isWarning(a) &&
    (/^extreme$/i.test(a.severity || "") ||
      /tornado|hurricane|typhoon|tropical storm|storm surge|tsunami|flash flood|severe thunderstorm|extreme wind|fire warning|blizzard|ice storm|snow squall/i.test(a.event)) &&
    !/freeze|frost/i.test(a.event);
  const top = alerts.find(isSevere) || alerts.find(isWarning) || alerts[0];
  banner.classList.toggle("show", !!top);
  if (!top) return;
  const severe = isSevere(top);
  banner.classList.toggle("warning", isWarning(top));
  banner.classList.toggle("open", severe);
  banner.setAttribute("aria-expanded", String(severe));
  el("alert-title").textContent = top.event;
  el("alert-detail").textContent = top.headline || "";
}

function render() {
  if (!state.live) return;
  renderNow();
  renderAlert(state.live.alerts);
  EZPanels.render(state.live.wx, state.live.air, state.unit, state.live.at, selectDay);
  refreshView();
}

const LAST = "ez_last_forecast";
const same = (a, b) => a && b && a.lat === b.lat && a.lon === b.lon;

async function loadWeather(coords, place) {
  const unit = state.unit;
  if (!state.live) el("loading").classList.remove("hide");
  el("error-state").classList.add("hide");
  let live = null, offline = false;
  try {
    const [{ wx, aqiUS, air }, alerts] = await Promise.all([
      EZWeather.fetchWeather(coords.lat, coords.lon, unit),
      EZWeather.fetchUSAlerts(coords.lat, coords.lon),
    ]);
    live = { wx, aqiUS, air, alerts, at: Date.now() };
    try { localStorage.setItem(LAST, JSON.stringify({ ...live, alerts: [], coords, place, unit })); } catch (e) { /* storage full */ }
  } catch (e) {
    console.warn("Forecast unavailable", e);
    offline = true;
    if (state.live && same(state.coords, coords)) live = state.live;
    else {
      try { const old = JSON.parse(localStorage.getItem(LAST)); if (old && same(old.coords, coords)) { live = { ...old, alerts: [] }; state.unit = old.unit; setUnitUI(); } } catch (e2) { /* nothing saved */ }
    }
  }
  if (!same(state.coords, coords) || (!offline && unit !== state.unit)) return; // the person moved on while this was loading
  el("loading").classList.add("hide");
  if (!live) { el("error-msg").textContent = t("errLoad"); el("error-state").classList.remove("hide"); return; }
  live.ctx = EZWeather.buildContext(live.wx, live.aqiUS, live.alerts);
  state.live = live;
  el("offline-note").hidden = !offline;
  render();
}

async function loadPhotos(coords, place) {
  const use = (list) => { if (same(state.coords, coords)) { state.photos = list; refreshView(); } };
  use(navigator.onLine ? await EZPhotos.forPlace(coords, place, use) : []);
}

let refreshTimer;
async function init(coords, place) {
  if (!coords) {
    el("loading").classList.remove("hide");
    const pos = await EZWeather.getPosition();
    if (!pos) {
      el("loading").classList.add("hide");
      el("error-msg").textContent = t("errLoc");
      el("error-state").classList.remove("hide");
      return;
    }
    coords = { lat: pos.lat, lon: pos.lon };
    place = pos.city ? { city: pos.city, region: pos.region || "", country: pos.country || "" } : await EZWeather.reverseGeocode(pos.lat, pos.lon);
  }
  Object.assign(state, { coords, place, photos: [], view: null, live: null, showing: null });
  backdrop.stale = true;
  localStorage.setItem("ez_last_place", JSON.stringify({ coords, place }));
  renderStar();
  el("ui").scrollTop = 0;
  clearInterval(refreshTimer);
  refreshTimer = setInterval(() => loadWeather(state.coords, state.place), 10 * 60 * 1000);
  await Promise.all([loadWeather(coords, place), loadPhotos(coords, place)]);
}

window.addEventListener("online", () => { if (state.coords) { loadWeather(state.coords, state.place); loadPhotos(state.coords, state.place); } else init(); });
window.addEventListener("offline", () => { el("offline-note").hidden = false; refreshView(); });
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && state.live && Date.now() - state.live.at > 10 * 60 * 1000) loadWeather(state.coords, state.place);
});

el("alert-banner").addEventListener("click", () => {
  const open = el("alert-banner").classList.toggle("open");
  el("alert-banner").setAttribute("aria-expanded", String(open));
});

// Rain and snow land above the first card on a phone, and along the bottom of the window on a computer.
const wide = window.matchMedia("(min-width: 1000px)");
function fit() { live.covered = wide.matches && !preview.active ? 500 : 0; fx.setFooter(wide.matches || preview.active ? 0 : 150); }
wide.addEventListener("change", fit); fit();

function dimForScroll() {
  const f = Math.min(1, el("ui").scrollTop / (window.innerHeight * 0.6));
  el("dim").style.opacity = preview.active || wide.matches ? 0 : (f * 0.3).toFixed(3);
}
el("ui").addEventListener("scroll", dimForScroll, { passive: true });
let chartResize;
window.addEventListener("resize", () => { clearTimeout(chartResize); chartResize = setTimeout(EZPanels.redrawChart, 150); });

// ---- All weather: pick any of the 50 pictures and watch it move ----
const SINGLE_SCENES = ["sunrise", "sunset", "rainbow", "poor_air_quality"];
const ALL_SCENES = ("clear partly_cloudy overcast fog light_rain steady_rain heavy_rain thunderstorm hailstorm snow_flurries heavy_snow blizzard sleet freezing_rain black_ice_frost high_winds extreme_heat dust_storm flash_flood tornado hurricane wildfire smoke_haze sunrise sunset rainbow poor_air_quality").split(" ")
  .flatMap((b) => (SINGLE_SCENES.includes(b) ? [b] : [`${b}_day`, `${b}_night`]));

function sceneName(id) {
  const name = t(EZConditions.baseFromSceneId(id));
  return EZConditions.isNightScene(id) ? `${name} (${t("night")})` : name;
}

function previewGo(index) {
  preview.index = (index + ALL_SCENES.length) % ALL_SCENES.length;
  const id = ALL_SCENES[preview.index], base = EZConditions.baseFromSceneId(id), strip = el("strip");
  el("preview-title").textContent = sceneName(id);
  strip.querySelector("[aria-current]")?.removeAttribute("aria-current");
  const thumb = strip.children[preview.index];
  thumb.setAttribute("aria-current", "true");
  strip.scrollTo({ left: thumb.offsetLeft - strip.clientWidth / 2 + thumb.clientWidth / 2, behavior: "smooth" });
  const cold = /snow|blizzard|sleet|ice|freezing/.test(base), hot = base === "extreme_heat";
  show({ key: `preview-${id}`, id, phase: EZConditions.isNightScene(id) ? "night" : base === "sunrise" ? "morning" : base === "sunset" ? "evening" : "day", feelsC: cold ? -6 : hot ? 38 : 19, windKmh: base === "clear" ? 9 : 14 });
}

function previewOpen(on) {
  preview.active = on;
  el("preview").hidden = !on;
  el("ui").hidden = on;
  document.body.classList.toggle("previewing", on);
  fit(); fx.resize();
  if (on) {
    const strip = el("strip");
    if (!strip.childElementCount) ALL_SCENES.forEach((id, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "thumb";
      b.style.backgroundImage = `url('assets/thumbs/${id}.webp')`;
      b.addEventListener("click", () => previewGo(i));
      strip.append(b);
    });
    [...strip.children].forEach((b, i) => { b.title = sceneName(ALL_SCENES[i]); b.setAttribute("aria-label", b.title); });
    previewGo(Math.max(0, ALL_SCENES.indexOf(state.showing?.id)));
  } else { state.showing = null; refreshView(); }
  dimForScroll();
}
el("preview-open").addEventListener("click", () => previewOpen(true));
el("preview-close").addEventListener("click", () => previewOpen(false));
el("strip").addEventListener("wheel", (e) => {
  if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
  e.preventDefault(); el("strip").scrollLeft += e.deltaY;
}, { passive: false });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const open = document.querySelectorAll(".sheet-backdrop.show");
    if (open.length) open.forEach((n) => n.classList.remove("show"));
    else if (preview.active) previewOpen(false);
  }
  if (!preview.active) return;
  if (e.key === "ArrowLeft") previewGo(preview.index - 1);
  if (e.key === "ArrowRight") previewGo(preview.index + 1);
});

// ---- Settings ----
function sheet(id, opener, closer, before) {
  const node = el(id), open = () => { before?.(); node.classList.add("show"); }, close = () => node.classList.remove("show");
  el(opener).addEventListener("click", open); el(closer).addEventListener("click", close);
  node.addEventListener("click", (e) => { if (e.target === node) close(); });
  return { open, close };
}
// The city search and saved places sit in Settings too: one set of controls, shown in whichever is open.
const settings = sheet("settings-sheet", "settings-btn", "settings-close", () => { el("settings-places").append(el("place-picker")); renderSaved(); loadGlances(); });

function setUnitUI() { for (const u of ["f", "c"]) { el(`unit-${u}`).classList.toggle("active", state.unit === u); el(`unit-${u}`).setAttribute("aria-pressed", state.unit === u); } }
setUnitUI();
for (const u of ["f", "c"]) el(`unit-${u}`).addEventListener("click", () => {
  if (state.unit === u) return;
  state.unit = u; localStorage.setItem("ez_unit", u); setUnitUI();
  if (state.coords) loadWeather(state.coords, state.place);
});

el("flash-toggle").checked = state.flashes;
el("flash-toggle").addEventListener("change", (e) => {
  state.flashes = e.target.checked;
  localStorage.setItem("ez_flashes", state.flashes ? "1" : "0");
  fx.setFlashesEnabled(state.flashes);
});

for (const [code, name] of EZI18n.LANGS) el("lang-select").add(new Option(name, code, false, code === EZI18n.lang));
el("lang-select").addEventListener("change", (e) => { EZI18n.set(e.target.value); render(); renderSaved(); });

// ---- Places: saved on this computer, one can be set to open first ----
const places = sheet("location-sheet", "loc-open-btn", "location-close", () => { el("location-close").before(el("place-picker")); renderSaved(); loadGlances(); });
function stored(key, empty) { try { return JSON.parse(localStorage.getItem(key)) || empty; } catch (e) { return empty; } }
function store(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage full */ } }
const savedPlaces = () => stored("ez_places", []);
const homePlace = () => stored("ez_home", null);
const isSaved = (p) => savedPlaces().some((q) => same(q, p));
const herePlace = () => state.coords && state.place && { ...state.coords, city: state.place.city, region: state.place.region || "", country: state.place.country || "" };
const STAR = el("star-btn").innerHTML;
const HOME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 11.5 12 4l8.5 7.5M6 9.8V20h12V9.8"/></svg>';
const glances = new Map(); // weather seen in the list, by place
const glanceKey = (p) => `${p.lat},${p.lon},${state.unit}`;

function toggleSaved(p) {
  if (isSaved(p)) {
    store("ez_places", savedPlaces().filter((q) => !same(q, p)));
    if (same(homePlace(), p)) localStorage.removeItem("ez_home");
  } else store("ez_places", [...savedPlaces(), { lat: p.lat, lon: p.lon, city: p.city, region: p.region, country: p.country }]);
  renderStar(); renderSaved(); loadGlances();
}

function renderStar() {
  const p = herePlace();
  el("star-btn").hidden = !p;
  if (p) el("star-btn").setAttribute("aria-pressed", String(isSaved(p)));
}

function roundButton(svg, label, pressed, onClick) {
  const b = document.createElement("button");
  b.type = "button"; b.className = "round"; b.innerHTML = svg; b.title = label;
  b.setAttribute("aria-label", label); b.setAttribute("aria-pressed", String(pressed));
  b.addEventListener("click", onClick);
  return b;
}

function placeButton(p, note) {
  const b = document.createElement("button"), text = document.createElement("span"), sub = document.createElement("span");
  b.type = "button"; b.className = "search-result";
  sub.className = "sub"; sub.textContent = [note, [p.region, p.country].filter(Boolean).join(", ")].filter(Boolean).join(" · ");
  text.className = "name"; text.append(p.city, sub); b.append(text);
  b.addEventListener("click", () => {
    el("search-input").value = ""; el("search-results").replaceChildren(); places.close(); settings.close();
    init({ lat: p.lat, lon: p.lon }, { city: p.city, region: p.region, country: p.country });
  });
  return b;
}

function placeRow(p, saved) {
  const row = document.createElement("div"), home = same(homePlace(), p), open = placeButton(p, saved && home ? t("opensFirst") : ""), g = glances.get(glanceKey(p));
  row.className = "saved-row";
  if (saved && g) {
    const ic = document.createElement("span"), temp = document.createElement("span"), range = document.createElement("small");
    ic.className = "glance-icon"; ic.innerHTML = EZPanels.icon(g.code, g.isDay); ic.title = t(EZConditions.codeBase(g.code));
    temp.className = "glance-temp"; range.textContent = `${EZPanels.deg(g.hi)} / ${EZPanels.deg(g.lo)}`; temp.append(EZPanels.deg(g.temp), range);
    open.prepend(ic); open.append(temp);
  }
  row.append(open);
  if (saved) row.append(roundButton(HOME, `${t("openFirst")}: ${p.city}`, home, () => { if (home) localStorage.removeItem("ez_home"); else store("ez_home", p); renderSaved(); }));
  const on = isSaved(p), star = roundButton(STAR, `${t(on ? "remove" : "savePlace")}: ${p.city}`, on, () => {
    toggleSaved(p);
    if (!saved) star.replaceWith(placeRow(p, false).lastElementChild);
  });
  star.classList.add("star"); row.append(star);
  return row;
}

function renderSaved() {
  const list = savedPlaces();
  el("saved-hint").hidden = list.length > 0;
  el("saved-places").replaceChildren(...list.map((p) => placeRow(p, true)));
}

async function loadGlances() {
  const need = savedPlaces().filter((p) => !(Date.now() - glances.get(glanceKey(p))?.at < 10 * 60 * 1000)), keys = need.map(glanceKey);
  if (!need.length || !navigator.onLine) return;
  try {
    const got = await EZWeather.fetchGlance(need, state.unit);
    got.forEach((g, i) => glances.set(keys[i], { ...g, at: Date.now() }));
    renderSaved();
  } catch (e) { /* the list still works without the weather beside it */ }
}
el("star-btn").addEventListener("click", () => { const p = herePlace(); if (p) toggleSaved(p); });
el("use-location-btn").addEventListener("click", () => { places.close(); settings.close(); init(); });

let searchDebounce, searchJob = 0;
const searchNote = (text) => { el("search-note").textContent = text; el("search-note").hidden = !text; };
el("search-input").addEventListener("input", (e) => {
  clearTimeout(searchDebounce);
  const q = e.target.value.trim(), results = el("search-results"), job = ++searchJob;
  // Names in Chinese or Japanese can be a single character long.
  if (q.length < 2 && !/[^\u0000-\u024f]/.test(q)) { results.replaceChildren(); searchNote(""); return; }
  searchDebounce = setTimeout(async () => {
    let list = [], failed = false;
    try { list = await EZWeather.searchCity(q); } catch (err) { failed = true; }
    if (job !== searchJob) return;
    results.replaceChildren(...list.map((r) => placeRow(r, false)));
    searchNote(list.length ? "" : t(failed ? "errLoad" : "noCity"));
  }, 350);
});
el("search-input").addEventListener("keydown", (e) => { if (e.key === "Enter") el("search-results").querySelector(".search-result")?.click(); });

el("retry-btn").addEventListener("click", () => init(state.coords, state.place));
el("error-search-btn").addEventListener("click", places.open);

// ---- Start ----
EZI18n.apply();
el("loc-name").textContent = t("finding");
renderStar();
(function boot() {
  const home = homePlace();
  if (home) { init({ lat: home.lat, lon: home.lon }, { city: home.city, region: home.region, country: home.country }); return; }
  try {
    const { coords, place } = JSON.parse(localStorage.getItem("ez_last_place"));
    if (coords && place) { init(coords, place); return; }
  } catch (e) { /* first visit */ }
  init();
})();

if ("serviceWorker" in navigator && location.protocol !== "file:") window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
