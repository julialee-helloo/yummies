# FoodDay

Visual, vibe-aware food itineraries powered by Google Places and AI re-ranking.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy `env.example` to `.env.local` and add your keys:

```
GOOGLE_MAPS_API_KEY=YOUR_KEY
OPENAI_API_KEY=YOUR_KEY
```

3. Run the development server:

```bash
npm run dev
```

Visit http://localhost:3000 to start planning.

## Project Structure

- `app/` – App Router entrypoints and routes
- `components/` – Client UI components
- `lib/` – Google Places, ranking helpers, schemas, utilities
- `app/api/` – API route handlers
- `public/` – Static assets

## Commands

- `npm run dev` – Start local dev server
- `npm run build` – Production build
- `npm run start` – Start production server
- `npm run lint` – Run ESLint

## Environment Variables

- `GOOGLE_MAPS_API_KEY`
- `OPENAI_API_KEY`
- `FOODDAY_USE_MOCKS` (set to `true` to return mock data from API routes)

Keep keys in `.env.local` (ignored by git).

## Local Mocks

Set `FOODDAY_USE_MOCKS=true` in `.env.local` to bypass Google Places/OpenAI calls. The API routes will return deterministic sample data so you can iterate on the UI without burning quota.

## Testing Scenarios (MVP)

- Tainan – mustTry: `beef soup`
- NYC – mustTry: `bagel`
- Tokyo – mustTry: `ramen`
- Rome – mustTry: `gelato`
