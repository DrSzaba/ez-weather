// Maps raw weather data (Open-Meteo WMO code + context) to one of the 50
// EZ Weather scene IDs, and to a particle-effect descriptor for that scene.
// Severe/hazard scenes (tornado, hurricane, flash flood, dust storm, wildfire,
// blizzard, high winds, extreme heat, black ice/frost) only activate when a
// real signal backs them (an active alert, or a conservative threshold) —
// never from a plain forecast code alone. See scene_manifest.json for intent.

const WMO_BASE = {
  0: "clear", 1: "clear",
  2: "partly_cloudy",
  3: "overcast",
  45: "fog", 48: "fog",
  51: "light_rain", 53: "light_rain", 55: "steady_rain",
  56: "freezing_rain", 57: "freezing_rain",
  61: "light_rain", 63: "steady_rain", 65: "heavy_rain",
  66: "freezing_rain", 67: "sleet",
  71: "snow_flurries", 73: "snow_flurries", 75: "heavy_snow", 77: "snow_flurries",
  80: "light_rain", 81: "steady_rain", 82: "heavy_rain",
  85: "snow_flurries", 86: "heavy_snow",
  95: "thunderstorm",
  96: "hailstorm", 99: "hailstorm",
};

const NO_NIGHT_VARIANT = new Set(["sunrise", "sunset", "rainbow", "poor_air_quality"]);

function sceneId(base, night) {
  if (NO_NIGHT_VARIANT.has(base)) return base;
  return `${base}_${night ? "night" : "day"}`;
}

// Watches are deliberately excluded: they mean a hazard is possible, not present.
const ALERT_PATTERNS = [
  [/tornado warning/i, "tornado"],
  [/(hurricane|tropical storm) warning/i, "hurricane"],
  [/flash flood warning/i, "flash_flood"],
  [/dust storm warning|blowing dust (warning|advisory)/i, "dust_storm"],
  [/^fire warning/i, "wildfire"],
  [/blizzard warning/i, "blizzard"],
  [/ice storm warning/i, "freezing_rain"],
  [/frost advisory|freeze warning/i, "black_ice_frost", (w) => w.tempC <= 0],
  [/(high|extreme) wind warning|wind advisory/i, "high_winds", (w) => w.gustKmh >= 40],
  [/(excessive|extreme) heat warning|heat advisory/i, "extreme_heat", (w) => w.tempC >= 29],
];

const CLOUDY_BASES = new Set(["clear", "partly_cloudy", "overcast"]);

/**
 * @param {object} w
 *   code:number, isDay:boolean, tempC:number, windKmh:number, gustKmh:number,
 *   precipLastHourMm:number, aqiUS:number|null, alerts:string[],
 *   minutesFromSunrise:number|null, minutesFromSunset:number|null
 */
function resolveScene(w) {
  const night = !w.isDay;

  if (w.alerts && w.alerts.length) {
    for (const [re, base, applies] of ALERT_PATTERNS) {
      if (w.alerts.some((a) => re.test(a)) && (!applies || applies(w))) {
        return { id: sceneId(base, night), alertDriven: true, alertBase: base };
      }
    }
  }

  if (typeof w.aqiUS === "number") {
    if (w.aqiUS >= 150) return { id: "poor_air_quality" };
    if (w.aqiUS >= 101) return { id: sceneId("smoke_haze", night) };
  }

  let base = WMO_BASE[w.code] ?? "overcast";

  if (base === "heavy_snow" && w.gustKmh >= 50) base = "blizzard";

  if (CLOUDY_BASES.has(base)) {
    if (w.gustKmh >= 60) base = "high_winds";
    else if (!night && w.tempC >= 38) base = "extreme_heat";
    else if (night && w.tempC >= 29) base = "extreme_heat";
    else if (!night && w.precipLastHourMm > 0.1 && (base === "clear" || base === "partly_cloudy")) {
      return { id: "rainbow" };
    } else if (
      w.minutesFromSunrise !== null && Math.abs(w.minutesFromSunrise) <= 20 &&
      (base === "clear" || base === "partly_cloudy" || base === "overcast")
    ) {
      return { id: "sunrise" };
    } else if (
      w.minutesFromSunset !== null && Math.abs(w.minutesFromSunset) <= 20 &&
      (base === "clear" || base === "partly_cloudy" || base === "overcast")
    ) {
      return { id: "sunset" };
    }
  }

  return { id: sceneId(base, night) };
}

