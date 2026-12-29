# TRAFFIC MASTER — CITY COMMAND

A mobile-first Three.js traffic-control strategy game for iPhone browsers.

## Play
Open the GitHub Pages site and tap **Начать операцию**. Control the two crossing phases manually or enable AUTO. Reach 40 vehicles before the 3-minute timer expires.

## Controls
- **AUTO** — automatically alternate safe traffic phases.
- **СЕВЕР — ЮГ / ВОСТОК — ЗАПАД** — manually open one pair of opposing approaches. A short all-red clearance interval is applied before switching.
- **ПРИОРИТЕТ** — spend ₽300 for a temporary faster traffic cycle and increased throughput.
- **Ⅱ / ▶** — pause and resume.
- **☾ НОЧЬ** — toggle night lighting and headlights.
- Drag on the 3D scene to orbit; pinch to zoom.

## Simulation
Vehicles accelerate and brake smoothly, keep lane spacing, obey signal phases, and queue naturally. The intersection has an all-red transition clearance and a conflict-area occupancy check. Reaching the goal awards a win; queue pressure gradually lowers reputation.

## Tech
Three.js ES modules are loaded from jsDelivr. No build step is required. GitHub Pages deploys the static site from the repository root.