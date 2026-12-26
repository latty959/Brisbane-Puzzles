    // ============================================================
// Pin It: one new place every week, starting on Monday
// Needs stats.js and Leaflet loaded first.
// ============================================================
(function () {
  // ---------- 1. The places, one per week, in this order ----------
  // To add more, put new lines at the END so earlier weeks don't change.
  // spot is [latitude, longitude].
  const PLACES = [
    { name: "the Story Bridge",                   spot: [-27.4635, 153.0358] },
    { name: "Lone Pine Koala Sanctuary",          spot: [-27.5329, 152.9693] },
    { name: "the Gabba",                          spot: [-27.4858, 153.0381] },
    { name: "Newstead House",                     spot: [-27.4426, 153.0460] },
    { name: "the Walter Taylor Bridge",           spot: [-27.5058, 152.9736] },
    { name: "Suncorp Stadium",                    spot: [-27.4647, 153.0094] },
    { name: "the Gateway Bridge",                 spot: [-27.4447, 153.1010] },
    { name: "Boggo Road Gaol",                    spot: [-27.4951, 153.0285] },
    { name: "Brisbane City Hall",                 spot: [-27.4689, 153.0236] },
    { name: "the Brisbane Powerhouse",            spot: [-27.4681, 153.0534] }
  ];

  // ---------- 2. Settings ----------
  const GAME_ID = "pin-it";
  const FIRST_MONDAY = "2026-12-21"; // week 1
  // Stars for being this close, in metres. Further away than the last one is a miss.
  const STARS = [
    { stars: 5, within: 250 },
    { stars: 4, within: 500 },
    { stars: 3, within: 1000 },
    { stars: 2, within: 2000 }
  ];
  const GUESSING_ZOOM = 13; // stops players zooming in to read the names of places

  // ---------- 3. This week's place ----------
  const monday = Stats.startOfWeek(Stats.today());
  const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;
  const week = Math.max(0, Math.round((Date.parse(monday) - Date.parse(FIRST_MONDAY)) / MS_PER_WEEK));
  const place = PLACES[week % PLACES.length]; // starts again after the last place
  const saveKey = Stats.key("pinIt-" + monday);

  function el(id) { return document.getElementById(id); }
  el("pin-place").textContent = place.name;
  el("pin-week").textContent = "Week " + (week + 1) + " · one guess · new place every Monday";

  // ---------- 4. The map ----------
  const map = L.map("map", { minZoom: 10, maxZoom: GUESSING_ZOOM }).setView([-27.47, 153.02], 11);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 17,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  let pin = null;
  let locked = false;

  function placePin(spot) {
    if (pin) pin.setLatLng(spot);
    else pin = L.marker(spot).addTo(map);
    el("lock-in").disabled = false;
  }

  map.on("click", function (event) {
    if (!locked) placePin(event.latlng);
  });

  // ---------- 5. Locking in and showing the result ----------
  function showResult() {
    locked = true;
    el("lock-in").hidden = true;
    map.setMaxZoom(17); // the answer is out, so zooming in is fine now

    const guess = pin.getLatLng();
    L.circleMarker(place.spot, { radius: 10, color: "green", fillOpacity: 0.8 }).addTo(map);
    const line = L.polyline([guess, place.spot], { dashArray: "6" }).addTo(map);
    map.fitBounds(line.getBounds(), { padding: [40, 40], maxZoom: 15 });

    const metres = map.distance(guess, place.spot);
    const band = STARS.find(function (b) { return metres <= b.within; });
    const stars = band ? band.stars : 0;

    // Save for the stats page (safe to call more than once)
    Stats.record(GAME_ID, monday, stars > 0, stars);
    const streak = Stats.summary(GAME_ID).currentStreak;

    const away = metres < 1000 ? Math.round(metres) + " m" : (metres / 1000).toFixed(1) + " km";
    el("pin-result").innerHTML =
      "<h2>" + (stars ? "⭐".repeat(stars) : "Not this week") + "</h2>" +
      "<p>You were <strong>" + away + "</strong> away. The green dot is " + place.name + ".</p>" +
      '<p class="streak">' + (streak
        ? "🔥 Streak: " + streak + (streak === 1 ? " week" : " weeks")
        : "Get within 2 km to start a streak.") + "</p>" +
      '<p><a class="stats-button" href="stats.html?game=' + GAME_ID + '">📊 View your stats</a></p>' +
      "<p>Come back on Monday for a new place.</p>";
    el("pin-result").hidden = false;
  }

  el("lock-in").addEventListener("click", function () {
    const guess = pin.getLatLng();
    try { localStorage.setItem(saveKey, JSON.stringify([guess.lat, guess.lng])); } catch (error) {}
    showResult();
  });

  // Already played this week? Show the result again.
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(saveKey)); } catch (error) {}
  if (Array.isArray(saved)) {
    placePin(saved);
    showResult();
  }

  // ---------- 6. Testing tool (only in test mode) ----------
  if (Stats.isTestMode()) {
    el("pin-reset").hidden = false;
    el("pin-reset").addEventListener("click", function () {
      Stats.remove(GAME_ID, monday);
      try { localStorage.removeItem(saveKey); } catch (error) {}
      window.location.reload();
    });
  }
})();