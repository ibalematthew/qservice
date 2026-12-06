export interface LocalPlace {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviewCount: number;
  distanceLabel: string;
  address: string;
  isOpen: boolean;
  hoursLabel: string;
  phone: string;
  email?: string;
  highlight: string;
  mapsQuery: string;
  mapX: number;
  mapY: number;
  googleMapsUri?: string;
  websiteUri?: string;
}

export interface FinderScenario {
  id: string;
  chipLabel: string;
  heroNoun: string;
  prompt: string;
  locationLabel: string;
  summary: string;
  intentTags: string[];
  places: LocalPlace[];
}

export interface ChatLocation {
  lat: number;
  lng: number;
}

export interface HistoryPlaceSummary {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviewCount: number;
  distanceLabel: string;
  hoursLabel: string;
  address: string;
  phone: string;
}

export interface ChatHistoryItem {
  role: "user" | "assistant";
  text: string;
  scenarioId?: string | null;
  searchQuery?: string | null;
  shownPlaceIds?: string[];
  shownPlaces?: HistoryPlaceSummary[];
}

export interface ChatApiRequest {
  message: string;
  history?: ChatHistoryItem[];
  location?: ChatLocation | null;
  area?: string | null;
}

export interface ChatApiResponse {
  mode: "live" | "sample";
  engine?: "gemini" | "rules" | "sample" | "guardrail";
  reply: string;
  resolvedQuery?: string;
  intentTags: string[];
  scenarioId: string | null;
  places: LocalPlace[];
  followUps: string[];
  unmatched?: boolean;
}
