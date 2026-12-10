# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
General-purpose weather dashboard users who track multiple favorite cities and check local conditions, hourly trends, and daily forecasts to plan their day.

## Product Purpose
Provide a fast, browser-based weather dashboard that combines location search, saved favorite cities, an interactive map, hourly and daily forecasts, and actionable daily planning advice. Success means users can quickly switch between tracked cities and immediately understand both the forecast numbers and what to wear or prepare for.

## Positioning
Actionable daily planning: translates raw Open-Meteo hourly and daily forecast data into clear clothing and rain-preparedness guidance (`AI Weather Insight`) alongside multi-city tracking, without requiring user accounts or a backend.

## Operating Context
- Users search for cities via geocoding, save and revisit favorite locations, inspect a location on an interactive map, and review current summary metrics, hourly temperature/precipitation charts, daily forecast tabs, and AI Weather Insight advice.
- Runs in desktop and mobile web browsers with `localStorage` persistence for saved favorites.

## Capabilities and Constraints
- **Data source:** Client-side fetches to Open-Meteo (`geocoding-api.open-meteo.com` for city search and `api.open-meteo.com` for hourly temperature, precipitation, wind speed, relative humidity, weather code, and daily min/max temperature and precipitation sum).
- **No backend or auth:** Keep the client-side Open-Meteo architecture with no backend database, API-key gate, or user accounts.
- **State & persistence:** Saved favorite cities are stored locally in the browser (`localStorage`).
- **AI Weather Insight:** Currently rule-based derivation from hourly average temperature and total precipitation for the selected date and location.
- **Open / undecided:** Temperature/wind unit switching (°C/°F) and whether the product name (`Weather Predictor`) is final or open to change.

## Brand Commitments
- Current title in code: `Weather Predictor` (not confirmed as a permanent brand lock).

## Evidence on Hand
- Working Next.js 16 + React 19 + Tailwind CSS v4 codebase (`app/page.tsx`, `app/layout.tsx`, `utils/api.ts`, `components/*`) wired to live Open-Meteo endpoints.
- No external testimonials, benchmarks, or marketing copy exist in the repository; future work must not fabricate them.

## Product Principles
1. **Actionable over raw:** Pair forecast metrics and charts with clear, practical daily planning guidance (what to wear, whether to carry rain gear).
2. **Multi-city speed:** Switching between favorite cities and searching new locations should be immediate and friction-free.
3. **Zero-account simplicity:** Preserve the client-side, no-login, no-backend architecture.
4. **Honest data:** Ground all weather summaries, charts, and advice strictly in live Open-Meteo responses and explicit app state.
