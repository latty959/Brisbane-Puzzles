// ---------- 1. Settings ----------
const MAX_GUESSES = 5;
const LAUNCH_DATE = "2026-12-18"; // the first day puzzle #1 appears
const GAME_ID = "suburb-sleuth"; // used to save this game's stats

const SUBURBS = [
  "Acacia Ridge", "Algester", "Ascot", "Balmoral", "Brisbane City",
  "Bulimba", "Calamvale", "Carindale", "Chermside", "Coorparoo",
  "Ferny Grove", "Fortitude Valley", "Hamilton", "Hawthorne", "Herston",
  "Inala", "Indooroopilly", "Kangaroo Point", "Kelvin Grove", "Manly",
  "Mount Gravatt", "New Farm", "Paddington", "Runcorn", "Shorncliffe",
  "St Lucia", "Stafford", "Sunnybank", "The Gap", "Toowong",
  "West End", "Woolloongabba", "Wynnum"
];

const PUZZLES = [
  {
    // Fri 18 Dec 2026
    answer: "Chermside",
    clues: [
      "About 11,000 to 12,000 people live here (2021 Census).",
      "The most common ancestry here is English, reported by around 30% of residents.",
      "This suburb is on Brisbane's northside.",
      "Its name is a single word with 9 letters.",
      "It starts with the letter C."
    ]
  },
  {
    // Sat 19 Dec 2026
    answer: "Kelvin Grove",
    clues: [
      "Its population is somewhere between 7,000 and 8,000.",
      "Around 29% of residents report English ancestry, the most common answer.",
      "It is in Brisbane's inner north-west, close to the CBD.",
      "Its name has 11 letters across 2 words.",
      "It starts with the letter K."
    ]
  },
  {
    // Sun 20 Dec 2026
    answer: "Inala",
    clues: [
      "About 15,000 to 16,000 people live here (2021 Census).",
      "The most common ancestry here is Vietnamese, reported by around 28% of residents.",
      "It is in Brisbane's south-west.",
      "Its name is a single word with 5 letters.",
      "It starts with the letter I."
    ]
  },
  {
    // Mon 21 Dec 2026
    answer: "Mount Gravatt",
    clues: [
      "About 3,000 to 4,000 people live here (2021 Census).",
      "Around 33% of residents report English ancestry, the most common answer.",
      "It is on Brisbane's southside.",
      "Its name has 12 letters across 2 words.",
      "It starts with the letter M."
    ]
  },
  {
    // Tue 22 Dec 2026
    answer: "Shorncliffe",
    clues: [
      "Its population is somewhere between 1,500 and 2,000.",
      "Around 46% of residents report English ancestry, the most common answer.",
      "It is in Brisbane's far north-east, beside Moreton Bay.",
      "Its name is a single word with 11 letters.",
      "It starts with the letter S."
    ]
  },
  {
    // Wed 23 Dec 2026
    answer: "Ferny Grove",
    clues: [
      "Its population is somewhere between 5,000 and 6,000.",
      "The most common ancestry here is English, reported by around 42% of residents.",
      "It is on the north-western edge of Brisbane.",
      "Its name has 10 letters across 2 words.",
      "It starts with the letter F."
    ]
  },
  {
    // Thu 24 Dec 2026
    answer: "Kangaroo Point",
    clues: [
      "About 9,000 to 10,000 people live here (2021 Census).",
      "Around 35% of residents report English ancestry, the most common answer.",
      "It is in Brisbane's inner south-east, close to the CBD.",
      "Its name has 13 letters across 2 words.",
      "It starts with the letter K."
    ]
  },
  {
    // Fri 25 Dec 2026
    answer: "Indooroopilly",
    clues: [
      "About 13,000 to 14,000 people live here (2021 Census).",
      "Around 29% of residents report English ancestry, the most common answer.",
      "It is in Brisbane's west.",
      "Its name is a single word with 13 letters.",
      "It starts with the letter I."
    ]
  },
  {
    // Sat 26 Dec 2026
    answer: "West End",
    clues: [
      "At the 2021 Census, between 14,000 and 15,000 people lived here.",
      "The most common ancestry here is English, reported by around 30% of residents.",
      "It is in Brisbane's inner south-west, close to the CBD.",
      "Its name has 7 letters across 2 words.",
      "It starts with the letter W."
    ]
  },
  {
    // Sun 27 Dec 2026
    answer: "Brisbane City",
    clues: [
      "At the 2021 Census, between 12,000 and 13,000 people lived here.",
      "Around 24% of residents report English ancestry, the most common answer.",
      "It is right in the middle of Brisbane.",
      "Its name has 12 letters across 2 words.",
      "It starts with the letter B."
    ]
  },
  {
    // Mon 28 Dec 2026
    answer: "Woolloongabba",
    clues: [
      "About 8,000 to 9,000 people live here (2021 Census).",
      "The most common ancestry here is English, reported by around 27% of residents.",
      "It is in Brisbane's inner south, a few kilometres from the CBD.",
      "Its name is a single word with 13 letters.",
      "It starts with the letter W."
    ]
  }
];

// ---------- 3. Work out today's puzzle ----------
function getTodayKey() {
  // Today's date in Brisbane time, like "2026-12-18" (comes from stats.js)
  return Stats.today();
}

function getTodaysPuzzle() {
  const msPerDay = 24 * 60 * 60 * 1000;
  const days = Math.round((new Date(getTodayKey()) - new Date(LAUNCH_DATE)) / msPerDay);
  const index = ((days % PUZZLES.length) + PUZZLES.length) % PUZZLES.length;
  return PUZZLES[index];
}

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

// Words swapped before matching (both the typed text and suburb names)
const WORD_FIXES = {
  mt: "mount",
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
  "city": "Brisbane City"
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
form.addEventListener("submit", function (event) {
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

  if (found.changed) {
    setMessage("Autocorrected to " + found.name, true);
  } else {
    setMessage("", false);
  }
  render();
});

// ---------- 10. Testing tools (only active with ?test in the address) ----------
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

render();