// ============================================================
// Higher or Lower: game logic
// Needs stats.js and suburb-data.js loaded first. puzzles.js and
// suburb-sleuth.js are loaded too, so that today's Suburb Sleuth
// answer can be left out of this game.
// ============================================================
(function () {
  // ---------- 1. Settings ----------
  const GAME_ID = "higher-lower";
  const LAUNCH_DATE = "2026-12-24"; // puzzle #1
  const ROUNDS = 10;
  const WIN_SCORE = 7;              // this score or better keeps the streak going
  const MIN_GAP = 1.15;             // the bigger suburb has at least 15% more people
  const MAX_GAP = 2.5;              // and normally no more than 2.5 times as many
  const SEED = 20261224;            // changing this reshuffles every day

  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  const NAMES = Object.keys(SUBURB_PEOPLE).sort();

  // ---------- 2. Dates ----------
  function daysSinceLaunch(dateKey) {
    return Math.round((Date.parse(dateKey + "T00:00:00Z") - Date.parse(LAUNCH_DATE + "T00:00:00Z")) / MS_PER_DAY);
  }

  function dateOfDay(day) {
    return new Date(Date.parse(LAUNCH_DATE + "T00:00:00Z") + day * MS_PER_DAY).toISOString().slice(0, 10);
  }

  // ---------- 3. A different puzzle every day ----------
  // A "seeded" random number generator: the same seed always gives the same
  // numbers, so everyone playing on the same date gets the same puzzle.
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

  // getPuzzleForDay and dayNumber come from suburb-sleuth.js
  function sleuthAnswer(dateKey) {
    if (typeof getPuzzleForDay !== "function") return null;
    return getPuzzleForDay(dayNumber(dateKey)).answer;
  }

  // Makes one day's list of suburbs (one more than the number of rounds)
  function buildChain(day, yesterday) {
    const random = makeRandom(SEED + day);
    const hidden = sleuthAnswer(dateOfDay(day));
    // Leave out today's Sleuth answer and every suburb used yesterday
    const pool = NAMES.filter(function (n) { return n !== hidden && yesterday.indexOf(n) === -1; });

    function pickFrom(list) { return list[Math.floor(random() * list.length)]; }

    const chain = [pickFrom(pool)];
    while (chain.length <= ROUNDS) {
      const last = SUBURB_PEOPLE[chain[chain.length - 1]];
      const unused = pool.filter(function (n) { return chain.indexOf(n) === -1; });

      function choices(wantBigger) {
        return unused.filter(function (n) {
          const ratio = wantBigger ? SUBURB_PEOPLE[n] / last : last / SUBURB_PEOPLE[n];
          return ratio >= MIN_GAP && ratio <= MAX_GAP;
        });
      }

      // Flip a coin for bigger or smaller, so neither button is the safer guess
      const wantBigger = random() < 0.5;
      let options = choices(wantBigger);
      if (options.length === 0) options = choices(!wantBigger);
      // Backup for very big or very small suburbs
      if (options.length === 0) {
        options = unused.filter(function (n) {
          return Math.max(SUBURB_PEOPLE[n], last) / Math.min(SUBURB_PEOPLE[n], last) >= MIN_GAP;
        });
      }
      chain.push(pickFrom(options));
    }
    return chain;
  }

  // Each day depends on the day before, so build them in order from launch
  function chainForDay(day) {
    let chain = [];
    for (let d = 0; d <= day; d++) chain = buildChain(d, chain);
    return chain;
  }

  // Type previewHigherLower() in the console (F12) to see the next 7 days
  window.previewHigherLower = function (howMany) {
    const start = Math.max(0, daysSinceLaunch(Stats.today()));
    const rows = [];
    let chain = [];
    for (let d = 0; d < start + (howMany || 7); d++) {
      chain = buildChain(d, chain);
      if (d >= start) rows.push({ date: dateOfDay(d), suburbs: chain.join(" → ") });
    }
    console.table(rows);
    return rows;
  };

  // ---------- 4. Today's game and saved progress ----------
  const today = Stats.today();
  const day = Math.max(0, daysSinceLaunch(today));
  const saveKey = Stats.key("higherLower-" + today);

  function loadGame() {
    try {
      const saved = JSON.parse(localStorage.getItem(saveKey));
      const usable = saved && saved.chain.length === ROUNDS + 1 &&
        saved.chain.every(function (n) { return SUBURB_PEOPLE[n] !== undefined; });
      if (usable) return saved;
    } catch (error) {}
    return { chain: chainForDay(day), picks: [] }; // picks: true means "more people"
  }

  function saveGame() {
    try { localStorage.setItem(saveKey, JSON.stringify(game)); } catch (error) {}
  }

  let game = loadGame();
  let showingAnswer = false; // true between answering and pressing "Next"

  function isCorrect(round) {
    const bigger = SUBURB_PEOPLE[game.chain[round + 1]] > SUBURB_PEOPLE[game.chain[round]];
    return game.picks[round] === bigger;
  }

  function score() {
    return game.picks.filter(function (pick, round) { return isCorrect(round); }).length;
  }

  function squares() {
    return game.picks.map(function (pick, round) { return isCorrect(round) ? "🟩" : "🟥"; }).join("");
  }

  // ---------- 5. Draw the page ----------
  function el(id) { return document.getElementById(id); }

  function people(name) { return SUBURB_PEOPLE[name].toLocaleString("en-AU") + " people"; }

  function render() {
    const finished = game.picks.length === ROUNDS && !showingAnswer;
    const round = showingAnswer ? game.picks.length - 1 : game.picks.length;

    // Ten small boxes showing progress
    el("hl-track").innerHTML = "";
    for (let i = 0; i < ROUNDS; i++) {
      const box = document.createElement("span");
      if (i < game.picks.length) box.className = isCorrect(i) ? "right" : "wrong";
      else if (i === round) box.className = "current";
      el("hl-track").appendChild(box);
    }

    el("hl-board").hidden = finished;
    el("hl-result").hidden = !finished;

    if (finished) {
      showResult();
      return;
    }

    el("hl-status").textContent = "Round " + (round + 1) + " of " + ROUNDS + " · Score " + score();

    const known = game.chain[round];
    const next = game.chain[round + 1];
    el("hl-known-name").textContent = known;
    el("hl-known-number").textContent = people(known);
    el("hl-next-name").textContent = next;
    el("hl-next-number").textContent = showingAnswer ? people(next) : "? people";
    el("hl-buttons").hidden = showingAnswer;
    el("hl-continue").hidden = !showingAnswer;
    el("hl-continue").textContent = game.picks.length === ROUNDS ? "See my score →" : "Next suburb →";

    const card = el("hl-next-card");
    card.className = "hl-card";
    el("hl-verdict").textContent = "";
    if (showingAnswer) {
      const right = isCorrect(round);
      card.classList.add(right ? "right" : "wrong");
      el("hl-verdict").textContent = right ? "✅ Correct!" : "❌ Not this time";
    }
  }

  function showResult() {
    const total = score();
    const won = total >= WIN_SCORE;

    // Save for the stats page (safe to call more than once)
    Stats.record(GAME_ID, today, won, total);
    const stats = Stats.summary(GAME_ID);

    el("hl-status").textContent = "Today's puzzle is finished";
    const streakLine = stats.currentStreak > 0
      ? "🔥 Streak: " + stats.currentStreak + (stats.currentStreak === 1 ? " day" : " days")
      : "Score " + WIN_SCORE + " or more to start a streak.";

    el("hl-result").innerHTML =
      "<h2>" + (won ? "🎉 " : "") + total + " out of " + ROUNDS + "</h2>" +
      '<p class="hl-squares">' + squares() + "</p>" +
      '<p class="streak">' + streakLine + "</p>" +
      '<p><button type="button" class="hl-share" id="hl-share">📋 Copy result</button></p>' +
      '<p><a class="stats-button" href="stats.html?game=' + GAME_ID + '">📊 View your stats</a></p>' +
      "<p>Come back tomorrow for new suburbs.</p>";

    el("hl-share").addEventListener("click", function () {
      const text = "Brisbane Higher or Lower #" + (day + 1) + ": " + total + "/" + ROUNDS + "\n" + squares();
      const button = el("hl-share");
      // Some browsers block copying, so show the text if that happens
      function showText() { window.prompt("Copy your result:", text); }
      if (!navigator.clipboard) return showText();
      navigator.clipboard.writeText(text).then(function () { button.textContent = "✅ Copied!"; }, showText);
    });
  }

  // ---------- 6. Buttons ----------
  function answer(saidMore) {
    if (showingAnswer || game.picks.length >= ROUNDS) return;
    game.picks.push(saidMore);
    saveGame();
    showingAnswer = true;
    render();
  }

  el("hl-more").addEventListener("click", function () { answer(true); });
  el("hl-fewer").addEventListener("click", function () { answer(false); });
  el("hl-continue").addEventListener("click", function () {
    showingAnswer = false;
    render();
  });

  // ---------- 7. Testing tools (only active in test mode) ----------
  if (Stats.isTestMode()) {
    el("hl-reset").hidden = false;
    el("hl-reset").addEventListener("click", function () {
      Stats.remove(GAME_ID, today);
      game = { chain: chainForDay(day), picks: [] };
      showingAnswer = false;
      saveGame();
      render();
    });
  }

  render();
})();