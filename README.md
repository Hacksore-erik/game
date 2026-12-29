# TRAFFIC MASTER — 3D City Control

Browser-based 3D traffic-management game built with Three.js.

## Run locally
ES modules require a local web server:

```bash
python3 -m http.server 8000
```

Open http://localhost:8000.

## Controls
- Drag the scene to orbit the camera.
- Use + / − to zoom.
- Select North–South or East–West phases in the control panel.
- Tap a 3D traffic signal in the scene to switch its axis.
- Toggle automatic or adaptive signal timing.
- Pause and restart the operation.

## Deploy
Enable **Settings → Pages → Build and deployment → GitHub Actions** once. The included workflow deploys on every push to `main`.

## Stack
- Three.js 0.160 (CDN ES module)
- Native JavaScript modules
- Procedural 3D environment and vehicle meshes
- Frame-time-clamped traffic simulation

## Prototype scope
This is a playable foundation with a procedural 3D city block, 3D vehicles, traffic signals, straight-lane following, queueing, orbit/zoom camera, adaptive signal timing, day/night lighting and one mission. It is not a finished AAA production. Dedicated art assets, richer vehicle AI (turn paths and lane changes), audio, persistence, expanded missions and device QA remain production work.
