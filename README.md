# TRAFFIC MASTER — 3D City Control

A touch-first browser traffic-management game built with Three.js.

## Run locally
Serve this folder over HTTP (ES modules do not run reliably from file://):

```bash
python3 -m http.server 8000
```

Open http://localhost:8000.

## Touch controls
- Tap **Start Operation** to begin the simulation.
- Tap a 3D traffic-light lens to give green to that direction.
- Use the on-screen phase controls to switch North–South / East–West.
- Tap **Auto** for automatic phase cycling; **Adaptive** shortens phases.
- Drag the 3D scene to orbit the camera; pinch with two fingers to zoom.
- Pause and night mode are available in the HUD.

## Deploy
Enable **Settings → Pages → Build and deployment → GitHub Actions**. The workflow deploys on pushes to main.

## Stack
Three.js 0.160, native JavaScript modules, procedural 3D city and vehicle meshes.
This is a playable prototype foundation, not a finished AAA production. Dedicated art assets, richer vehicle AI (turns, lane changes and yielding), audio, saved progression, additional levels and broad device QA remain future production work.
