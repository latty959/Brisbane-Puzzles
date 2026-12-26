// ============================================================
// Suburb Hop: game logic
// Needs stats.js and hop-data.js loaded first.
// ============================================================
(function () {
  // ---------- 1. Settings ----------
  const GAME_ID = "suburb-hop";
  const LAUNCH_DATE = "2026-12-26"; // puzzle #1
  const MIN_HOPS = 3;               // shortest trip is at least this long
  const MAX_HOPS = 5;               // and at most this long
  const SPARE_TRIES = 3;            // tries on top of the shortest trip
  const SHOW_BORDERS = true;        // false hides the list of bordering suburbs (harder)
  const REST_DAYS = 7;              // a start or finish isn't used again for this many days
  const SEED = 20261226;            // changing this reshuffles every day

  // Trips start and finish at these. Players can hop through ANY Brisbane suburb.
  const STARTS_AND_FINISHES = [
    "Acacia Ridge", "Albion", "Algester", "Annerley", "Archerfield", "Ascot", "Ashgrove",
    "Balmoral", "Boondall", "Bowen Hills", "Brisbane City", "Bulimba", "Calamvale",
    "Cannon Hill", "Carindale", "Carseldine", "Chermside", "Coopers Plains", "Coorparoo",
    "Corinda", "Drewvale", "Dutton Park", "Eagle Farm", "Eight Mile Plains", "Ferny Grove",
    "Forest Lake", "Fortitude Valley", "Hamilton", "Hawthorne", "Herston", "Holland Park",
    "Inala", "Indooroopilly", "Kangaroo Point", "Kelvin Grove", "Kenmore", "Macgregor",
    "Manly", "Mansfield", "Morningside", "Mount Coot-tha", "Mount Crosby", "Mount Gravatt",
    "New Farm", "Newstead", "Nudgee", "Oxley", "Paddington", "Pallara", "Parkinson",
    "Robertson", "Rochedale", "Rocklea", "Runcorn", "Salisbury", "Shorncliffe",
    "South Brisbane", "St Lucia", "Stafford", "Stretton", "Sunnybank", "Sunnybank Hills",
    "The Gap", "Toowong", "Upper Mount Gravatt", "West End", "Wishart", "Woolloongabba",
    "Wynnum", "Yeronga", "Zillmere"
  ];

  // ---------- 2. Suburbs and routes ----------
  const NUMBER = {}; // name -> position in HOP_SUBURBS
  HOP_SUBURBS.forEach(function (s, i) { NUMBER[s.name] = i; });

  function borders(a, b) { return HOP_SUBURBS[NUMBER[a]].borders.indexOf(NUMBER[b]) !== -1; }
  function cornersOnly(a, b) { return HOP_SUBURBS[NUMBER[a]].corners.indexOf(NUMBER[b]) !== -1; }

  // Spreads out from one suburb, noting how we first reached each other suburb
  function explore(name) {
    const start = NUMBER[name];
    const hops = {}, cameFrom = {};
    hops[start] = 0;
    const queue = [start];
    for (let i = 0; i < queue.length; i++) {
      HOP_SUBURBS[queue[i]].borders.forEach(function (n) {
        if (hops[n] !== undefined) return;
        hops[n] = hops[queue[i]] + 1;
        cameFrom[n] = queue[i];
        queue.push(n);
      });
    }
    return { hops: hops, cameFrom: cameFrom };
  }

  // One of the shortest routes, as a list of names including both ends
  function shortestRoute(from, to) {
    const found = explore(from);
    const route = [];
    for (let n = NUMBER[to]; n !== undefined; n = found.cameFrom[n]) route.unshift(HOP_SUBURBS[n].name);
    return route;
  }

  // ---------- 3. A different trip every day ----------
  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  function dayNumber(dateKey) { return Math.round((Date.parse(dateKey) - Date.parse(LAUNCH_DATE)) / MS_PER_DAY); }
  function dateOfDay(day) { return new Date(Date.parse(LAUNCH_DATE) + day * MS_PER_DAY).toISOString().slice(0, 10); }

  // The same seed always gives the same numbers, so everyone gets the same trip
  function makeRandom(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Every pair of suburbs the right distance apart
  const PAIRS = [];
  STARTS_AND_FINISHES.forEach(function (a, i) {
    const hops = explore(a).hops;
    STARTS_AND_FINISHES.slice(i + 1).forEach(function (b) {
      const h = hops[NUMBER[b]];
      if (h >= MIN_HOPS && h <= MAX_HOPS) PAIRS.push([a, b]);
    });
  });

  function tripsUpTo(day) {
    const trips = [];
    let unused = PAIRS.slice();
    for (let d = 0; d <= day; d++) {
      if (unused.length === 0) unused = PAIRS.slice(); // every trip used, start again
      const random = makeRandom(SEED + d);
      const recent = [].concat.apply([], trips.slice(-REST_DAYS));
      let options = unused.filter(function (p) { return recent.indexOf(p[0]) === -1 && recent.indexOf(p[1]) === -1; });
      if (options.length === 0) options = unused;
      const pair = options[Math.floor(random() * options.length)];
      unused.splice(unused.indexOf(pair), 1);
      trips.push(random() < 0.5 ? pair.slice() : [pair[1], pair[0]]);
    }
    return trips;
  }

  // Type previewSuburbHop() in the console (F12) to see the next 7 days
  window.previewSuburbHop = function (howMany) {
    const start = Math.max(0, dayNumber(Stats.today()));
    const rows = tripsUpTo(start + (howMany || 7) - 1).slice(start).map(function (t, i) {
      const route = shortestRoute(t[0], t[1]);
      return { date: dateOfDay(start + i), from: t[0], to: t[1], hops: route.length - 1, route: route.join(" → ") };
    });
    console.table(rows);
    return rows;
  };

  // ---------- 4. Autocorrect ("mt" becomes "Mount", and small typos) ----------
  const WORD_FIXES = { mt: "mount", mountain: "mount", saint: "st", pt: "point" };
  const ALIASES = {
    "gap": "The Gap", "valley": "Fortitude Valley", "the valley": "Fortitude Valley",
    "gabba": "Woolloongabba", "the gabba": "Woolloongabba", "brisbane": "Brisbane City",
    "brisbane cbd": "Brisbane City", "cbd": "Brisbane City", "city": "Brisbane City",
    "eight mile": "Eight Mile Plains", "cootha": "Mount Coot-tha", "airport": "Brisbane Airport"
  };

  function normalise(text) {
    return text.toLowerCase().replace(/[^a-z\s]/g, " ").split(/\s+/).filter(Boolean)
      .map(function (w) { return Object.prototype.hasOwnProperty.call(WORD_FIXES, w) ? WORD_FIXES[w] : w; }).join(" ");
  }

  // How many single-letter changes turn one word into another
  function letterChanges(a, b) {
    let row = [];
    for (let j = 0; j <= b.length; j++) row[j] = j;
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) {
        next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      row = next;
    }
    return row[b.length];
  }

  function findSuburb(typed) {
    const text = normalise(typed);
    if (!text) return null;
    const exact = HOP_SUBURBS.find(function (s) { return normalise(s.name) === text; });
    if (exact) return exact.name;
    if (Object.prototype.hasOwnProperty.call(ALIASES, text)) return ALIASES[text];
    const ranked = HOP_SUBURBS.map(function (s) { return { name: s.name, d: letterChanges(text, normalise(s.name)) }; })
      .sort(function (a, b) { return a.d - b.d; });
    const allowed = Math.max(1, Math.floor(text.length / 4));
    return ranked[0].d <= allowed && ranked[0].d < ranked[1].d ? ranked[0].name : null;
  }
  window.hopFindSuburb = findSuburb; // handy for testing in the console

  // ---------- 5. Today's game and saved progress ----------
  const today = Stats.today();
  const day = Math.max(0, dayNumber(today));
  const saveKey = Stats.key("suburbHop-" + today);

  function newGame() {
    const trip = tripsUpTo(day)[day];
    return { from: trip[0], to: trip[1], tries: [] }; // tries: every suburb typed, right or wrong
  }
  function loadGame() {
    try {
      const saved = JSON.parse(localStorage.getItem(saveKey));
      const known = function (n) { return NUMBER[n] !== undefined; };
      if (saved && known(saved.from) && known(saved.to) && saved.tries.every(known)) return saved;
    } catch (error) {}
    return newGame();
  }
  function saveGame() {
    try { localStorage.setItem(saveKey, JSON.stringify(game)); } catch (error) {}
  }

  let game = loadGame();
  const best = shortestRoute(game.from, game.to);
  const shortest = best.length - 1;
  const maxTries = shortest + SPARE_TRIES;

  // Works out where the player is from everything they've typed
  function progress() {
    const visited = [game.from];
    const steps = game.tries.map(function (name) {
      const ok = borders(visited[visited.length - 1], name);
      if (ok) visited.push(name);
      return { name: name, ok: ok };
    });
    const here = visited[visited.length - 1];
    const status = here === game.to ? "won" : game.tries.length >= maxTries ? "lost" : "playing";
    return { visited: visited, steps: steps, here: here, status: status };
  }

  // ---------- 6. The map ----------
  function el(id) { return document.getElementById(id); }
  const SVG = "http://www.w3.org/2000/svg";
  const svg = el("hop-map");
  const shapes = HOP_SUBURBS.map(function (s) {
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("d", s.shape);
    svg.appendChild(path);
    return path;
  });
  const labels = document.createElementNS(SVG, "g");
  svg.appendChild(labels);

  // Every suburb bordering this one, A to Z
  function neighbours(name) {
    return HOP_SUBURBS[NUMBER[name]].borders.map(function (n) { return HOP_SUBURBS[n].name; }).sort();
  }

  // Draws the map and returns the label given to each suburb, like { Toowong: "C" }
  function drawMap(p) {
    const showing = {}; // name -> { look, label }
    if (p.status !== "playing") best.forEach(function (n) { showing[n] = { look: "answer", label: "" }; });
    p.visited.forEach(function (n, i) { showing[n] = { look: "visited", label: String(i) }; });
    showing[game.to] = { look: "goal", label: "🏁" };
    showing[game.from] = { look: "start", label: "S" };
    if (p.status !== "won") showing[p.here] = { look: "current", label: p.here === game.from ? "S" : showing[p.here].label };

    // Bordering suburbs get a letter, unless they already have a label
    const options = SHOW_BORDERS && p.status === "playing" ? neighbours(p.here) : [];
    const nextOnly = [];
    options.forEach(function (n) {
      if (showing[n]) return;
      showing[n] = { look: "next", label: String.fromCharCode(65 + nextOnly.length) };
      nextOnly.push(n);
    });

    shapes.forEach(function (path, i) {
      const s = showing[HOP_SUBURBS[i].name];
      path.setAttribute("class", s ? s.look : "");
    });

    // Zoom to fit the trip
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    Object.keys(showing).forEach(function (n) {
      // For the options, fitting the letter in is enough (some suburbs are huge)
      const m = HOP_SUBURBS[NUMBER[n]].middle;
      const b = nextOnly.indexOf(n) !== -1
        ? { x: m[0], y: m[1], width: 0, height: 0 }
        : shapes[NUMBER[n]].getBBox();
      left = Math.min(left, b.x); right = Math.max(right, b.x + b.width);
      top = Math.min(top, b.y); bottom = Math.max(bottom, b.y + b.height);
    });
    const pad = Math.max(right - left, bottom - top) * 0.12;
    left -= pad; top -= pad; right += pad; bottom += pad;
    svg.setAttribute("viewBox", [left, top, right - left, bottom - top].join(" "));

    const unitsPerPixel = Math.max((right - left) / (svg.clientWidth || 330), (bottom - top) / (svg.clientHeight || 354));
    labels.innerHTML = "";
    Object.keys(showing).forEach(function (n) {
      if (!showing[n].label) return;
      const text = document.createElementNS(SVG, "text");
      const middle = HOP_SUBURBS[NUMBER[n]].middle;
      text.setAttribute("x", middle[0]);
      text.setAttribute("y", middle[1]);
      text.setAttribute("font-size", 15 * unitsPerPixel);
      text.textContent = showing[n].label;
      labels.appendChild(text);
    });
    return showing;
  }

  function drawBorders(p, showing) {
    el("hop-borders-box").hidden = !SHOW_BORDERS;
    el("hop-borders-title").textContent = "Suburbs bordering " + p.here + ":";
    el("hop-borders").innerHTML = "";
    if (!SHOW_BORDERS || p.status !== "playing") return;
    neighbours(p.here).forEach(function (name) {
      const button = document.createElement("button");
      const badge = document.createElement("span");
      button.type = "button";
      badge.textContent = showing[name].label;
      button.append(badge, name);
      button.addEventListener("click", function () { tryHop(name); });
      el("hop-borders").appendChild(button);
    });
  }

  // ---------- 7. Draw the page ----------
  function setMessage(text, isInfo) {
    el("message").textContent = text;
    el("message").classList.toggle("info", isInfo === true);
  }

  function render() {
    const p = progress();
    const left = maxTries - game.tries.length;
    el("hop-from").textContent = game.from;
    el("hop-to").textContent = game.to;
    el("hop-status").textContent = "You're in " + p.here + " · " + left + (left === 1 ? " try" : " tries") +
      " left · shortest trip is " + shortest + " hops";
    el("guess-area").hidden = p.status !== "playing";

    el("hop-trip").innerHTML = "";
    let hop = 0;
    p.steps.forEach(function (s) {
      const chip = document.createElement("span");
      chip.className = "guess-chip " + (s.ok ? "correct" : "wrong");
      chip.textContent = s.ok ? ++hop + ". " + s.name : "❌ " + s.name;
      el("hop-trip").appendChild(chip);
    });

    drawBorders(p, drawMap(p));

    el("hop-result").hidden = p.status === "playing";
    if (p.status === "playing") return;

    const won = p.status === "won";
    const extra = game.tries.length - shortest;
    // Save for the stats page (safe to call more than once)
    Stats.record(GAME_ID, today, won, extra);
    const streak = Stats.summary(GAME_ID).currentStreak;
    el("hop-result").innerHTML =
      "<h2>" + (won ? (extra === 0 ? "🎉 Perfect trip!" : "🎉 You made it!") : "Out of tries") + "</h2>" +
      "<p>" + (won
        ? "You used " + game.tries.length + " tries. The shortest trip is " + shortest + "."
        : "You didn't reach " + game.to + " this time.") + "</p>" +
      "<p>" + (won && extra === 0 ? "A shortest trip" : "One shortest trip") + ": <strong>" + best.join(" → ") + "</strong></p>" +
      '<p class="streak">' + (streak ? "🔥 Streak: " + streak + (streak === 1 ? " day" : " days") : "Streak: 0 days. Win tomorrow to start a new one!") + "</p>" +
      '<p><a class="stats-button" href="stats.html?game=' + GAME_ID + '">📊 View your stats</a></p>' +
      "<p>Come back tomorrow for a new trip.</p>";
  }

  // ---------- 8. When the player hops ----------
  el("guess-form").addEventListener("submit", function (event) {
    event.preventDefault();
    tryHop(el("guess-input").value.trim());
  });

  // Used by both the text box and the bordering suburb buttons
  function tryHop(typed) {
    const p = progress();
    if (p.status !== "playing") return;
    if (!typed) return setMessage("Type a suburb first.");

    const name = findSuburb(typed);
    if (!name) return setMessage("That's not a Brisbane suburb I know. Check the spelling. (No try used.)");
    if (name === p.here) return setMessage("You're already in " + name + ". (No try used.)");
    const alreadyWrong = p.steps.slice(p.steps.map(function (s) { return s.ok; }).lastIndexOf(true) + 1)
      .some(function (s) { return s.name === name; });
    if (alreadyWrong) return setMessage("You've already tried " + name + " from here. (No try used.)");

    game.tries.push(name);
    saveGame();
    el("guess-input").value = "";
    if (borders(p.here, name)) {
      const corrected = name.toLowerCase() !== typed.toLowerCase();
      setMessage((corrected ? "Autocorrected. " : "") + "You hopped to " + name + ".", true);
    } else if (cornersOnly(p.here, name)) {
      setMessage(name + " only meets " + p.here + " at a corner, or nearly does, so it doesn't count.");
    } else {
      setMessage(name + " doesn't border " + p.here + ".");
    }
    render();
  }

  // ---------- 9. Testing tool (only in test mode) ----------
  if (Stats.isTestMode()) {
    el("hop-reset").hidden = false;
    el("hop-reset").addEventListener("click", function () {
      Stats.remove(GAME_ID, today);
      try { localStorage.removeItem(saveKey); } catch (error) {}
      window.location.reload();
    });
  }

  render();
})();