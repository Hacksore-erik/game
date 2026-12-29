# TRAFFIC MASTER — CITY COMMAND

A mobile-first Three.js traffic-control strategy game for iPhone browsers.

## Play
Tap **Начать операцию** and guide 40 vehicles through the intersection before the 3-minute timer expires.

## Controls
- **AUTO** — automatically alternate safe traffic phases.
- **СЕВЕР — ЮГ / ВОСТОК — ЗАПАД** — manually open one pair of opposing approaches. A short all-red clearance interval is applied before switching.
- **ПРИОРИТЕТ** — spend ₽300 for a temporary faster traffic cycle.
- **Ⅱ / ▶** — pause and resume.
- **☾ НОЧЬ** — toggle city lighting and headlights.
- Drag on the 3D scene to orbit; pinch to zoom.

## Simulation
Vehicles accelerate and brake smoothly, keep lane spacing, obey signal phases, and queue naturally. Includes cars, buses and trucks, dynamic headlights, day/night lighting, and a timed mission with budget, score, reputation and queue metrics.

## Tech
Three.js ES modules load from jsDelivr. No build step is required. GitHub Pages deploys the static site from the repository root.