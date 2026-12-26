// ============================================================
// All Stations: game logic
// Needs stats.js and station-data.js loaded first.
// ============================================================
(function () {
  // ---------- 1. Settings ----------
  const GAME_ID = "all-stations";
  const LAUNCH_DATE = "2026-12-26"; // puzzle #1
  const HOW_MANY = 6;               // stations to put in order
  const MAX_CHECKS = 4;             // checks before the game ends
  const STRETCH = 10;               // the stations come from a stretch of the line this long
  const REST_DAYS = 3;              // a line isn't used again for this many days
  const SWAP_TIME = 450;            // length of the swap animation, in milliseconds
  const SEED = 20261226;            // changing this reshuffles every day

  // ---------- 2. A different puzzle every day ----------
  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  function dayNumber(dateKey) { return Math.round((Date.parse(dateKey) - Date.parse(LAUNCH_DATE)) / MS_PER_DAY); }
  function dateOfDay(day) { return new Date(Date.parse(LAUNCH_DATE) + day * MS_PER_DAY).toISOString().slice(0, 10); }

  // The same seed always gives the same numbers, so everyone gets the same puzzle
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

  function shuffled(list, random) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      const swap = copy[i]; copy[i] = copy[j]; copy[j] = swap;
    }
    return copy;
  }

  // Picks stations from one stretch of a line, keeping them in order
  function pickStations(line, random) {
    const start = Math.floor(random() * Math.max(1, line.stations.length - STRETCH + 1));
    const stretch = line.stations.slice(start, start + STRETCH);
    const chosen = shuffled(stretch, random).slice(0, HOW_MANY);
    return stretch.filter(function (s) { return chosen.indexOf(s) !== -1; });
  }

  // Mixes the stations up so that none starts in the right place
  function mixUp(answer, random) {
    let mixed;
    do { mixed = shuffled(answer, random); }
    while (mixed.some(function (s, i) { return s === answer[i]; }));
    return mixed;
  }

  function puzzlesUpTo(day) {
    const puzzles = [];
    const used = {};
    for (let d = 0; d <= day; d++) {
      const random = makeRandom(SEED + d);
      const recent = puzzles.slice(-REST_DAYS).map(function (p) { return p.line; });
      const options = TRAIN_LINES.filter(function (l) { return recent.indexOf(l.name) === -1; });
      const line = options[Math.floor(random() * options.length)];
      let answer = pickStations(line, random);
      // Try again if this exact set of stations has been used before
      for (let i = 0; i < 100 && used[answer.join()]; i++) answer = pickStations(line, random);
      used[answer.join()] = true;
      puzzles.push({ line: line.name, end: line.end, answer: answer, order: mixUp(answer, random) });
    }
    return puzzles;
  }

  // Type previewAllStations() in the console (F12) to see the next 7 days
  window.previewAllStations = function (howMany) {
    const start = Math.max(0, dayNumber(Stats.today()));
    const rows = puzzlesUpTo(start + (howMany || 7) - 1).slice(start).map(function (p, i) {
      return { date: dateOfDay(start + i), line: p.line, answer: p.answer.join(" → ") };
    });
    console.table(rows);
    return rows;
  };

  // ---------- 3. Today's game and saved progress ----------
  const today = Stats.today();
  const day = Math.max(0, dayNumber(today));
  const saveKey = Stats.key("allStations-" + today);

  function newGame() {
    const game = puzzlesUpTo(day)[day];
    game.checks = []; // the order of the stations at each check
    return game;
  }
  function loadGame() {
    try {
      const saved = JSON.parse(localStorage.getItem(saveKey));
      if (saved && saved.answer.length === saved.order.length && Array.isArray(saved.checks)) return saved;
    } catch (error) {}
    return newGame();
  }
  function saveGame() {
    try { localStorage.setItem(saveKey, JSON.stringify(game)); } catch (error) {}
  }

  const game = loadGame();
  let selected = null; // the position tapped first

  function isRight(order, i) { return order[i] === game.answer[i]; }
  function status() {
    const last = game.checks[game.checks.length - 1];
    if (last && last.join() === game.answer.join()) return "won";
    return game.checks.length >= MAX_CHECKS ? "lost" : "playing";
  }
  // A station found to be right at any check stays locked
  function isLocked(i) {
    return game.checks.some(function (order) { return isRight(order, i); });
  }

  // ---------- 4. Draw the page ----------
  function el(id) { return document.getElementById(id); }
  function setMessage(text, isInfo) {
    el("message").textContent = text;
    el("message").classList.toggle("info", isInfo === true);
  }

  function render() {
    const now = status();
    const left = MAX_CHECKS - game.checks.length;
    el("as-line").textContent = game.line;
    el("as-far-end").textContent = "🚉 Towards " + game.end;
    el("as-status").textContent = left + (left === 1 ? " check left" : " checks left");
    el("as-controls").hidden = now !== "playing";

    // Once the game is over, show the right order
    const shown = now === "playing" ? game.order : game.answer;
    el("as-track").innerHTML = "";
    shown.forEach(function (name, i) {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = name;
      if (isLocked(i)) {
        button.className = "right";
        button.disabled = true;
        button.textContent = "✓ " + name;
      } else if (now !== "playing") {
        button.className = "missed";
        button.disabled = true;
      } else {
        if (selected === i) button.className = "selected";
        button.setAttribute("aria-pressed", String(selected === i));
        button.addEventListener("click", function () { tap(i); });
      }
      item.appendChild(button);
      el("as-track").appendChild(item);
    });

    // One row of squares for each check
    el("as-history").innerHTML = "";
    game.checks.forEach(function (order) {
      const row = document.createElement("div");
      row.textContent = order.map(function (s, i) { return isRight(order, i) ? "🟩" : "🟥"; }).join("");
      el("as-history").appendChild(row);
    });

    el("as-result").hidden = now === "playing";
    if (now !== "playing") showResult(now === "won");
  }

  function showResult(won) {
    // Save for the stats page (safe to call more than once)
    Stats.record(GAME_ID, today, won, game.checks.length);
    const streak = Stats.summary(GAME_ID).currentStreak;
    const n = game.checks.length;
    el("as-result").innerHTML =
      "<h2>" + (won ? "🎉 All stations in order!" : "Not this time") + "</h2>" +
      "<p>" + (won ? "You did it in " + n + (n === 1 ? " check." : " checks.") : "The right order is shown above.") + "</p>" +
      '<p class="streak">' + (streak ? "🔥 Streak: " + streak + (streak === 1 ? " day" : " days") : "Streak: 0 days. Win tomorrow to start a new one!") + "</p>" +
      '<p><a class="stats-button" href="stats.html?game=' + GAME_ID + '">📊 View your stats</a></p>' +
      "<p>Come back tomorrow for a new line.</p>";
  }

  // ---------- 5. Tapping and checking ----------
  // Slides two swapped stations from their old places to their new ones.
  // "top" is where the station picked first ended up: it grows and goes over the other.
  function animateSwap(top, under) {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const buttons = el("as-track").querySelectorAll("button");
    if (calm || !buttons[top].animate) return; // no animation for people who turn motion off
    const gap = buttons[under].getBoundingClientRect().top - buttons[top].getBoundingClientRect().top;
    const timing = { duration: SWAP_TIME, easing: "ease-in-out" };

    buttons[top].animate([
      { transform: "translateY(" + gap + "px) scale(1.03)", zIndex: 2, boxShadow: "0 4px 10px rgba(0, 40, 120, 0.25)" },
      { transform: "translateY(" + gap / 2 + "px) scale(1.12)", zIndex: 2, boxShadow: "0 14px 28px rgba(0, 40, 120, 0.4)" },
      { transform: "none", zIndex: 2, boxShadow: "0 0 0 rgba(0, 40, 120, 0)" }
    ], timing);
    buttons[under].animate([
      { transform: "translateY(" + -gap + "px)", zIndex: 1 },
      { transform: "translateY(" + -gap / 2 + "px) scale(0.94)", zIndex: 1 },
      { transform: "none", zIndex: 1 }
    ], timing);
  }

  function tap(i) {
    setMessage("");
    let cameFrom = null; // where the station picked first was, if this tap swaps two
    if (selected === null) {
      selected = i;
    } else {
      if (selected !== i) cameFrom = selected;
      const swap = game.order[i];
      game.order[i] = game.order[selected];
      game.order[selected] = swap;
      selected = null; // tapping the same station twice just unselects it
      saveGame();
    }
    render();
    const buttons = el("as-track").querySelectorAll("button");
    buttons[i].focus({ preventScroll: true });
    if (cameFrom !== null) animateSwap(i, cameFrom);
  }

  el("as-check").addEventListener("click", function () {
    if (status() !== "playing") return;
    const last = game.checks[game.checks.length - 1];
    if (last && last.join() === game.order.join()) {
      return setMessage("Swap some stations before you check again. (No check used.)");
    }
    selected = null;
    game.checks.push(game.order.slice());
    saveGame();
    const right = game.order.filter(function (s, i) { return isRight(game.order, i); }).length;
    setMessage(right + " of " + HOW_MANY + " in the right place." + (right ? " Green ones are locked in." : ""), true);
    render();
  });

  // ---------- 6. Testing tool (only in test mode) ----------
  if (Stats.isTestMode()) {
    el("as-reset").hidden = false;
    el("as-reset").addEventListener("click", function () {
      Stats.remove(GAME_ID, today);
      try { localStorage.removeItem(saveKey); } catch (error) {}
      window.location.reload();
    });
  }

  render();
})();