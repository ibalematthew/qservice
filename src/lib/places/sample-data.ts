import type { FinderScenario } from "./types";

export const FINDER_SCENARIOS: FinderScenario[] = [
  {
    id: "plumber",
    chipLabel: "Plumber",
    heroNoun: "plumber",
    prompt: "Find me a plumber near me",
    locationLabel: "Near you",
    summary:
      "3 plumbers open nearby right now. Oak & Copper Plumbing is 0.6 mi away with 24/7 dispatch.",
    intentTags: ["Plumbers", "Open now", "Within 2 mi"],
    places: [
      {
        id: "oak-copper-plumbing",
        name: "Oak & Copper Plumbing",
        category: "Plumber",
        rating: 4.9,
        reviewCount: 214,
        distanceLabel: "0.6 mi",
        address: "418 Oakridge Ave",
        isOpen: true,
        hoursLabel: "Open 24 hours",
        phone: "(415) 555-0148",
        email: "dispatch@oakcopperplumbing.com",
        highlight: "24/7 dispatch · Leak & pipe repair",
        mapsQuery: "Oak & Copper Plumbing plumber",
        mapX: 27,
        mapY: 38,
      },
      {
        id: "clearline-drain-pipe",
        name: "Clearline Drain & Pipe",
        category: "Plumber",
        rating: 4.8,
        reviewCount: 167,
        distanceLabel: "1.2 mi",
        address: "892 Market St",
        isOpen: true,
        hoursLabel: "Open until 9:00 PM",
        phone: "(415) 555-0192",
        email: "service@clearlinedrain.com",
        highlight: "Same-day drain clearing · Upfront quote",
        mapsQuery: "Clearline Drain & Pipe plumber",
        mapX: 74,
        mapY: 27,
      },
      {
        id: "westside-emergency-plumbers",
        name: "Westside Emergency Plumbers",
        category: "Plumber",
        rating: 4.7,
        reviewCount: 98,
        distanceLabel: "1.8 mi",
        address: "1405 Fulton St",
        isOpen: true,
        hoursLabel: "Open 24 hours",
        phone: "(415) 555-0174",
        highlight: "Water heaters · Burst pipe response",
        mapsQuery: "Westside Emergency Plumbers",
        mapX: 74,
        mapY: 66,
      },
    ],
  },
  {
    id: "coffee",
    chipLabel: "Coffee",
    heroNoun: "coffee shop",
    prompt: "Quiet coffee shop open past 9pm near me",
    locationLabel: "Near you",
    summary:
      "3 quiet coffee shops open late tonight within 1.5 mi, starting with Paper Lantern Roasters.",
    intentTags: ["Coffee", "Open past 9 PM", "Quiet seating"],
    places: [
      {
        id: "paper-lantern-roasters",
        name: "Paper Lantern Roasters",
        category: "Coffee shop",
        rating: 4.8,
        reviewCount: 312,
        distanceLabel: "0.4 mi",
        address: "214 Valencia St",
        isOpen: true,
        hoursLabel: "Open until 11:30 PM",
        phone: "(415) 555-0126",
        email: "hello@paperlanternroasters.com",
        highlight: "Quiet tables · Power outlets & Wi-Fi",
        mapsQuery: "Paper Lantern Roasters coffee shop",
        mapX: 64,
        mapY: 38,
      },
      {
        id: "north-elm-espresso",
        name: "North Elm Espresso Bar",
        category: "Coffee shop",
        rating: 4.7,
        reviewCount: 189,
        distanceLabel: "0.9 mi",
        address: "631 Hayes St",
        isOpen: true,
        hoursLabel: "Open until 10:30 PM",
        phone: "(415) 555-0163",
        email: "events@northelmespresso.com",
        highlight: "Pour-over bar · Low-noise reading room",
        mapsQuery: "North Elm Espresso Bar",
        mapX: 28,
        mapY: 60,
      },
      {
        id: "amber-hours-cafe",
        name: "Amber Hours Cafe",
        category: "Coffee shop",
        rating: 4.9,
        reviewCount: 145,
        distanceLabel: "1.4 mi",
        address: "1108 Divisadero St",
        isOpen: true,
        hoursLabel: "Open until 12:00 AM",
        phone: "(415) 555-0185",
        highlight: "Single-origin espresso · Courtyard seats",
        mapsQuery: "Amber Hours Cafe",
        mapX: 76,
        mapY: 70,
      },
    ],
  },
  {
    id: "pharmacy",
    chipLabel: "24h Pharmacy",
    heroNoun: "pharmacy",
    prompt: "24-hour pharmacy with parking nearby",
    locationLabel: "Near you",
    summary:
      "3 pharmacies with active late-night counters and parking open right now near you.",
    intentTags: ["Pharmacies", "Open 24 hours", "Parking"],
    places: [
      {
        id: "civic-care-pharmacy",
        name: "Civic Care Pharmacy",
        category: "Pharmacy",
        rating: 4.8,
        reviewCount: 154,
        distanceLabel: "0.7 mi",
        address: "510 Van Ness Ave",
        isOpen: true,
        hoursLabel: "Open 24 hours",
        phone: "(415) 555-0131",
        email: "care@civiccarepharmacy.com",
        highlight: "24/7 Rx window · Free lot behind store",
        mapsQuery: "Civic Care Pharmacy",
        mapX: 30,
        mapY: 32,
      },
      {
        id: "meridian-apothecary",
        name: "Meridian Apothecary",
        category: "Pharmacy",
        rating: 4.9,
        reviewCount: 112,
        distanceLabel: "1.1 mi",
        address: "945 Geary Blvd",
        isOpen: true,
        hoursLabel: "Open 24 hours",
        phone: "(415) 555-0157",
        email: "rx@meridianapothecary.com",
        highlight: "Pharmacist on duty · Curbside pickup",
        mapsQuery: "Meridian Apothecary",
        mapX: 68,
        mapY: 34,
      },
      {
        id: "sunset-health-rx",
        name: "Sunset Health Rx",
        category: "Pharmacy",
        rating: 4.6,
        reviewCount: 87,
        distanceLabel: "1.9 mi",
        address: "1820 Irving St",
        isOpen: true,
        hoursLabel: "Open 24 hours",
        phone: "(415) 555-0119",
        highlight: "Drive-up lane · Urgent refills",
        mapsQuery: "Sunset Health Rx",
        mapX: 72,
        mapY: 68,
      },
    ],
  },
  {
    id: "mechanic",
    chipLabel: "Mechanic",
    heroNoun: "mechanic",
    prompt: "Trusted auto mechanic near downtown",
    locationLabel: "Near you",
    summary:
      "3 well-reviewed auto repair shops near downtown with open service bays today.",
    intentTags: ["Auto repair", "Open today", "Top rated"],
    places: [
      {
        id: "harbor-street-garage",
        name: "Harbor Street Garage",
        category: "Auto repair",
        rating: 4.9,
        reviewCount: 278,
        distanceLabel: "0.8 mi",
        address: "305 Bryant St",
        isOpen: true,
        hoursLabel: "Open until 6:30 PM",
        phone: "(415) 555-0140",
        email: "service@harborstreetgarage.com",
        highlight: "Same-day diagnostics · Brakes & electrical",
        mapsQuery: "Harbor Street Garage auto repair",
        mapX: 66,
        mapY: 34,
      },
      {
        id: "bayview-precision-auto",
        name: "Bayview Precision Auto",
        category: "Auto repair",
        rating: 4.8,
        reviewCount: 203,
        distanceLabel: "1.3 mi",
        address: "774 Harrison St",
        isOpen: true,
        hoursLabel: "Open until 6:00 PM",
        phone: "(415) 555-0169",
        email: "bookings@bayviewprecision.com",
        highlight: "ASE certified · Transparent estimates",
        mapsQuery: "Bayview Precision Auto",
        mapX: 32,
        mapY: 62,
      },
      {
        id: "mission-alignment-tire",
        name: "Mission Alignment & Tire",
        category: "Auto repair",
        rating: 4.7,
        reviewCount: 164,
        distanceLabel: "2.1 mi",
        address: "1520 Folsom St",
        isOpen: true,
        hoursLabel: "Open until 7:00 PM",
        phone: "(415) 555-0196",
        highlight: "Tires, suspension & walk-in checks",
        mapsQuery: "Mission Alignment & Tire",
        mapX: 74,
        mapY: 68,
      },
    ],
  },
];

