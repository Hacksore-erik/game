# TRAFFIC MASTER — CITY COMMAND
Mobile-first 3D traffic management game built with Three.js.

## Objective
Guide 40 vehicles through the intersection before the 3-minute timer expires.

## Controls
- AUTO: automatic traffic light cycle.
- NORTH–SOUTH / EAST–WEST: manually open one direction.
- PRIORITY: spend 300 rubles to activate faster signal cycling for a short period.
- Pause/resume from the top-right button.
- Drag one finger to orbit the camera; pinch with two fingers to zoom.
- NIGHT toggles the city lighting.

## Game loop
Vehicles spawn in separated directional lanes, brake at red lights and maintain following distance. Vehicles leaving the city increase score and budget. Long queues reduce reputation. Reach 40 vehicles before time expires.

Three.js is loaded from jsDelivr using the import map in index.html. GitHub Actions deploys the site to GitHub Pages.