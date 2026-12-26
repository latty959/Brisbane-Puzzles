// ============================================================
// Suburb Sleuth data: the suburb list and the puzzles.
// This file is loaded before suburb-sleuth.js.
//
// HOW TO ADD A PUZZLE LATER
//  1. Copy a { answer, from, clues } block into PUZZLES (any position).
//  2. "answer" must be spelt exactly like the name in SUBURBS below.
//  3. "clues" needs exactly 5 clues, hardest first, easiest last.
//  4. "from" is the first day it may appear. Use TOMORROW's date or later,
//     like from: "2027-01-05". Without "from" a puzzle counts as part of the
//     launch pool, which would change days that players have already seen.
//
// Puzzle sources: ABS 2021 Census QuickStats (population and languages used
// at home). The "where in Brisbane" clues are written by hand.
// ============================================================

// ---------- Every suburb players can guess (A to Z) ----------
const SUBURBS = [
  "Acacia Ridge", "Albion", "Algester", "Annerley",
  "Archerfield", "Ascot", "Ashgrove", "Balmoral",
  "Boondall", "Bowen Hills", "Brisbane City", "Bulimba",
  "Calamvale", "Cannon Hill", "Carindale", "Carseldine",
  "Chermside", "Coopers Plains", "Coorparoo", "Corinda",
  "Drewvale", "Dutton Park", "Eagle Farm", "Eight Mile Plains",
  "Ferny Grove", "Forest Lake", "Fortitude Valley", "Hamilton",
  "Hawthorne", "Herston", "Holland Park", "Inala",
  "Indooroopilly", "Kangaroo Point", "Kelvin Grove", "Kenmore",
  "Macgregor", "Manly", "Mansfield", "Moreton Island",
  "Morningside", "Mount Coot-tha", "Mount Crosby", "Mount Gravatt",
  "New Farm", "Newstead", "Nudgee", "Oxley",
  "Paddington", "Pallara", "Parkinson", "Robertson",
  "Rochedale", "Rocklea", "Runcorn", "Salisbury",
  "Shorncliffe", "South Brisbane", "St Lucia", "Stafford",
  "Stretton", "Sunnybank", "Sunnybank Hills", "The Gap",
  "Toowong", "Upper Mount Gravatt", "West End", "Wishart",
  "Woolloongabba", "Wynnum", "Yeronga", "Zillmere"
];

