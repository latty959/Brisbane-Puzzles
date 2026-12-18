// Shared by every game page and the stats page.
// Saves one record per game per day, then works out everything else from those.
const Stats = (function () {

  // ---------- Test mode ----------
  // Open any page with ?test&date=2026-12-20 to pretend it's that day.
  // Test mode then stays on for this whole browser tab, so the stats page and
  // every other page keep using the fake date.
  // Turn it off with the link in the yellow bar (or ?test=off), or close the tab.
  const TEST_KEY = "bdp-test";

  function loadTestState() {
    const params = new URLSearchParams(window.location.search);

    let saved = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(TEST_KEY));
    } catch (error) {
      // no saved test state
    }
    let state = saved && saved.on ? saved : { on: false, date: null };

    if (params.get("test") === "off") {
      state = { on: false, date: null };
    } else if (params.has("test")) {
      state = { on: true, date: state.date };
      const fake = params.get("date");
      if (/^\d{4}-\d{2}-\d{2}$/.test(fake || "")) {
        state.date = fake;
      }
    }

    try {
      sessionStorage.setItem(TEST_KEY, JSON.stringify(state));
    } catch (error) {
      // can't remember it between pages, but it still works on this page
    }
    return state;
  }

  const testState = loadTestState();

  function showTestBanner() {
    if (!testState.on) return;

    const url = new URL(window.location.href);
    url.searchParams.set("test", "off");
    url.searchParams.delete("date");

    const bar = document.createElement("div");
    bar.className = "test-banner";
    bar.append(
      "🧪 Test mode: " +
        (testState.date ? "pretending it's " + testState.date : "using today's real date") +
        " · test results are saved separately · "
    );
    const link = document.createElement("a");
    link.href = url.toString();
    link.textContent = "Exit test mode";
    bar.append(link);
    document.body.prepend(bar);
  }

  showTestBanner();

  // ---------- Dates ----------

  // Today's date in Brisbane time, like "2026-12-18" (or the fake date in test mode)
  function today() {
    if (testState.on && testState.date) return testState.date;
    return new Date().toLocaleDateString("en-CA", { timeZone: "Australia/Brisbane" });
  }

  function dayBefore(dateKey) {
    const d = new Date(dateKey + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
  }

  // ---------- Saving ----------
  // In test mode everything is saved under different names, so test results
  // never mix with real ones.
  function key(name) {
    return testState.on ? "test-" + name : name;
  }

  function storageKey(gameId) {
    return key("bdp-history-" + gameId);
  }

  function load(gameId) {
    try {
      return JSON.parse(localStorage.getItem(storageKey(gameId))) || {};
    } catch (error) {
      return {};
    }
  }

  function save(gameId, history) {
    try {
      localStorage.setItem(storageKey(gameId), JSON.stringify(history));
    } catch (error) {
      // saving isn't possible, the game still works
    }
  }

  // Save one day's result. Does nothing if that day is already saved.
  function record(gameId, dateKey, won, score) {
    const history = load(gameId);
    if (history[dateKey]) return;
    history[dateKey] = { won: won, score: score };
    save(gameId, history);
  }

  // Delete one day's result (used by the testing reset button)
  function remove(gameId, dateKey) {
    const history = load(gameId);
    delete history[dateKey];
    save(gameId, history);
  }

  // ---------- The numbers ----------
  function summary(gameId) {
    const history = load(gameId);
    const dates = Object.keys(history).sort();
    const todayKey = today();

    let wins = 0;
    let bestStreak = 0;
    let run = 0;
    let lastWinDate = null;
    const distribution = {};

    dates.forEach(function (date) {
      const result = history[date];
      if (result.won) {
        wins++;
        run = lastWinDate === dayBefore(date) ? run + 1 : 1;
        lastWinDate = date;
        bestStreak = Math.max(bestStreak, run);
        distribution[result.score] = (distribution[result.score] || 0) + 1;
      } else {
        run = 0;
      }
    });

    // Current streak: count back from today, or from yesterday if today isn't played yet
    let day = history[todayKey] ? todayKey : dayBefore(todayKey);
    let currentStreak = 0;
    while (history[day] && history[day].won) {
      currentStreak++;
      day = dayBefore(day);
    }

    return {
      played: dates.length,
      wins: wins,
      losses: dates.length - wins,
      winRate: dates.length ? Math.round((wins / dates.length) * 100) : 0,
      currentStreak: currentStreak,
      bestStreak: bestStreak,
      distribution: distribution
    };
  }

  return {
    today: today,
    key: key,
    record: record,
    remove: remove,
    summary: summary,
    isTestMode: function () { return testState.on; }
  };
})();