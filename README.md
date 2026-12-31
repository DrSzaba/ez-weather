# EZ Weather

A free, open-source weather app with **real-feeling animated weather** — rain
that hits the screen, snow that piles up, wind that bends the
trees — layered over 50 hand-crafted scene illustrations (25 conditions ×
day/night).

No account, no ads, no paywall. Pulls live weather for wherever you are, or
any city you search for.

## Features

- **Automatic location** via browser geolocation, with an IP-based fallback
  if location access is denied.
- **Live weather** from [Open-Meteo](https://open-meteo.com/) — free, no API
  key required. Includes current conditions, 24-hour and 10-day forecasts.
- **Live air quality** (US AQI) layered in for smog/haze scenes.
- **US severe weather alerts** from the National Weather Service
  (api.weather.gov) gate the rarer, more dramatic scenes (tornado, hurricane,
  flash flood, wildfire, dust storm, blizzard, high wind, extreme heat) —
  these never show just from a guess, only from a real active alert or a
  conservative threshold.
- **50 animated scenes**: clear, partly cloudy, overcast, fog, light/steady/
  heavy rain, thunderstorm, hailstorm, snow flurries, heavy snow, blizzard,
  sleet, freezing rain, black ice/frost, high winds, extreme heat, dust
  storm, flash flood, tornado, hurricane, wildfire, smoke/haze, sunrise,
  sunset, rainbow, and poor air quality — each in day and night variants.
- **Canvas particle engine** — rain streaks with splashes, snow with ground
  accumulation, bouncing hail, drifting fog/smoke/dust, a few leaves in autumn only,
  restrained lightning flashes, embers, frost glints, and a decorative
  tornado funnel.
- **Towns all over the world**: type a city with or without its country, in its
  own alphabet, or with a small slip. Uses Open-Meteo and Photon
  (OpenStreetMap) together, both free with no key. A country or US state brings
  up its main cities (places from GeoNames, CC BY 4.0).
- **Saved places**, also in Settings: search any city, tap the star to save it, see each place's
  weather in the list, and choose one that opens first. Kept on the computer.
- **Real pictures of the city on screen**, from Wikipedia and Wikimedia Commons
  (free licenses, no key). Each one is checked against the map, matched to
  morning, day, evening or night, and credited on screen. With no internet the
  painted scene stands still until the connection is back.
- **Living photos**: each city photo gets a new sky and light to match the
  weather and the time of day (morning, day, evening, night), its own trees
  move with the wind, and storms, fog, snow and a tornado are added in the
  scene. Rain and snow land on the glass of the screen, run and melt. Far flocks
  of birds and a high airplane now and then in fair weather. Nobody is drawn in;
  photos listed as pictures of people are skipped.
- **16 languages**, chosen in Settings, with local dates and times and
  right-to-left layout for Arabic and Urdu. Weather alerts stay in English,
  as the National Weather Service writes them.
- **Lightning flashes can be switched off** in Settings.
- **Installable PWA** — "Add to Home Screen" on iOS/Android, works offline
  for the app shell once visited.
- 100% free: no ads, no account, no paywall. A green Donate button (Cash App
  `$Szaba`) is at the bottom of the main page and in Settings.

## Running it locally

No build step — it's plain HTML/CSS/JS.

```powershell
python -m http.server 8743
```

Then open `http://localhost:8743`. Geolocation requires `localhost` or HTTPS.

## Where the data comes from

- Weather, air quality and town search: [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0),
  free for non-commercial use: no ads, no subscriptions, under 10,000 calls a day
- US alerts: National Weather Service
- Towns: [GeoNames](https://www.geonames.org/) (CC BY 4.0) and © OpenStreetMap contributors, through Photon
- Photos: Wikimedia Commons, each credited on screen

## Project structure

```
index.html              App shell
css/styles.css           All styling
js/conditions.js         Weather data -> scene + effect mapping
js/i18n.js               The 16 languages
js/photos.js             City pictures from Wikipedia and Wikimedia Commons
js/street.js             Far flocks of birds
js/live.js               Living photos: new sky, light, wind and weather (WebGL2)
js/particles.js          Weather in front of the picture (rain, snow, wind, etc.)
js/countries.js          Main cities of every country and US state
js/weather.js            Geolocation, Open-Meteo, AQI, NWS alerts
js/panels.js             Hourly, 10-day, chart and tiles
js/app.js                UI wiring, settings, forecast rendering
assets/backgrounds/*.webp  The 50 scene illustrations (optimized WebP)
assets/scene_manifest.json Scene metadata (condition, title, notes)
icons/                    App icons + favicon
manifest.webmanifest      PWA manifest
sw.js                     Service worker (offline app shell + image cache)
```

## How the scene mapping works

See `js/conditions.js`. Normal conditions map straight from the weather
code. The more dramatic scenes (tornado, hurricane, flash flood, dust storm,
wildfire, blizzard, high winds, extreme heat, black ice/frost) only switch on
when backed by a real NWS alert for US locations, or a conservative
threshold (e.g. sustained gusts for "high winds") — matching the original
design brief's rule: *motion is decorative context, never an authoritative
warning.* Outside the US, those scenes simply won't trigger yet since there's
no free universal alerts API — that's a good spot for a future contribution.

## What's not in this build yet

- Minute-by-minute precipitation ("nowcasting")
- Native iOS/Android wrapper (this is a PWA; wrapping it with Capacitor or
  similar is a reasonable next step)

## License

MIT — see `LICENSE`. The 50 background illustrations were generated for this
project; see `assets/scene_manifest.json` for notes on each one.
