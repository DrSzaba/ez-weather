// Real pictures of the city on screen, from Wikipedia and Wikimedia Commons (free, no key).
// Only freely licensed photos are used, and the photographer is credited on screen.

const EZPhotos = (() => {
  const WIKI = "https://en.wikipedia.org/w/api.php", COMMONS = "https://commons.wikimedia.org/w/api.php";
  const KEEP_MS = 7 * 24 * 3600 * 1000;

  const GOOD = [
    [/skyline|cityscape|panorama|\bpano\b|aerial/i, 6], [/downtown|old town|historic district|waterfront|riverfront|harbou?r/i, 5], [/marina/i, 2],
    [/beach|coast|island|lighthouse|bridge|mountain|falls/i, 6], [/river|lake|canal|\bbay\b|marsh/i, 4],
    [/park|garden|square|plaza|street|avenue|boulevard|\boaks?\b|fountain|market|\bview\b/i, 3],
    [/cathedral|church|mosque|temple|castle|palace|tower|theat(re|er)|city hall|courthouse|capitol|opera/i, 2],
  ];
  // A time of day is welcome, but does not by itself make it a picture of the place.
  const HOUR = /sunrise|sunset|morning|evening|dusk|dawn|\bnight\b/i;
  // Listed on Commons as a picture of people, or as an old or colourless one.
  const UNFIT = /\b(people|persons?|children|girls?|boys?|women|men|portraits?|swimmers|bathers|swimming|birds|aves|animals|mammals|insects|reptiles|fauna|flora|crowds?|pedestrians|tourists|vendors)\b/i, AGED = /black[- ]and[- ]white|monochrome|b&w|postcards?|colou?ri[sz]ed|historical images|in the 19\d0s|\b(18\d\d|19[0-7]\d) in /i;
  // Prize-winning photos of anything at all turn up: only views of a place count, never a species or a face.
  const SCENE = /\b(buildings?|architecture|streets?|squares|skylines?|cityscapes?|landscapes?|views?|parks|beach(es)?|coasts?|bays|rivers|lakes|mountains|hills|valleys|waterfalls|bridges|church(es)?|mosques?|temples?|castles?|palaces?|towers?|harbou?rs|houses|gardens)\b/i;
  const SPECIES = /\([A-Z][a-z]+ [a-z]{4,}\b|gazelle|antelope|warbler|peacock|hummingbird|buffalo|hippo|cheetah|baboon|wildlife/;
  const CREATURE = /\b(frogs?|toads?|birds?|heron|egret|eagle|owl|gull|pigeon|duck|geese|goose|snakes?|lizards?|gecko|turtles?|crocodile|alligator|insects?|butterfl(y|ies)|moths?|spiders?|beetles?|bees?|dragonfl(y|ies)|fish|sharks?|whales?|dolphins?|dogs?|cats?|horses?|cows?|cattle|goats?|monkeys?|elephants?|lions?|tigers?|leopards?|zebras?|giraffes?|rhinos?|squirrels?|bats?|rats?|crabs?|snails?|flowers?|blossoms?|orchids?|mushrooms?|fungus|leaf|leaves|specimen|fossils?|skulls?|cars?|taxi|truck|motorcycle|bicycle|ship|ferry|aircraft|airplane|boeing|airbus|airlines|farm stand|menu|book|document|coins?|stamps?|dress|costume|dancers?|singer|band|selfie|wedding|priest|monk|workers?|vendors?|seller)\b/i;
  const BAD = /\b(maps?|locator|logo|seal|flag|coat of arms|diagram|chart|plaque|marker|sign|signage|portrait|mayor|president|police|sheriff|fire department|ambulance|hospital|health system|school|academy|gymnasium|college|university|campus|high school|prison|jail|station|airport|terminal|bus|train|locomotive|metro|subway|\bcta\b|pizza|food|kitchen|dish|restaurant|interior|inside|museum|painting|engraving|lithograph|postcard|currier|sentinel|satellite|landsat|nasa|marathon|parade|protest|rally|riot|fire of|in flames|flood|wreck|crash|ruins|war|army|navy|soldier|memorial|cemetery|grave|statue|bust|team|stadium|player|game|concert|festival|crowd|people|lady|man|woman|children|family|homeless|slum|construction|demolition|parking|store|mall|factory|refinery|habs|cornerstone|corner stones|building name)\b/i;
  const ROAD = /^(iss|sts)[\s-]?\d|from space|view of earth|\bi-?\d{1,3}(nb|sb|eb|wb)?\b|[nsew]b\b|interstate|highway|freeway|\broute \d|stairs|entry ?way|entrance|plantation/i;
  const OLD = /\b(1[5-9]\d\d|19[0-9]0s|19\d\d|c\.? ?19)\b/;
  const NIGHT = /\bnight\b|nocturn|after dark|by night/i, DAWN = /sunrise|dawn|morning/i, DUSK = /sunset|dusk|twilight|evening/i, SNOWY = /snow|winter|blizzard/i;

  // The picture library asks apps to take turns: three questions at a time, and when it says
  // "too busy" or "too many", wait and ask again. Questions never answered are counted in `missed`.
  let running = 0, missed = 0, holdUntil = 0;
  const waiting = [], sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
  async function api(base, params) {
    const url = `${base}?${new URLSearchParams({ action: "query", format: "json", formatversion: "2", origin: "*", ...params })}`;
    if (running >= 3) await new Promise((go) => waiting.push(go)); else running++;
    try {
      for (let i = 0; i < 5; i++) {
        if (holdUntil > Date.now()) await sleep(holdUntil - Date.now());
        const r = await fetch(url, i ? { cache: "reload" } : {}).catch(() => null);
        if (r?.ok) {
          const j = await r.json().catch(() => null);
          // A busy spell can also look like an empty answer: ask once more before believing it.
          if (j && !j.error && (j.query || i)) return j.query || {};
          if (j && !/busy|ratelimited|maxlag/.test(j.error.code)) return {};
        }
        if (r?.status === 429) holdUntil = Date.now() + Math.min(40, +r.headers.get("retry-after") || 10 * (i + 1)) * 1000;
        else await sleep(1500 * (i + 1));
      }
      missed++;
      return {};
    } finally { if (waiting.length) waiting.shift()(); else running--; }
  }

  const INFO = { prop: "imageinfo|coordinates", colimit: "max", coprimary: "all", iiprop: "url|size|mime|extmetadata", iiurlwidth: "1920", iiextmetadatafilter: "LicenseShortName|Artist|Categories|ImageDescription|Assessments" };
  const plain = (html) => { const d = new DOMParser().parseFromString(html || "", "text/html"); return d.body.textContent.replace(/\s+/g, " ").trim(); };

  function toPhoto(p, bonus) {
    const i = p.imageinfo?.[0];
    if (!i || i.mime !== "image/jpeg" || i.width < 1400) return null;
    const shape = i.width / i.height;
    if (shape < 1.15 || shape > 2.7) return null;
    const title = p.title.replace(/^File:/, "").replace(/\.\w+$/, "").replace(/_/g, " ");
    if (BAD.test(title) || CREATURE.test(title) || SPECIES.test(title) || OLD.test(title) || ROAD.test(title)) return null;
    const license = plain(i.extmetadata?.LicenseShortName?.value);
    if (!/^(cc|public domain|pd|no restrictions)/i.test(license)) return null;
    const kinds = i.extmetadata?.Categories?.value || "", told = plain(i.extmetadata?.ImageDescription?.value);
    if (UNFIT.test(kinds) || AGED.test(`${title} ${kinds} ${told}`)) return null;
    let score = bonus;
    for (const [re, n] of GOOD) if (re.test(title)) score += n;
    const view = score > bonus || SCENE.test(kinds);
    if (!view) return null;
    const prize = i.extmetadata?.Assessments?.value || "";
    if (/featured/.test(prize)) score += 5; else if (/quality/.test(prize)) score += 3;
    if (score < 2) return null;
    if (HOUR.test(title)) score += 3;
    const about = `${title} ${kinds} ${told}`;
    return {
      about, url: i.thumburl || i.url, page: i.descriptionurl, title, license, score,
      by: plain(i.extmetadata?.Artist?.value).slice(0, 60),
      time: NIGHT.test(title) ? "night" : DUSK.test(title) ? "evening" : DAWN.test(title) ? "morning" : "day",
      snow: SNOWY.test(title), at: p.coordinates?.[0] ? { lat: p.coordinates[0].lat, lon: p.coordinates[0].lon } : null,
    };
  }

  function km(a, b) {
    const r = Math.PI / 180, x = (b.lon - a.lon) * r * Math.cos(((a.lat + b.lat) / 2) * r), y = (b.lat - a.lat) * r;
    return Math.hypot(x, y) * 6371;
  }

  // The Wikipedia article for this place, checked against the map so we never show the wrong Springfield.
  async function article(titles, coords, within) {
    const q = await api(WIKI, { titles: titles.join("|"), prop: "coordinates", redirects: "1" });
    const pages = (q.pages || []).filter((p) => !p.missing && p.coordinates?.[0]);
    const near = pages.map((p) => ({ title: p.title, d: km(coords, p.coordinates[0]) })).filter((p) => p.d < within);
    return near.sort((a, b) => a.d - b.d)[0]?.title || null;
  }

  async function fromArticle(title, bonus) {
    const q = await api(WIKI, { titles: title, generator: "images", gimlimit: "80", ...INFO });
    return (q.pages || []).map((p) => toPhoto(p, bonus)).filter(Boolean);
  }

  // A search can turn up a park in Berlin for a town in Georgia. A picture only counts when its
  // map position is close by, or when its title names the city and its title, description or categories name the state or country.
  const has = (title, word) => !!word && title.toLowerCase().includes(word.toLowerCase());
  async function fromSearch(words, bonus, coords, place) {
    const q = await api(COMMONS, { generator: "search", gsrnamespace: "6", gsrlimit: "30", gsrsearch: `filetype:bitmap filew:>1600 ${words}`, ...INFO });
    return (q.pages || []).map((p) => toPhoto(p, bonus)).filter((p) => p && (p.at ? km(coords, p.at) < (place.within || 45) : place.within ? has(p.about, `in ${place.city}`) || has(p.about, `of ${place.city}`) : has(p.title, place.city) && ((place.region !== place.city && has(p.about, place.region)) || has(p.about, place.country))));
  }

  // Large pictures taken within so many km of a point, whatever they are called.
  const VIEWS = "(skyline OR downtown OR view OR street OR park OR square OR harbour OR beach OR river OR lake OR bridge OR church OR building OR panorama)";
  async function fromMap(at, within, words, bonus) {
    const q = await api(COMMONS, { generator: "search", gsrnamespace: "6", gsrlimit: "50", gsrsearch: `filetype:bitmap filew:>1600 nearcoord:${within}km,${at.lat.toFixed(3)},${at.lon.toFixed(3)} ${words}`, ...INFO });
    return (q.pages || []).map((p) => toPhoto(p, bonus)).filter(Boolean);
  }

  const ranked = (found) => [...found.values()].sort((a, b) => b.score - a.score).slice(0, 24).map(({ at, about, ...p }) => p);

  async function collect(coords, place, found) {
    const { city, region, country } = place;
    // One picture per series: "Sunrise 1", "Sunrise 2" and "Sunrise 3" count as the same one.
    const series = (p) => p.title.toLowerCase().replace(/[^\p{L}]+/gu, " ").trim().slice(0, 34);
    const add = (list) => list.sort((a, b) => b.score - a.score).forEach((p) => { const k = series(p); if (has(p.title, city)) { p.score += 3; p.named = true; } if (!found.has(k)) found.set(k, p); });
    const settle = async (jobs) => (await Promise.allSettled(jobs)).forEach((r) => r.status === "fulfilled" && add(r.value));
    const names = [region && `${city}, ${region}`, country && `${city}, ${country}`, city].filter(Boolean);

    const own = await article(names, coords, 45), cityWords = `"${city}" ${(country !== "United States" && country) || region || ""}`;
    const search = (words) => fromSearch(`${cityWords} ${words}`, 1, coords, place);
    await settle([own ? fromArticle(own, 1) : [], fromMap(coords, 12, VIEWS, 0), fromMap(coords, 12, "hastemplate:QualityImage", 0), search("skyline OR downtown OR waterfront OR park"), search("night"), search("sunset OR sunrise"), search("hastemplate:QualityImage")]);

    // A small place may have few pictures of its own: use its county and the towns around it.
    if (found.size < 6) {
      const area = await EZWeather.areaNames(coords.lat, coords.lon);
      const wider = await article(area.flatMap((a) => [region && `${a}, ${region}`, a]).filter(Boolean).slice(0, 12), coords, 80);
      await settle([wider && wider !== own ? fromArticle(wider, 0) : [], fromMap(coords, 35, VIEWS, 0), fromMap(coords, 35, "", 0)]);
    }
    // Still almost nothing: views of the region, then of the country, are better than none.
    for (const [name, inside, within] of [[region, country, 200], [country, country, 700]]) if (found.size < 4 && name && !/^United States/.test(name)) {
      const near = { city: name, region: "", country: inside, within };
      await settle([fromSearch(`"${name}" ${inside} (landscape OR mountains OR countryside OR park)`, 0, coords, near).then((l) => l.map((p) => ({ ...p, score: p.score - 6 }))), fromSearch(`"${name}" ${inside} hastemplate:QualityImage`, 0, coords, near).then((l) => l.map((p) => ({ ...p, score: p.score - 6 })))]);
    }
  }

  // Answers within about 6 seconds with what it has; `more` is called if a better list comes in later.
  async function forPlace(coords, place, more) {
    const key = `ez_photos10_${coords.lat.toFixed(2)}_${coords.lon.toFixed(2)}`;
    let old = null;
    try { old = JSON.parse(localStorage.getItem(key)); } catch (e) { /* unreadable, fetch again */ }
    if (old?.list?.length && Date.now() - old.at < KEEP_MS) return old.list;
    const found = new Map(), before = missed;
    let early = null;
    const whole = collect(coords, place, found).catch((e) => { missed++; console.warn("City pictures unavailable", e); }).then(() => {
      const list = ranked(found);
      if (!list.length) return old?.list || [];
      // An unfinished list is only kept for ten minutes.
      const at = missed > before ? Date.now() - KEEP_MS + 600000 : Date.now(), save = () => localStorage.setItem(key, JSON.stringify({ at, list }));
      try { save(); } catch (e) {
        Object.keys(localStorage).filter((k) => k.startsWith("ez_photos")).forEach((k) => localStorage.removeItem(k));
        try { save(); } catch (e2) { /* storage is off; pictures still show */ }
      }
      if (early && early.length < 8 && list.length > early.length) more?.(list);
      return list;
    });
    return Promise.race([whole, (async () => { await sleep(6000); while (!found.size) await sleep(500); return (early = ranked(found)); })()]);
  }

  // Order the pictures for this moment: the right time of day first, snow only when it snows.
  function choose(list, phase, snowing) {
    const fits = list.filter((p) => (snowing || !p.snow) && (phase === "night" || p.time !== "night"));
    const rank = (p) => p.score + (p.time === phase ? 12 : 0) + (snowing && p.snow ? 14 : 0) - (phase === "day" && p.time !== "day" ? 8 : 0);
    const sorted = fits.sort((a, b) => rank(b) - rank(a));
    const exact = sorted.filter((p) => p.time === phase);
    return (phase === "night" && exact.length >= 3 ? exact : sorted).slice(0, 16);
  }

  return { forPlace, choose };
})();

window.EZPhotos = EZPhotos;
