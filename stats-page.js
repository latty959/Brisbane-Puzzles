// The games on the site. When you build a new game, fill in its page,
// scoreLabel and scores. Games with page: null show "coming soon".
// "scores" are the possible results (1 to 5 guesses, for example).
const GAMES = [
  { id: "suburb-sleuth", name: "Suburb Sleuth", icon: "🔍", page: "suburb-sleuth.html",
    scoreLabel: "Guesses needed to solve", scores: [1, 2, 3, 4, 5] },
  { id: "higher-lower", name: "Higher or Lower", icon: "↕️", page: "higher-lower.html",
    scoreLabel: "Winning scores (7 or more out of 10)", scores: [10, 9, 8, 7] },
  { id: "pin-it", name: "Pin It", icon: "📍", page: "pin-it.html",
    scoreLabel: "Stars earned (weekly puzzle)", scores: [5, 4, 3, 2] },
  { id: "suburb-hop", name: "Suburb Hop", icon: "🧭", page: "suburb-hop.html",
    scoreLabel: "Extra tries used (0 is a perfect trip)", scores: [0, 1, 2, 3] },
  { id: "all-stations", name: "All Stations", icon: "🚆", page: "all-stations.html",
    scoreLabel: "Checks needed to solve", scores: [1, 2, 3, 4] },
  { id: "brissie-timeline", name: "Brissie Timeline", icon: "⏳", page: "brissie-timeline.html",
    scoreLabel: "Winning scores (4 or more out of 6)", scores: [6, 5, 4] }
];

const tabsEl = document.getElementById("tabs");
const statGridEl = document.getElementById("stat-grid");
const distHeadingEl = document.getElementById("dist-heading");
const distEl = document.getElementById("distribution");
const emptyNoteEl = document.getElementById("empty-note");
const playLink = document.getElementById("play-link");

function makeTile(number, label) {
  const tile = document.createElement("div");
  tile.className = "stat";
  tile.innerHTML =
    '<span class="stat-number">' + number + '</span><span class="stat-label">' + label + "</span>";
  return tile;
}

function makeBar(label, count, max, isLoss) {
  const row = document.createElement("div");
  row.className = "bar-row";
  const width = max > 0 ? (count / max) * 100 : 0;
  row.innerHTML =
    '<span class="bar-label">' + label + "</span>" +
    '<div class="bar-track"><div class="bar-fill' + (isLoss ? " lost" : "") +
    '" style="width:' + width + '%">' + count + "</div></div>";
  return row;
}

function showGame(id) {
  const game = GAMES.find(function (g) { return g.id === id; }) || GAMES[0];

  // Highlight the active tab
  document.querySelectorAll(".tab").forEach(function (tab) {
    tab.classList.toggle("active", tab.dataset.id === game.id);
  });

  // Games that aren't built yet
  const built = Boolean(game.page);
  statGridEl.hidden = !built;
  distHeadingEl.hidden = !built;
  distEl.hidden = !built;
  playLink.hidden = !built;
  emptyNoteEl.hidden = true;

  if (!built) {
    emptyNoteEl.textContent = game.name + " is coming soon.";
    emptyNoteEl.hidden = false;
    return;
  }

  const s = Stats.summary(game.id);

  // The four number tiles
  statGridEl.innerHTML = "";
  statGridEl.appendChild(makeTile(s.played, "Played"));
  statGridEl.appendChild(makeTile(s.winRate + "%", "Win rate"));
  statGridEl.appendChild(makeTile("🔥 " + s.currentStreak, "Current streak"));
  statGridEl.appendChild(makeTile(s.bestStreak, "Best streak"));

  // The bar chart
  distHeadingEl.textContent = game.scoreLabel;
  distEl.innerHTML = "";
  const counts = game.scores.map(function (n) { return s.distribution[n] || 0; });
  const max = Math.max(s.losses, ...counts);

  game.scores.forEach(function (n, i) {
    distEl.appendChild(makeBar(n, counts[i], max, false));
  });
  distEl.appendChild(makeBar("Missed", s.losses, max, true));

  emptyNoteEl.textContent = "No games played yet. Go and play!";
  emptyNoteEl.hidden = s.played > 0;
  playLink.href = game.page;
}

// Build the tabs
GAMES.forEach(function (game) {
  const tab = document.createElement("button");
  tab.className = "tab";
  tab.dataset.id = game.id;
  tab.textContent = game.icon + " " + game.name;
  tab.addEventListener("click", function () { showGame(game.id); });
  tabsEl.appendChild(tab);
});

// Open the tab named in the address, like stats.html?game=suburb-sleuth
showGame(new URLSearchParams(window.location.search).get("game"));