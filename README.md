# TRAFFIC COMMAND — CITY UNDER CONTROL

Mobile-first 3D traffic-control strategy game built with Three.js.

## Gameplay
Manage North–South and East–West traffic phases to guide 40 vehicles through a busy city intersection before the three-minute shift ends. Cars, buses and trucks have different dimensions and speeds, follow lane spacing, brake at red lights and build queues when capacity is exceeded.

## Controls
- **AUTO** — automatic signal cycle.
- **NORTH–SOUTH / EAST–WEST** — manually open one direction.
- **PRIORITY** — spend ₽300 for a short faster adaptive signal cycle.
- **Pause** — pause or resume the shift.
- **NIGHT** — toggle city lighting and headlights.
- Drag one finger to orbit the camera; pinch with two fingers to zoom.

## Systems
- Real-time vehicle simulation and lane-following.
- Different vehicle classes: cars, buses and trucks.
- Rush-hour waves that temporarily increase arrivals.
- Queue, throughput, reputation, score and budget.
- Live two-minute queue forecast.
- 3D city, traffic signals, building windows, street furniture, headlights and shadows.

## Run locally
Serve the repository root with any static web server. Three.js is loaded as an ES module from jsDelivr.

GitHub Actions deploys the site to GitHub Pages.
