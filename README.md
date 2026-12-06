# QService

Conversational local service discovery platform powered by Next.js, Tailwind CSS, Google Gemini, and the Google Places API (New).

Ask for what you need in plain language—such as *"Find me a plumber near me"*—or browse service categories on the landing page, and QService translates the request into a nearby search returning live open status, ratings, distance, phone numbers, and Google Maps directions.

## Features

- **Landing Experience (`/`)**: Responsive QService landing page with keyword search, category explorer, Light/Dark theme persistence, and mobile navigation.
- **Conversational Workspace (`/chat`)**: Natural-language and voice-enabled service search with a location gate (`/api/location`), AI intent parsing (`src/lib/ai/gemini.ts`), and live place results (`/api/chat`).
- **Place Cards & Booking Modal**: Structured Bento-style result cards (`PlaceResultCard`) with open hours, ratings, contact links, directions, and an interactive booking request modal (`BookingModal`).

## Getting Started

1. Install dependencies:

```bash
pnpm install
```

2. Copy `.env.example` to `.env.local` and configure your API keys:

```bash
cp .env.example .env.local
```

Required environment variables in `.env.local`:

- `GOOGLE_PLACES_API_KEY` — Google Places API (New) key for nearby business lookups
- `GEMINI_API_KEY` — Google Gemini API key for conversational intent extraction and responses
- `GEMINI_MODEL` *(optional)* — Override default Gemini model

3. Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

- `pnpm dev` — start the development server
- `pnpm build` — create a production build
- `pnpm start` — run the production build
- `pnpm lint` — run ESLint

## Project Structure

- `src/app/` — App Router pages (`/`, `/chat`), Light/Dark theme initialization, styles (`globals.css`, `chat/chat.css`), and server API routes (`api/chat`, `api/location`)
- `src/components/` — UI components including `QServiceLanding`, `QServiceLogo`, `ThemeToggle`, `ChatWorkspace`, `PlaceResultCard`, and `BookingModal`
- `src/lib/` — AI integration (`ai/gemini.ts`) and Places search logic, types, and sample data (`places/search-service.ts`, `places/types.ts`, `places/sample-data.ts`)
- `public/` — Static visual assets and hero imagery (`hero-person.png`)
