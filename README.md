# ALPINE CITY — Original Open-World Browser Game
An original third-person open-city driving and exploration prototype built with Three.js. It is inspired by the open-world genre, not a recreation of GTA assets, maps, missions or characters.

## Run locally
1. Install Node.js 20+.
2. In the project folder run `npm install`.
3. Run `npm run start` or `npx serve .`.
4. Open the local HTTP address. Do not use file://.

## Controls
WASD/arrows to walk or drive; E to enter/exit the nearest parked vehicle; Shift to sprint; mouse drag to orbit camera; mobile on-screen buttons for driving.

## Structure
- index.html: game interface and HUD
- src/main.js: game loop, player, camera, traffic and HUD
- src/openworld.js: city districts, buildings, street props, player and vehicle meshes
- src/cars.js, physics.js, weather.js, damage.js: earlier modular systems retained for future integration

## Scope
This is a playable procedural city prototype, not a full AAA open-world game. Traffic is simple lane-like motion, collision bounds are approximate, and handling is arcade-style. Production steps include authored GLB assets, navmesh/pathfinding, rigid-body collision, pedestrian and traffic AI, audio, missions and save support.