export const DEFAULT_SCENARIO: FinderScenario = FINDER_SCENARIOS[0];

const SCENARIO_KEYWORDS: Array<{ id: string; terms: string[] }> = [
  {
    id: "plumber",
    terms: ["plumber", "plumbing", "pipe", "leak", "drain", "faucet", "water heater"],
  },
  {
    id: "coffee",
    terms: ["coffee", "cafe", "espresso", "latte", "roaster", "matcha", "tea"],
  },
  {
    id: "pharmacy",
    terms: ["pharmacy", "drugstore", "prescription", "medicine", "chemist", "rx"],
  },
  {
    id: "mechanic",
    terms: ["mechanic", "auto", "car", "brake", "tire", "engine", "oil change", "garage"],
  },
];

export function matchScenario(query: string): FinderScenario | null {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return DEFAULT_SCENARIO;
  }

  const exactMatch = FINDER_SCENARIOS.find(
    (scenario) =>
      scenario.prompt.toLowerCase() === normalized ||
      scenario.chipLabel.toLowerCase() === normalized ||
      scenario.heroNoun.toLowerCase() === normalized
  );
  if (exactMatch) {
    return exactMatch;
  }

  const keywordMatch = SCENARIO_KEYWORDS.find(({ terms }) =>
    terms.some((term) => normalized.includes(term))
  );
  if (!keywordMatch) {
    return null;
  }

  return FINDER_SCENARIOS.find((scenario) => scenario.id === keywordMatch.id) ?? null;
}
