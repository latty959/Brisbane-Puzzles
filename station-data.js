// ============================================================
// Train stations in order, starting from the city.
// From Queensland Rail's text network map, checked 26 December 2026.
//
// When Merrimac station opens, add "Merrimac" between "Nerang" and
// "Robina" on the Gold Coast line.
// ============================================================
const TRAIN_LINES = [
  { name: "Beenleigh line", end: "Beenleigh", stations: [
    "Central", "Roma Street", "South Brisbane", "South Bank", "Boggo Road", "Dutton Park", "Fairfield",
    "Yeronga", "Yeerongpilly", "Moorooka", "Rocklea", "Salisbury", "Coopers Plains", "Banoon", "Sunnybank",
    "Altandi", "Runcorn", "Fruitgrove", "Kuraby", "Trinder Park", "Woodridge", "Kingston", "Loganlea",
    "Bethania", "Edens Landing", "Holmview", "Beenleigh"] },
  { name: "Caboolture and Sunshine Coast line", end: "Nambour", stations: [
    "Central", "Fortitude Valley", "Bowen Hills", "Eagle Junction", "Northgate", "Petrie", "Dakabin",
    "Narangba", "Burpengary", "Morayfield", "Caboolture", "Elimbah", "Beerburrum", "Glasshouse Mountains",
    "Beerwah", "Landsborough", "Mooloolah", "Eudlo", "Palmwoods", "Woombye", "Nambour"] },
  { name: "Cleveland line", end: "Cleveland", stations: [
    "Central", "Roma Street", "South Brisbane", "South Bank", "Boggo Road", "Buranda", "Coorparoo",
    "Norman Park", "Morningside", "Cannon Hill", "Murarrie", "Hemmant", "Lindum", "Wynnum North", "Wynnum",
    "Wynnum Central", "Manly", "Lota", "Thorneside", "Birkdale", "Wellington Point", "Ormiston", "Cleveland"] },
  { name: "Doomben line", end: "Doomben", stations: [
    "Central", "Fortitude Valley", "Bowen Hills", "Albion", "Wooloowin", "Eagle Junction", "Clayfield",
    "Hendra", "Ascot", "Doomben"] },
  { name: "Ferny Grove line", end: "Ferny Grove", stations: [
    "Central", "Fortitude Valley", "Bowen Hills", "Windsor", "Wilston", "Newmarket", "Alderley", "Enoggera",
    "Gaythorne", "Mitchelton", "Oxford Park", "Grovely", "Keperra", "Ferny Grove"] },
  { name: "Gold Coast line", end: "Varsity Lakes", stations: [
    "Central", "Roma Street", "South Brisbane", "South Bank", "Boggo Road", "Altandi", "Loganlea",
    "Beenleigh", "Ormeau", "Pimpama", "Coomera", "Hope Island", "Helensvale", "Nerang", "Robina",
    "Varsity Lakes"] },
  { name: "Ipswich and Rosewood line", end: "Rosewood", stations: [
    "Central", "Roma Street", "Milton", "Auchenflower", "Toowong", "Taringa", "Indooroopilly", "Chelmer",
    "Graceville", "Sherwood", "Corinda", "Oxley", "Darra", "Wacol", "Gailes", "Goodna", "Redbank",
    "Riverview", "Dinmore", "Ebbw Vale", "Bundamba", "Booval", "East Ipswich", "Ipswich", "Thomas Street",
    "Wulkuraka", "Karrabin", "Walloon", "Thagoona", "Rosewood"] },
  { name: "Redcliffe Peninsula line", end: "Kippa-Ring", stations: [
    "Central", "Fortitude Valley", "Bowen Hills", "Eagle Junction", "Northgate", "Virginia", "Sunshine",
    "Geebung", "Zillmere", "Carseldine", "Bald Hills", "Strathpine", "Bray Park", "Lawnton", "Kallangur",
    "Murrumba Downs", "Mango Hill", "Mango Hill East", "Rothwell", "Kippa-Ring"] },
  { name: "Shorncliffe line", end: "Shorncliffe", stations: [
    "Central", "Fortitude Valley", "Bowen Hills", "Albion", "Wooloowin", "Eagle Junction", "Toombul",
    "Nundah", "Northgate", "Bindha", "Banyo", "Nudgee", "Boondall", "North Boondall", "Deagon", "Sandgate",
    "Shorncliffe"] },
  { name: "Springfield line", end: "Springfield Central", stations: [
    "Central", "Roma Street", "Milton", "Auchenflower", "Toowong", "Taringa", "Indooroopilly", "Chelmer",
    "Graceville", "Sherwood", "Corinda", "Oxley", "Darra", "Richlands", "Springfield", "Springfield Central"] }
];