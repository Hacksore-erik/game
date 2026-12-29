# TRAFFIC COMMAND — CITY UNDER CONTROL

A mobile-first 3D traffic-control strategy game for iPhone Safari, iPad and desktop browsers. Built with Three.js/WebGL and native HTML/CSS/JavaScript.

## Play
Open the GitHub Pages deployment or serve the repository as static files. Three.js is loaded as an ES modules from jsDelivr; no build step or app installation is required.

## Controls
- **AUTO** — automatically alternate safe opposing traffic phases.
- **СЕВЕР — ЮГ / ВОСТОК — ЗАПАД** — request a direction; the controller applies an all-red clearance interval before switching.
- **ПРИОРИТЕТ** — spend budget on a temporary faster traffic cycle.
- **Ⅱ / ▶** — pause and resume the operation.
- **☾ НОЧЬ** — toggle city lighting and vehicle headlights.
- Drag to orbit the 3D scene; pinch to zoom.

## Simulation
Vehicles have different dimensions and speeds (cars, buses and trucks), accelerate and brake smoothly, keep lane spacing, obey the signal phases, and form queues. The mission tracks throughput, queue size, score, budget and dispatcher reputation. The 3D environment includes detailed road markings, buildings, street furniture, trees, traffic signals, window lighting and dynamic headlights.

## Technology
Three.js 0.160 ES modules, WebGL renderer, shadow mapping, adaptive pixel ratio and touch Pointer Events. GitHub Pages can publish the static repository from the root directory.
