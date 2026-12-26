// ============================================================
// Suburb Sleuth: game logic
// The suburb list and the puzzles are in puzzles.js (loaded first).
// The stats and streaks come from stats.js (loaded before this).
// ============================================================

// ---------- 1. Settings ----------
const MAX_GUESSES = 5;
const GAME_ID = "suburb-sleuth";    // used to save this game's stats
const LAUNCH_DATE = "2026-12-18";   // day 1 of the game
const GAP_DAYS = 14;                // at least this many OTHER puzzles come between two appearances of a suburb
const SCHEDULE_SEED = 20261218;     // changing this reshuffles every day after the pinned ones

// The first 11 days were already shown to players, so they stay fixed.
// After these, a random suburb is picked every day, forever.
const PINNED = [
  "Chermside", "Kelvin Grove", "Inala", "Mount Gravatt", "Shorncliffe", "Ferny Grove",
  "Kangaroo Point", "Indooroopilly", "West End", "Brisbane City", "Woolloongabba"
];

// ---------- 2. Dates ----------
function getTodayKey() {
  // Today's date in Brisbane time, like "2026-12-19" (comes from stats.js)
  return Stats.today();
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// 0 on launch day, 1 the next day, and so on
function dayNumber(dateKey) {
  return Math.round((Date.parse(dateKey + "T00:00:00Z") - Date.parse(LAUNCH_DATE + "T00:00:00Z")) / MS_PER_DAY);
}

function dateForDay(day) {
  return new Date(Date.parse(LAUNCH_DATE + "T00:00:00Z") + day * MS_PER_DAY).toISOString().slice(0, 10);
}

// ---------- 3. The endless schedule ----------
// Every suburb is used once per "round" in random order. A new round starts when
// they have all been used. A suburb is never allowed back until GAP_DAYS other
// puzzles have been shown, even across the end of a round.
// The same date always gives the same puzzle, for every player.

// A repeatable "random" number between 0 and 1 for a given day
function randomForDay(day) {
  let t = (SCHEDULE_SEED + Math.imul(day + 1, 0x9E3779B1)) >>> 0;
  t = (t + 0x6D2B79F5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const scheduleHistory = [];   // scheduleHistory[day] = the suburb for that day
let bag = [];                 // suburbs not yet used in the current round
const seen = new Set();       // suburbs that have joined the pool so far

// Names of the puzzles that exist on a given date (A to Z)
function answersAvailableOn(dateKey) {
  return PUZZLES
    .filter(function (p) { return !p.from || p.from <= dateKey; })
    .map(function (p) { return p.answer; })
    .sort();
}

function planDay(day) {
  const available = answersAvailableOn(dateForDay(day));

  // Puzzles with a later "from" date join the current round on that date
  available.forEach(function (name) {
    if (!seen.has(name)) {
      seen.add(name);
      bag.push(name);
    }
  });
  // Everything has been used, so start a new round
  if (bag.length === 0) bag = available.slice();

  let pick;
  if (day < PINNED.length) {
    pick = PINNED[day];
  } else {
    const recent = scheduleHistory.slice(-GAP_DAYS);
    let options = bag.filter(function (n) { return recent.indexOf(n) === -1; });
    // The next three lines are safety nets that only matter with fewer than 15 puzzles
    if (options.length === 0) options = available.filter(function (n) { return recent.indexOf(n) === -1; });
    if (options.length === 0) options = available.filter(function (n) { return n !== scheduleHistory[day - 1]; });
    if (options.length === 0) options = available;
    pick = options[Math.floor(randomForDay(day) * options.length)];
  }

  bag = bag.filter(function (n) { return n !== pick; });
  scheduleHistory.push(pick);
}

function getPuzzleForDay(day) {
  day = Math.max(0, day);
  while (scheduleHistory.length <= day) planDay(scheduleHistory.length);
  const name = scheduleHistory[day];
  return PUZZLES.find(function (p) { return p.answer === name; }) || PUZZLES[0];
}

function getTodaysPuzzle() {
  return getPuzzleForDay(dayNumber(getTodayKey()));
}

// Type previewSchedule() in the browser console (F12) to see the next 30 days,
// or previewSchedule(60) for 60 days.
window.previewSchedule = function (howMany) {
  const start = Math.max(0, dayNumber(getTodayKey()));
  const rows = [];
  for (let d = start; d < start + (howMany || 30); d++) {
    rows.push({ date: dateForDay(d), suburb: getPuzzleForDay(d).answer });
  }
  console.table(rows);
};

// Warns in the console (F12) if puzzles.js has a mistake
function checkPuzzleData() {
  const problems = [];
  PUZZLES.forEach(function (p) {
    if (SUBURBS.indexOf(p.answer) === -1) problems.push(p.answer + " is not spelt like a name in SUBURBS");
    if (!Array.isArray(p.clues) || p.clues.length !== MAX_GUESSES) problems.push(p.answer + " needs exactly " + MAX_GUESSES + " clues");
  });
  PINNED.forEach(function (n) {
    if (!PUZZLES.some(function (p) { return p.answer === n; })) problems.push("PINNED suburb " + n + " has no puzzle");
  });
  if (PUZZLES.length <= GAP_DAYS) problems.push("You need at least " + (GAP_DAYS + 1) + " puzzles for a " + GAP_DAYS + "-day gap");
  problems.forEach(function (message) { console.error("puzzles.js: " + message); });
}
checkPuzzleData();

const puzzle = getTodaysPuzzle();
const saveKey = Stats.key("suburbSleuth-" + getTodayKey());

// ---------- 4. Save and load guesses ----------
function loadGuesses() {
  try {
    return JSON.parse(localStorage.getItem(saveKey)) || [];
  } catch (error) {
    return [];
  }
}

function saveGuesses() {
  try {
    localStorage.setItem(saveKey, JSON.stringify(guesses));
  } catch (error) {
    // saving isn't possible, the game still works
  }
}

let guesses = loadGuesses();

// ---------- 5. Grab the page elements ----------
const cluesEl = document.getElementById("clues");
const guessArea = document.getElementById("guess-area");
const attemptsEl = document.getElementById("attempts");
const form = document.getElementById("guess-form");
const input = document.getElementById("guess-input");
const messageEl = document.getElementById("message");
const pastEl = document.getElementById("past-guesses");
const resultEl = document.getElementById("result");

// ---------- 6. Autocorrect ----------

// Words swapped before matching (both the typed text and the suburb names)
const WORD_FIXES = {
  mt: "mount",
  mountain: "mount",
  saint: "st",
  pt: "point"
};

// Nicknames. Left side: lowercase, no punctuation.
// Right side: must match a name in SUBURBS exactly.
const ALIASES = {
  "gap": "The Gap",
  "valley": "Fortitude Valley",
  "the valley": "Fortitude Valley",
  "gabba": "Woolloongabba",
  "the gabba": "Woolloongabba",
  "brisbane": "Brisbane City",
  "brisbane cbd": "Brisbane City",
  "cbd": "Brisbane City",
  "city": "Brisbane City",
  "eight mile": "Eight Mile Plains",
  "cootha": "Mount Coot-tha",
  "moreton": "Moreton Island",
  "lucia": "St Lucia"
};

function has(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

// "Mt. Gravatt!" -> "mount gravatt"
function normalise(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map(function (word) {
      return has(WORD_FIXES, word) ? WORD_FIXES[word] : word;
    })
    .join(" ");
}

// How many single-letter changes turn one word into another
function distance(a, b) {
  const row = [];
  for (let j = 0; j <= b.length; j++) row[j] = j;

  for (let i = 1; i <= a.length; i++) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const old = row[j];
      row[j] = Math.min(
        row[j] + 1,
        row[j - 1] + 1,
        previous + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      previous = old;
    }
  }
  return row[b.length];
}

// Returns { name, changed } or null if nothing matches
function findSuburb(typedText) {
  const cleaned = normalise(typedText);
  if (!cleaned) return null;

  function result(name) {
    return { name: name, changed: name.toLowerCase() !== typedText.trim().toLowerCase() };
  }

  // 1. Exact match after cleaning
  for (const name of SUBURBS) {
    if (normalise(name) === cleaned) return result(name);
  }

  // 2. Nicknames
  if (has(ALIASES, cleaned)) return result(ALIASES[cleaned]);

  // 3. Typos: closest suburb, but only if it is clearly the best
  let best = null;
  let bestDistance = Infinity;
  let secondDistance = Infinity;

  for (const name of SUBURBS) {
    const d = distance(cleaned, normalise(name));
    if (d < bestDistance) {
      secondDistance = bestDistance;
      bestDistance = d;
      best = name;
    } else if (d < secondDistance) {
      secondDistance = d;
    }
  }

  const allowedMistakes = Math.max(1, Math.floor(cleaned.length / 4));
  if (best && bestDistance <= allowedMistakes && bestDistance < secondDistance) {
    return result(best);
  }

  return null;
}

function setMessage(text, isInfo) {
  messageEl.textContent = text;
  messageEl.classList.toggle("info", isInfo === true);
}

// ---------- 7. Game logic ----------
function isCorrect(guess) {
  return guess.toLowerCase() === puzzle.answer.toLowerCase();
}

function getStatus() {
  if (guesses.some(isCorrect)) return "won";
  if (guesses.length >= MAX_GUESSES) return "lost";
  return "playing";
}

// ---------- 8. Draw the page ----------
function render() {
  const status = getStatus();
  const clueCount = status === "playing" ? guesses.length + 1 : puzzle.clues.length;

  // Clues
  cluesEl.innerHTML = "";
  puzzle.clues.forEach(function (text, i) {
    const box = document.createElement("div");
    box.className = "clue";
    if (i < clueCount) {
      box.innerHTML = '<span class="clue-number">' + (i + 1) + "</span><p>" + text + "</p>";
    } else {
      box.classList.add("locked");
      box.innerHTML = '<span class="clue-number">🔒</span><p>Clue ' + (i + 1) + " is locked</p>";
    }
    cluesEl.appendChild(box);
  });

  // Guesses left and past guesses
  attemptsEl.textContent = "Guesses left: " + (MAX_GUESSES - guesses.length);
  pastEl.innerHTML = "";
  guesses.forEach(function (g) {
    const chip = document.createElement("span");
    chip.className = "guess-chip " + (isCorrect(g) ? "correct" : "wrong");
    chip.textContent = (isCorrect(g) ? "✅ " : "❌ ") + g;
    pastEl.appendChild(chip);
  });

  // Show the guess box only while playing
  guessArea.hidden = status !== "playing";

  // End of game message
  if (status === "playing") {
    resultEl.hidden = true;
  } else {
    // Save the result for the stats page (safe to call more than once)
    Stats.record(GAME_ID, getTodayKey(), status === "won", guesses.length);
    const stats = Stats.summary(GAME_ID);

    let heading;
    let line;
    if (status === "won") {
      const word = guesses.length === 1 ? "guess" : "guesses";
      heading = "🎉 You got it!";
      line = "The answer was <strong>" + puzzle.answer + "</strong>. You solved it in " +
        guesses.length + " " + word + ".";
    } else {
      heading = "Not this time";
      line = "The answer was <strong>" + puzzle.answer + "</strong>.";
    }

    const days = stats.currentStreak === 1 ? "day" : "days";
    const streakLine = stats.currentStreak > 0
      ? "🔥 Streak: " + stats.currentStreak + " " + days
      : "Streak: 0 days. Win tomorrow to start a new one!";

    resultEl.innerHTML =
      "<h2>" + heading + "</h2>" +
      "<p>" + line + "</p>" +
      '<p class="streak">' + streakLine + "</p>" +
      '<p><a class="stats-button" href="stats.html?game=' + GAME_ID + '">📊 View your stats</a></p>' +
      "<p>Come back tomorrow for a new puzzle.</p>";
    resultEl.hidden = false;
  }
}

// ---------- 9. When the player guesses ----------
if (form) form.addEventListener("submit", function (event) {   // only on the Sleuth page
  event.preventDefault();
  if (getStatus() !== "playing") return;

  if (!input.value.trim()) {
    setMessage("Type a suburb first.", false);
    return;
  }

  const found = findSuburb(input.value);

  if (!found) {
    setMessage("That's not one of the suburbs in this game. Check the spelling and try again.", false);
    return;
  }
  if (guesses.includes(found.name)) {
    setMessage("You've already guessed " + found.name + ".", false);
    return;
  }

  guesses.push(found.name);
  saveGuesses();
  input.value = "";
  hideSuggestions();

  if (found.changed) {
    setMessage("Autocorrected to " + found.name, true);
  } else {
    setMessage("", false);
  }
  render();
});

// ---------- 10. Suggestions while typing ----------
const suggestionsEl = document.createElement("ul");
suggestionsEl.className = "suggestions";
suggestionsEl.id = "suggestions";
suggestionsEl.hidden = true;
suggestionsEl.setAttribute("role", "listbox");
let highlighted = -1; // which suggestion the arrow keys are on (-1 = none)

function hideSuggestions() {
  suggestionsEl.hidden = true;
  suggestionsEl.innerHTML = "";
  highlighted = -1;
  if (input) {
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }
}

// Names that start with the typed letters come first. From 2 letters on, names
// with a later word that matches are added too, so "gra" also finds Mount Gravatt.
function getSuggestions(typedText) {
  const typed = normalise(typedText);
  if (!typed) return [];
  const unused = SUBURBS.filter(function (name) { return !guesses.includes(name); });
  const starts = unused.filter(function (name) { return normalise(name).startsWith(typed); });
  if (typed.length < 2) return starts;
  const laterWord = unused.filter(function (name) {
    return !starts.includes(name) && normalise(name).includes(" " + typed);
  });
  return starts.concat(laterWord);
}

function chooseSuggestion(name) {
  input.value = name;
  hideSuggestions();
  input.focus();
}

function showSuggestions() {
  const names = getSuggestions(input.value);
  hideSuggestions();
  if (names.length === 0) return;
  names.forEach(function (name, i) {
    const item = document.createElement("li");
    item.id = "suggestion-" + i;
    item.textContent = name;
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", "false");
    // Stops the text box losing focus (and the list closing) before the tap counts
    item.addEventListener("mousedown", function (event) { event.preventDefault(); });
    item.addEventListener("click", function () { chooseSuggestion(name); });
    suggestionsEl.appendChild(item);
  });
  suggestionsEl.hidden = false;
  suggestionsEl.scrollTop = 0;
  input.setAttribute("aria-expanded", "true");

  // Wait a moment, because the browser first does its own scroll to the text box
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(scrollToSuggestions, 60);
}

// If the list runs off the screen (or behind a phone's keyboard), scroll up to show it
let scrollTimer = null;
function scrollToSuggestions() {
  if (suggestionsEl.hidden) return;
  const view = window.visualViewport;
  const screenBottom = view ? view.offsetTop + view.height : window.innerHeight;
  if (suggestionsEl.getBoundingClientRect().bottom > screenBottom) {
    window.scrollBy({ top: form.getBoundingClientRect().top - 60, behavior: "instant" });
  }
}

function highlight(index) {
  const items = suggestionsEl.children;
  highlighted = (index + items.length) % items.length;
  Array.from(items).forEach(function (item, i) {
    item.classList.toggle("highlighted", i === highlighted);
    item.setAttribute("aria-selected", String(i === highlighted));
  });
  items[highlighted].scrollIntoView({ block: "nearest" });
  input.setAttribute("aria-activedescendant", items[highlighted].id);
}

if (form) {
  form.appendChild(suggestionsEl);
  input.removeAttribute("list"); // makes sure the browser's own dark list stays off
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", "suggestions");
  input.setAttribute("aria-expanded", "false");

  input.addEventListener("input", showSuggestions);
  input.addEventListener("blur", hideSuggestions);
  input.addEventListener("keydown", function (event) {
    if (suggestionsEl.hidden) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      highlight(highlighted + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      highlight(highlighted === -1 ? suggestionsEl.children.length - 1 : highlighted - 1);
    } else if (event.key === "Enter" && highlighted !== -1) {
      event.preventDefault(); // fills the box; press Enter again to guess
      chooseSuggestion(suggestionsEl.children[highlighted].textContent);
    } else if (event.key === "Escape") {
      hideSuggestions();
    }
  });
}

// ---------- 11. Testing tools (only active in test mode) ----------
const testMode = Stats.isTestMode();
const resetButton = document.getElementById("reset-button");

if (testMode && resetButton) {
  resetButton.hidden = false;
  resetButton.addEventListener("click", function () {
    guesses = [];
    Stats.remove(GAME_ID, getTodayKey());
    saveGuesses();
    setMessage("", false);
    render();
  });
}

if (form) render(); // other games load this file just for the schedule