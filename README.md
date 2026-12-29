# TRAFFIC COMMAND — CITY UNDER CONTROL

A mobile-first 3D traffic-management strategy game built with Three.js, HTML, CSS and JavaScript. Designed for iPhone Safari, iPad and desktop browsers.

## Play
Open the GitHub Pages site after deployment. Start the shift and manage a connected four-junction city district.

## Controls
- Tap a junction in the network list or on the map to select it.
- Select **North–South** or **East–West** to request a signal phase. The system inserts an all-red clearance interval before switching, preventing conflicting directions from receiving green simultaneously.
- Enable/disable adaptive traffic control independently for each intersection.
- Activate **Green Corridor** to give emergency vehicles temporary priority.
- Drag to orbit the 3D city, pinch to zoom, double-tap to focus.
- Switch weather, day/night and traffic-density map layers.
- Pause/resume the shift at any time.

## Simulation systems
- Four connected traffic intersections, independent signal phases and adaptive timing.
- Vehicle agents with individual dimensions, acceleration, cruising speed, braking and lane spacing. Cars, taxis, trucks, buses, motorcycles and emergency vehicles.
- Stop-line logic tied to each selected intersection's live signal phase.
- Dynamic queues, throughput, speed, congestion and dispatcher rating.
- Incident events for breakdowns, road works and signal faults.
- Shift objective, score, operating budget, rating and results report.
- City blocks, road markings, buildings with window grids, street trees, lamps, signal heads and vehicle lighting.
- Weather and day/night presentation modes.

## Technology and deployment
- Three.js ES module loaded from jsDelivr.
- No build step, package installation or server required.
- Static deployment through GitHub Pages using the included Actions workflow.
- Rendering pixel ratio and shadow quality are reduced on mobile devices.

## Notes
The current release is a playable vertical slice with a four-node district and live agent traffic simulation. Models are procedural browser assets, not scanned or photorealistic AAA vehicle/building assets. Further releases can add lane-level path routing, pedestrian simulation, richer collision avoidance, audio, authored vehicle models, LODs and larger city maps.
