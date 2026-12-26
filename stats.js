// Shared by every game page and the stats page.
const Stats = (function () {
  const TEST_KEY = "bdp-test";
  // Games with one puzzle a week. Their streaks count weeks, not days.
  const WEEKLY_GAMES = ["pin-it"];
  function loadTestState() {
    const params = new URLSearchParams(window.location.search);
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(TEST_KEY)); } catch (error) {}
    let state = saved && saved.on ? saved : { on: false, date: null };
    if (params.get("test") === "off") {
      state = { on: false, date: null };
    } else if (params.has("test")) {
      state = { on: true, date: state.date };
      const fake = params.get("date");
      if (/^\d{4}-\d{2}-\d{2}$/.test(fake || "")) state.date = fake;
    }
    try { sessionStorage.setItem(TEST_KEY, JSON.stringify(state)); } catch (error) {}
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
    bar.append("🧪 Test mode: " + (testState.date ? "pretending it's " + testState.date : "using today's real date") + " · test results are saved separately · ");
    const link = document.createElement("a");
    link.href = url.toString();
    link.textContent = "Exit test mode";
    bar.append(link);
    document.body.prepend(bar);
  }
  showTestBanner();
  function today() {
    if (testState.on && testState.date) return testState.date;
    return new Date().toLocaleDateString("en-CA", { timeZone: "Australia/Brisbane" });
  }
  function daysBefore(dateKey, days) {
    const d = new Date(dateKey + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() - days);
    return d.toISOString().slice(0, 10);
  }
  // The Monday of the week that a date is in
  function startOfWeek(dateKey) {
    const weekday = new Date(dateKey + "T00:00:00Z").getUTCDay(); // Sunday = 0
    return daysBefore(dateKey, (weekday + 6) % 7);
  }
  function key(name) { return testState.on ? "test-" + name : name; }
  function storageKey(gameId) { return key("bdp-history-" + gameId); }
  function load(gameId) {
    try { return JSON.parse(localStorage.getItem(storageKey(gameId))) || {}; } catch (error) { return {}; }
  }
  function save(gameId, history) {
    try { localStorage.setItem(storageKey(gameId), JSON.stringify(history)); } catch (error) {}
  }
  function record(gameId, dateKey, won, score) {
    const history = load(gameId);
    if (history[dateKey]) return;
    history[dateKey] = { won: won, score: score };
    save(gameId, history);
  }
  function remove(gameId, dateKey) {
    const history = load(gameId);
    delete history[dateKey];
    save(gameId, history);
  }
  function summary(gameId) {
    const history = load(gameId);
    const dates = Object.keys(history).sort();
    const weekly = WEEKLY_GAMES.indexOf(gameId) !== -1;
    const todayKey = weekly ? startOfWeek(today()) : today();
    function dayBefore(dateKey) { return daysBefore(dateKey, weekly ? 7 : 1); }
    let wins = 0, bestStreak = 0, run = 0, lastWinDate = null;
    const distribution = {};
    dates.forEach(function (date) {
      const result = history[date];
      if (result.won) {
        wins++;
        run = lastWinDate === dayBefore(date) ? run + 1 : 1;
        lastWinDate = date;
        bestStreak = Math.max(bestStreak, run);
        distribution[result.score] = (distribution[result.score] || 0) + 1;
      } else { run = 0; }
    });
    let day = history[todayKey] ? todayKey : dayBefore(todayKey);
    let currentStreak = 0;
    while (history[day] && history[day].won) { currentStreak++; day = dayBefore(day); }
    return { played: dates.length, wins: wins, losses: dates.length - wins,
      winRate: dates.length ? Math.round((wins / dates.length) * 100) : 0,
      currentStreak: currentStreak, bestStreak: bestStreak, distribution: distribution };
  }
  return { today: today, startOfWeek: startOfWeek, key: key, record: record, remove: remove, summary: summary,
    isTestMode: function () { return testState.on; } };
})();