// Particle-effect descriptor per base condition (independent of day/night).
const EFFECTS = {
  clear: { kind: "none" },
  partly_cloudy: { kind: "clouds", count: 4, speed: 0.5 },
  overcast: { kind: "clouds", count: 7, speed: 0.3, dense: true },
  fog: { kind: "haze", bands: 6, speed: 0.25, color: "230,236,240", opacity: 0.5 },
  light_rain: { kind: "rain", count: 70, speed: 7, len: 14, wind: 0.25, splash: false },
  steady_rain: { kind: "rain", count: 150, speed: 10, len: 18, wind: 0.35, splash: true },
  heavy_rain: { kind: "rain", count: 230, speed: 14, len: 24, wind: 0.55, splash: true },
  thunderstorm: { kind: "rain", count: 210, speed: 13, len: 22, wind: 0.45, splash: true, lightning: true },
  hailstorm: { kind: "hail", count: 90, speed: 11, size: 3.5, bounce: true },
  snow_flurries: { kind: "snow", count: 55, speed: 1.1, size: 3, wind: 0.35, accumRate: 0.05 },
  heavy_snow: { kind: "snow", count: 150, speed: 1.9, size: 4, wind: 0.55, accumRate: 0.12 },
  blizzard: { kind: "snow", count: 260, speed: 4.2, size: 3.5, wind: 2.4, accumRate: 0.2, whiteout: true },
  sleet: { kind: "hail", count: 130, speed: 12, size: 2.2, bounce: true, slush: true },
  freezing_rain: { kind: "rain", count: 55, speed: 5, len: 10, wind: 0.15, glaze: true },
  black_ice_frost: { kind: "frost" },
  high_winds: { kind: "wind", leaves: 26, cloudSpeed: 1.8 },
  extreme_heat: { kind: "heat" },
  dust_storm: { kind: "haze", bands: 7, speed: 1.6, color: "196,160,110", opacity: 0.55 },
  flash_flood: { kind: "rain", count: 230, speed: 15, len: 26, wind: 0.5, splash: true },
  tornado: { kind: "tornado" },
  hurricane: { kind: "rain", count: 260, speed: 17, len: 28, wind: 2.8, splash: true },
  wildfire: { kind: "embers", count: 40 },
  smoke_haze: { kind: "haze", bands: 5, speed: 0.4, color: "200,190,180", opacity: 0.45 },
  sunrise: { kind: "clouds", count: 3, speed: 0.2 },
  sunset: { kind: "clouds", count: 3, speed: 0.2 },
  rainbow: { kind: "sparkle", count: 30 },
  poor_air_quality: { kind: "haze", bands: 6, speed: 0.3, color: "180,175,120", opacity: 0.6 },
};

function baseFromSceneId(id) {
  if (NO_NIGHT_VARIANT.has(id)) return id;
  return id.replace(/_day$|_night$/, "");
}

function effectForScene(id) {
  const base = baseFromSceneId(id);
  return EFFECTS[base] || { kind: "none" };
}

function isNightScene(id) {
  return id.endsWith("_night");
}

// Weather too dangerous for birds to be out.
const DANGER = new Set(["tornado", "hurricane", "flash_flood", "wildfire", "dust_storm", "hailstorm"]);
const CLEAR_SKY = new Set(["clear", "partly_cloudy", "sunrise", "sunset", "rainbow", "extreme_heat"]);
const codeBase = (code) => WMO_BASE[code] ?? "overcast";

window.EZConditions = { DANGER, CLEAR_SKY, codeBase, resolveScene, effectForScene, isNightScene, baseFromSceneId };
