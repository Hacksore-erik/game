# HURACÁN — NIGHT RUN

Mobile-first browser driving game built with Three.js.

## Real vehicle asset
The player car is a textured GLB model of the **2019 Lamborghini Huracán EVO**, loaded at runtime from the public supercar3D/supercar_3D_asssets repository:
- Original asset creator: **Galaxy Car Showroom**
- Original model page: https://skfb.ly/pBZKS
- License: **Creative Commons Attribution 4.0 (CC BY 4.0)**
- Runtime asset: https://raw.githubusercontent.com/supercar3d/supercar_3D_asssets/main/basic/lamborghini/huracan/huracan.glb

The asset attribution is also shown in the in-game HUD. This project is independent and is not affiliated with Automobili Lamborghini S.p.A.

## Play
Deploy with GitHub Pages and open in Safari on iPhone.

## Controls
- Hold THROTTLE to accelerate.
- Hold BRAKE to slow down.
- Tap and hold left/right controls, or drag horizontally on the scene to steer.
- NITRO gives a temporary speed boost.
- Top-right button pauses/resumes.

## Technical
- Three.js WebGL renderer with ACES tone mapping, shadows and fog.
- Real external GLB vehicle mesh and materials; no procedural car body.
- Mobile-safe viewport, touch controls and responsive HUD.
- No build step; static GitHub Pages deployment.

## City environment assets
The road tiles, apartment blocks and street lights are separate GLB models loaded at runtime from Vinish.Dev's City Kit. They are licensed CC BY 4.0; credit: "Vinish.Dev City Kit" (https://vinish.dev/free-3d-models/city-kit), CC BY 4.0.
