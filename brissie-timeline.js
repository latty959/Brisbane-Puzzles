// ============================================================
// Brissie Timeline: game logic
// Needs stats.js and timeline-data.js loaded first.
// ============================================================
(function () {
  // ---------- 1. Settings ----------
  const GAME_ID = "brissie-timeline";
  const LAUNCH_DATE = "2026-12-26"; // puzzle #1
  const TO_PLACE = 6;               // events to place (one more is given at the start)
  const WIN_SCORE = 4;              // this many right or more keeps the streak going
  const MIN_YEARS_APART = 3;        // events in one puzzle are at least this far apart
  const REST_DAYS = 5;              // an event isn't used again for this many days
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

  function puzzlesUpTo(day) {
    const puzzles = [];
    for (let d = 0; d <= day; d++) {
      const random = makeRandom(SEED + d);
      const date = dateOfDay(d);
      const recent = [].concat.apply([], puzzles.slice(-REST_DAYS));
      let options = TIMELINE_EVENTS.filter(function (e) {
        return (!e.from || e.from <= date) && recent.indexOf(e) === -1;
      });
      const chosen = [];
      while (chosen.length <= TO_PLACE && options.length > 0) {
        const pick = options[Math.floor(random() * options.length)];
        chosen.push(pick);
        options = options.filter(function (e) { return Math.abs(e.year - pick.year) >= MIN_YEARS_APART; });
      }
      puzzles.push(chosen);
    }
    return puzzles;
  }

  // Type previewTimeline() in the console (F12) to see the next 7 days
  window.previewTimeline = function (howMany) {
    const start = Math.max(0, dayNumber(Stats.today()));
    const rows = puzzlesUpTo(start + (howMany || 7) - 1).slice(start).map(function (p, i) {
      return { date: dateOfDay(start + i), events: p.map(function (e) { return e.year + " " + e.text; }).join(" | ") };
    });
    console.table(rows);
    return rows;
  };

  // ---------- 3. Today's game and saved progress ----------
  const today = Stats.today();
  const day = Math.max(0, dayNumber(today));
  const saveKey = Stats.key("brissieTimeline-" + today);

  function newGame() { return { events: puzzlesUpTo(day)[day], picks: [] }; } // picks: the gap tapped for each event
  function loadGame() {
    try {
      const saved = JSON.parse(localStorage.getItem(saveKey));
      if (saved && saved.events.length > 1 && Array.isArray(saved.picks)) return saved;
    } catch (error) {}
    return newGame();
  }
  function saveGame() {
    try { localStorage.setItem(saveKey, JSON.stringify(game)); } catch (error) {}
  }
  const game = loadGame();
  const total = game.events.length - 1;

  // Replays every pick to work out the timeline so far.
  // The first event is given. Wrong ones are moved to their proper place.
  function progress() {
    const line = [{ event: game.events[0], look: "" }];
    const results = game.picks.map(function (gap, i) {
      const event = game.events[i + 1];
      const properGap = line.filter(function (c) { return c.event.year < event.year; }).length;
      const right = gap === properGap;
      line.splice(properGap, 0, { event: event, look: right ? "right" : "wrong" });
      return right;
    });
    return { line: line, results: results, score: results.filter(Boolean).length };
  }

  // ---------- 4. Draw the page ----------
  function el(id) { return document.getElementById(id); }
  function setMessage(text) { el("message").textContent = text; }

  function gapLabel(line, gap) {
    if (gap === 0) return "Before " + line[0].event.year;
    if (gap === line.length) return "After " + line[line.length - 1].event.year;
    return "Between " + line[gap - 1].event.year + " and " + line[gap].event.year;
  }

  // justPlaced is the event that should pop in, if there is one
  function render(justPlaced) {
    const p = progress();
    const finished = game.picks.length >= total;

    el("bt-current").hidden = finished;
    if (!finished) {
      el("bt-count").textContent = "Event " + (game.picks.length + 1) + " of " + total + " · " + p.score + " right so far";
      el("bt-event").textContent = game.events[game.picks.length + 1].text;
    }

    el("bt-line").innerHTML = "";
    function addGap(gap) {
      if (finished) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "bt-gap";
      button.textContent = gapLabel(p.line, gap);
      button.addEventListener("click", function () { place(gap); });
      el("bt-line").appendChild(button);
    }
    addGap(0);
    p.line.forEach(function (c, i) {
      const card = document.createElement("div");
      const year = document.createElement("strong");
      const text = document.createElement("span");
      card.className = "bt-card " + c.look;
      year.textContent = c.event.year;
      text.textContent = (c.look === "right" ? "✅ " : c.look === "wrong" ? "❌ " : "") + c.event.text;
      card.append(year, text);
      el("bt-line").appendChild(card);
      if (c.event === justPlaced) popIn(card);
      addGap(i + 1);
    });

    el("bt-result").hidden = !finished;
    if (finished) showResult(p);
  }

  // The new card starts big and drops onto the timeline
  function popIn(card) {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || !card.animate) return; // no animation for people who turn motion off
    card.animate([
      { transform: "translateY(-30px) scale(1.1)", opacity: 0.3, zIndex: 2, boxShadow: "0 14px 28px rgba(0, 40, 120, 0.4)" },
      { transform: "translateY(0) scale(1.06)", opacity: 1, zIndex: 2, offset: 0.6 },
      { transform: "none", opacity: 1, zIndex: 2, boxShadow: "0 0 0 rgba(0, 40, 120, 0)" }
    ], { duration: 450, easing: "ease-out" });
  }

  function showResult(p) {
    const won = p.score >= WIN_SCORE;
    // Save for the stats page (safe to call more than once)
    Stats.record(GAME_ID, today, won, p.score);
    const streak = Stats.summary(GAME_ID).currentStreak;
    el("bt-result").innerHTML =
      "<h2>" + (won ? "🎉 " : "") + p.score + " out of " + total + "</h2>" +
      '<p class="bt-squares">' + p.results.map(function (r) { return r ? "🟩" : "🟥"; }).join("") + "</p>" +
      '<p class="streak">' + (streak ? "🔥 Streak: " + streak + (streak === 1 ? " day" : " days") : "Get " + WIN_SCORE + " or more right to start a streak.") + "</p>" +
      '<p><a class="stats-button" href="stats.html?game=' + GAME_ID + '">📊 View your stats</a></p>' +
      "<p>Come back tomorrow for new events. Here's today's full timeline:</p>";
  }

  // ---------- 5. Placing an event ----------
  function place(gap) {
    if (game.picks.length >= total) return;
    const event = game.events[game.picks.length + 1];
    game.picks.push(gap);
    saveGame();
    const right = progress().results[game.picks.length - 1];
    setMessage("Last one: " + (right ? "✅ correct, " : "❌ wrong, it was ") + event.year + ".");
    render(event);
    if (game.picks.length >= total) el("bt-result").scrollIntoView({ block: "center" });
  }

  // ---------- 6. Testing tool (only in test mode) ----------
  if (Stats.isTestMode()) {
    el("bt-reset").hidden = false;
    el("bt-reset").addEventListener("click", function () {
      Stats.remove(GAME_ID, today);
      try { localStorage.removeItem(saveKey); } catch (error) {}
      window.location.reload();
    });
  }

  render();
})();