// ---------- Puzzles (A to Z) ----------
// Still to write (they can be guessed, but cannot be the daily answer yet):
//   Carseldine, Eagle Farm, Mount Coot-tha, St Lucia, Yeronga
const PUZZLES = [
  {
    answer: "Acacia Ridge",
    clues: [
      "Its population is somewhere between 7,000 and 8,000.",
      "The 2nd most spoken language at home here (after English) is Somali, used by 2.8% of residents.",
      "It is on Brisbane's southside.",
      "Its name has 11 letters across 2 words.",
      "It starts with the letter A."
    ]
  },
  {
    answer: "Albion",
    clues: [
      "Its population is somewhere between 3,000 and 4,000.",
      "The 2nd most spoken language at home here (after English) is Spanish, used by 1.7% of residents.",
      "It is in Brisbane's inner north.",
      "Its name is a single word with 6 letters.",
      "It starts with the letter A."
    ]
  },
  {
    answer: "Algester",
    clues: [
      "Its population is somewhere between 9,000 and 10,000.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 9.7% of residents.",
      "It is on Brisbane's southside.",
      "Its name is a single word with 8 letters.",
      "It starts with the letter A."
    ]
  },
  {
    answer: "Annerley",
    clues: [
      "Its population is somewhere between 11,000 and 12,000.",
      "The 2nd most spoken language at home here (after English) is Spanish, used by 2.0% of residents.",
      "It is in Brisbane's inner south.",
      "Its name is a single word with 8 letters.",
      "It starts with the letter A."
    ]
  },
  {
    answer: "Archerfield",
    clues: [
      "At the 2021 Census, between 500 and 1,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Vietnamese, used by 3.2% of residents.",
      "It is in Brisbane's south-west.",
      "Its name is a single word with 11 letters.",
      "It starts with the letter A."
    ]
  },
  {
    answer: "Ascot",
    clues: [
      "About 6,000 to 7,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 1.7% of residents.",
      "It is in Brisbane's inner north-east.",
      "Its name is a single word with 5 letters.",
      "It starts with the letter A."
    ]
  },
  {
    answer: "Ashgrove",
    clues: [
      "About 13,000 to 14,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Spanish, used by 1.0% of residents.",
      "It is in Brisbane's inner north-west.",
      "Its name is a single word with 8 letters.",
      "It starts with the letter A."
    ]
  },
  {
    answer: "Balmoral",
    clues: [
      "Its population is somewhere between 4,000 and 5,000.",
      "The 2nd most spoken language at home here (after English) is Spanish, used by 1.3% of residents.",
      "It is in Brisbane's inner east.",
      "Its name is a single word with 8 letters.",
      "It starts with the letter B."
    ]
  },
  {
    answer: "Boondall",
    clues: [
      "About 9,000 to 10,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Punjabi, used by 2.5% of residents.",
      "It is on Brisbane's northside, near Moreton Bay.",
      "Its name is a single word with 8 letters.",
      "It starts with the letter B."
    ]
  },
  {
    answer: "Bowen Hills",
    clues: [
      "About 4,000 to 5,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Spanish, used by 4.9% of residents.",
      "It is in Brisbane's inner north, close to the CBD.",
      "Its name has 10 letters across 2 words.",
      "It starts with the letter B."
    ]
  },
  {
    answer: "Brisbane City",
    clues: [
      "At the 2021 Census, between 12,000 and 13,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 10.6% of residents.",
      "It is right in the middle of Brisbane.",
      "Its name has 12 letters across 2 words.",
      "It starts with the letter B."
    ]
  },
  {
    answer: "Bulimba",
    clues: [
      "At the 2021 Census, between 7,000 and 8,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Spanish, used by 1.6% of residents.",
      "It is in Brisbane's inner east.",
      "Its name is a single word with 7 letters.",
      "It starts with the letter B."
    ]
  },
  {
    answer: "Calamvale",
    clues: [
      "Its population is somewhere between 17,000 and 18,000.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 21.4% of residents.",
      "It is in Brisbane's outer south.",
      "Its name is a single word with 9 letters.",
      "It starts with the letter C."
    ]
  },
  {
    answer: "Cannon Hill",
    clues: [
      "About 6,000 to 7,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 2.0% of residents.",
      "It is on Brisbane's east side.",
      "Its name has 10 letters across 2 words.",
      "It starts with the letter C."
    ]
  },
  {
    answer: "Carindale",
    clues: [
      "At the 2021 Census, between 16,000 and 17,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 6.5% of residents.",
      "It is on Brisbane's east side.",
      "Its name is a single word with 9 letters.",
      "It starts with the letter C."
    ]
  },
  {
    answer: "Chermside",
    clues: [
      "About 11,000 to 12,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 2.7% of residents.",
      "This suburb is on Brisbane's northside.",
      "Its name is a single word with 9 letters.",
      "It starts with the letter C."
    ]
  },
  {
    answer: "Coopers Plains",
    clues: [
      "At the 2021 Census, between 5,000 and 6,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 10.8% of residents.",
      "It is on Brisbane's southside.",
      "Its name has 13 letters across 2 words.",
      "It starts with the letter C."
    ]
  },
  {
    answer: "Coorparoo",
    clues: [
      "At the 2021 Census, between 18,000 and 19,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Nepali, used by 1.7% of residents.",
      "It is in Brisbane's inner south-east.",
      "Its name is a single word with 9 letters.",
      "It starts with the letter C."
    ]
  },
  {
    answer: "Corinda",
    clues: [
      "At the 2021 Census, between 5,000 and 6,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Vietnamese, used by 1.9% of residents.",
      "It is in Brisbane's south-west.",
      "Its name is a single word with 7 letters.",
      "It starts with the letter C."
    ]
  },
  {
    answer: "Drewvale",
    clues: [
      "Its population is somewhere between 4,000 and 5,000.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 10.2% of residents.",
      "It is in Brisbane's outer south.",
      "Its name is a single word with 8 letters.",
      "It starts with the letter D."
    ]
  },
  {
    answer: "Dutton Park",
    clues: [
      "At the 2021 Census, between 2,000 and 3,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Greek, used by 3.5% of residents.",
      "It is in Brisbane's inner south, close to the CBD.",
      "Its name has 10 letters across 2 words.",
      "It starts with the letter D."
    ]
  },
  {
    answer: "Eight Mile Plains",
    clues: [
      "About 15,000 to 16,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 19.5% of residents.",
      "It is on Brisbane's southside.",
      "Its name has 15 letters across 3 words.",
      "It starts with the letter E."
    ]
  },
  {
    answer: "Ferny Grove",
    clues: [
      "Its population is somewhere between 5,000 and 6,000.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 0.6% of residents.",
      "It is on the north-western edge of Brisbane.",
      "Its name has 10 letters across 2 words.",
      "It starts with the letter F."
    ]
  },
  {
    answer: "Forest Lake",
    clues: [
      "Its population is somewhere between 22,000 and 23,000.",
      "The 2nd most spoken language at home here (after English) is Vietnamese, used by 8.2% of residents.",
      "It is in Brisbane's south-west.",
      "Its name has 10 letters across 2 words.",
      "It starts with the letter F."
    ]
  },
  {
    answer: "Fortitude Valley",
    clues: [
      "About 9,000 to 10,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Spanish, used by 4.8% of residents.",
      "It is in Brisbane's inner north, right next to the CBD.",
      "Its name has 15 letters across 2 words.",
      "It starts with the letter F."
    ]
  },
  {
    answer: "Hamilton",
    clues: [
      "About 8,000 to 9,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 2.8% of residents.",
      "It is in Brisbane's inner north-east.",
      "Its name is a single word with 8 letters.",
      "It starts with the letter H."
    ]
  },
  {
    answer: "Hawthorne",
    clues: [
      "Its population is somewhere between 5,000 and 6,000.",
      "The 2nd most spoken language at home here (after English) is Spanish, used by 1.4% of residents.",
      "It is in Brisbane's inner east.",
      "Its name is a single word with 9 letters.",
      "It starts with the letter H."
    ]
  },
  {
    answer: "Herston",
    clues: [
      "About 2,000 to 3,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 4.0% of residents.",
      "It is in Brisbane's inner north.",
      "Its name is a single word with 7 letters.",
      "It starts with the letter H."
    ]
  },
  {
    answer: "Holland Park",
    clues: [
      "At the 2021 Census, between 8,000 and 9,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 1.3% of residents.",
      "It is in Brisbane's inner south-east.",
      "Its name has 11 letters across 2 words.",
      "It starts with the letter H."
    ]
  },
  {
    answer: "Inala",
    clues: [
      "About 15,000 to 16,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Vietnamese, used by 30.7% of residents.",
      "It is in Brisbane's south-west.",
      "Its name is a single word with 5 letters.",
      "It starts with the letter I."
    ]
  },
  {
    answer: "Indooroopilly",
    clues: [
      "About 13,000 to 14,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 10.3% of residents.",
      "It is in Brisbane's west.",
      "Its name is a single word with 13 letters.",
      "It starts with the letter I."
    ]
  },
  {
    answer: "Kangaroo Point",
    clues: [
      "About 9,000 to 10,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Spanish, used by 2.8% of residents.",
      "It is in Brisbane's inner south-east, close to the CBD.",
      "Its name has 13 letters across 2 words.",
      "It starts with the letter K."
    ]
  },
  {
    answer: "Kelvin Grove",
    clues: [
      "Its population is somewhere between 7,000 and 8,000.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 7.4% of residents.",
      "It is in Brisbane's inner north-west, close to the CBD.",
      "Its name has 11 letters across 2 words.",
      "It starts with the letter K."
    ]
  },
  {
    answer: "Kenmore",
    clues: [
      "At the 2021 Census, between 9,000 and 10,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 4.1% of residents.",
      "It is in Brisbane's west.",
      "Its name is a single word with 7 letters.",
      "It starts with the letter K."
    ]
  },
  {
    answer: "Macgregor",
    clues: [
      "Its population is somewhere between 5,000 and 6,000.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 24.8% of residents.",
      "It is on Brisbane's southside.",
      "Its name is a single word with 9 letters.",
      "It starts with the letter M."
    ]
  },
  {
    answer: "Manly",
    clues: [
      "Its population is somewhere between 4,000 and 5,000.",
      "Besides English, the most spoken languages at home here are German and French, tied at 0.5% of residents each.",
      "It is on Brisbane's eastern bayside.",
      "Its name is a single word with 5 letters.",
      "It starts with the letter M."
    ]
  },
  {
    answer: "Mansfield",
    clues: [
      "Its population is somewhere between 8,000 and 9,000.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 6.9% of residents.",
      "It is in Brisbane's south-east.",
      "Its name is a single word with 9 letters.",
      "It starts with the letter M."
    ]
  },
  {
    answer: "Moreton Island",
    clues: [
      "Its population is under 500.",
      "The 2nd most spoken language at home here (after English) is Tagalog, used by 3.3% of residents.",
      "It is an island in Moreton Bay, off Brisbane's coast.",
      "Its name has 13 letters across 2 words.",
      "It starts with the letter M."
    ]
  },
  {
    answer: "Morningside",
    clues: [
      "At the 2021 Census, between 11,000 and 12,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Spanish, used by 1.3% of residents.",
      "It is in Brisbane's inner east.",
      "Its name is a single word with 11 letters.",
      "It starts with the letter M."
    ]
  },
  {
    answer: "Mount Crosby",
    clues: [
      "About 1,500 to 2,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Spanish, used by 0.8% of residents.",
      "It is on the far western edge of Brisbane.",
      "Its name has 11 letters across 2 words.",
      "It starts with the letter M."
    ]
  },
  {
    answer: "Mount Gravatt",
    clues: [
      "About 3,000 to 4,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 3.1% of residents.",
      "It is on Brisbane's southside.",
      "Its name has 12 letters across 2 words.",
      "It starts with the letter M."
    ]
  },
  {
    answer: "New Farm",
    clues: [
      "At the 2021 Census, between 12,000 and 13,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Italian, used by 2.1% of residents.",
      "It is in Brisbane's inner north-east, close to the CBD.",
      "Its name has 7 letters across 2 words.",
      "It starts with the letter N."
    ]
  },
  {
    answer: "Newstead",
    clues: [
      "Its population is somewhere between 7,000 and 8,000.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 2.9% of residents.",
      "It is in Brisbane's inner north-east, close to the CBD.",
      "Its name is a single word with 8 letters.",
      "It starts with the letter N."
    ]
  },
  {
    answer: "Nudgee",
    clues: [
      "Its population is somewhere between 4,000 and 5,000.",
      "The 2nd most spoken language at home here (after English) is Spanish, used by 1.1% of residents.",
      "It is in Brisbane's north-east.",
      "Its name is a single word with 6 letters.",
      "It starts with the letter N."
    ]
  },
  {
    answer: "Oxley",
    clues: [
      "About 9,000 to 10,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Vietnamese, used by 5.1% of residents.",
      "It is in Brisbane's south-west.",
      "Its name is a single word with 5 letters.",
      "It starts with the letter O."
    ]
  },
  {
    answer: "Paddington",
    clues: [
      "Its population is somewhere between 9,000 and 10,000.",
      "Besides English, the most spoken languages at home here are Spanish and Mandarin, tied at 1.0% of residents each.",
      "It is in Brisbane's inner west, close to the CBD.",
      "Its name is a single word with 10 letters.",
      "It starts with the letter P."
    ]
  },
  {
    answer: "Pallara",
    clues: [
      "Its population is somewhere between 3,000 and 4,000.",
      "The 2nd most spoken language at home here (after English) is Punjabi, used by 8.0% of residents.",
      "It is in Brisbane's outer south.",
      "Its name is a single word with 7 letters.",
      "It starts with the letter P."
    ]
  },
  {
    answer: "Parkinson",
    clues: [
      "Its population is somewhere between 11,000 and 12,000.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 14.2% of residents.",
      "It is in Brisbane's outer south.",
      "Its name is a single word with 9 letters.",
      "It starts with the letter P."
    ]
  },
  {
    answer: "Robertson",
    clues: [
      "At the 2021 Census, between 4,000 and 5,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 26.6% of residents.",
      "It is on Brisbane's southside.",
      "Its name is a single word with 9 letters.",
      "It starts with the letter R."
    ]
  },
  {
    answer: "Rochedale",
    clues: [
      "At the 2021 Census, between 7,000 and 8,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 29.4% of residents.",
      "It is on Brisbane's southside.",
      "Its name is a single word with 9 letters.",
      "It starts with the letter R."
    ]
  },
  {
    answer: "Rocklea",
    clues: [
      "About 1,500 to 2,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Vietnamese, used by 3.8% of residents.",
      "It is in Brisbane's south-west.",
      "Its name is a single word with 7 letters.",
      "It starts with the letter R."
    ]
  },
  {
    answer: "Runcorn",
    clues: [
      "Its population is somewhere between 14,000 and 15,000.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 16.0% of residents.",
      "It is on Brisbane's southside.",
      "Its name is a single word with 7 letters.",
      "It starts with the letter R."
    ]
  },
  {
    answer: "Salisbury",
    clues: [
      "At the 2021 Census, between 6,000 and 7,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 1.8% of residents.",
      "It is on Brisbane's southside.",
      "Its name is a single word with 9 letters.",
      "It starts with the letter S."
    ]
  },
  {
    answer: "Shorncliffe",
    clues: [
      "Its population is somewhere between 1,500 and 2,000.",
      "The 2nd most spoken language at home here (after English) is German, used by 0.8% of residents.",
      "It is in Brisbane's far north-east, beside Moreton Bay.",
      "Its name is a single word with 11 letters.",
      "It starts with the letter S."
    ]
  },
  {
    answer: "South Brisbane",
    clues: [
      "Its population is somewhere between 14,000 and 15,000.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 14.5% of residents.",
      "It is just south of the CBD, on the other side of the river.",
      "Its name has 13 letters across 2 words.",
      "It starts with the letter S."
    ]
  },
  {
    answer: "Stafford",
    clues: [
      "At the 2021 Census, between 6,000 and 7,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 1.0% of residents.",
      "It is on Brisbane's northside.",
      "Its name is a single word with 8 letters.",
      "It starts with the letter S."
    ]
  },
  {
    answer: "Stretton",
    clues: [
      "Its population is somewhere between 4,000 and 5,000.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 24.5% of residents.",
      "It is in Brisbane's outer south.",
      "Its name is a single word with 8 letters.",
      "It starts with the letter S."
    ]
  },
  {
    answer: "Sunnybank",
    clues: [
      "Its population is somewhere between 8,000 and 9,000.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 26.7% of residents.",
      "It is on Brisbane's southside.",
      "Its name is a single word with 9 letters.",
      "It starts with the letter S."
    ]
  },
  {
    answer: "Sunnybank Hills",
    clues: [
      "At the 2021 Census, between 18,000 and 19,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 23.8% of residents.",
      "It is on Brisbane's southside.",
      "Its name has 14 letters across 2 words.",
      "It starts with the letter S."
    ]
  },
  {
    answer: "The Gap",
    clues: [
      "At the 2021 Census, between 17,000 and 18,000 people lived here.",
      "Besides English, the most spoken languages at home here are Mandarin and Spanish, tied at 0.9% of residents each.",
      "It is on Brisbane's north-western side.",
      "Its name has 6 letters across 2 words.",
      "It starts with the letter T."
    ]
  },
  {
    answer: "Toowong",
    clues: [
      "Its population is somewhere between 12,000 and 13,000.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 7.4% of residents.",
      "It is in Brisbane's inner west.",
      "Its name is a single word with 7 letters.",
      "It starts with the letter T."
    ]
  },
  {
    answer: "Upper Mount Gravatt",
    clues: [
      "Its population is somewhere between 10,000 and 11,000.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 9.8% of residents.",
      "It is on Brisbane's southside.",
      "Its name has 17 letters across 3 words.",
      "It starts with the letter U."
    ]
  },
  {
    answer: "West End",
    clues: [
      "At the 2021 Census, between 14,000 and 15,000 people lived here.",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 5.1% of residents.",
      "It is in Brisbane's inner south-west, close to the CBD.",
      "Its name has 7 letters across 2 words.",
      "It starts with the letter W."
    ]
  },
  {
    answer: "Wishart",
    clues: [
      "About 11,000 to 12,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 10.3% of residents.",
      "It is on Brisbane's southside.",
      "Its name is a single word with 7 letters.",
      "It starts with the letter W."
    ]
  },
  {
    answer: "Woolloongabba",
    clues: [
      "About 8,000 to 9,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Mandarin, used by 8.5% of residents.",
      "It is in Brisbane's inner south, a few kilometres from the CBD.",
      "Its name is a single word with 13 letters.",
      "It starts with the letter W."
    ]
  },
  {
    answer: "Wynnum",
    clues: [
      "At the 2021 Census, between 14,000 and 15,000 people lived here.",
      "Besides English, the most spoken languages at home here are French and Vietnamese, tied at 0.5% of residents each.",
      "It is on Brisbane's eastern bayside.",
      "Its name is a single word with 6 letters.",
      "It starts with the letter W."
    ]
  },
  {
    answer: "Zillmere",
    clues: [
      "About 9,000 to 10,000 people live here (2021 Census).",
      "The 2nd most spoken language at home here (after English) is Punjabi, used by 4.8% of residents.",
      "It is on Brisbane's northside.",
      "Its name is a single word with 8 letters.",
      "It starts with the letter Z."
    ]
  }
];