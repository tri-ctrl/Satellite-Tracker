# Satellite Imaging Tracker — Geo Imaging Tracker:

[https://iridescent-torte-0e93af.netlify.app/](https://trilebyte-sattracker.netlify.app/)

An interactive, single-page portal that shows how Earth-observation satellites image a place on the ground. Pick any location in the world, define an Area of Interest (AOI), and watch a satellite fly over, point its sensor and capture a scene.

Open `index.html` in a browser. No build step or server is needed.

## Features

- **AOI anywhere in the world**: search ~90 built-in places, type a latitude/longitude, tap the globe to drop a box AOI (1–300 km), or draw your own polygon.
- **20 satellites** grouped by operator: UAE (KhalifaSat, MBZ-SAT, DubaiSat-2), India / ISRO (Cartosat-3, Cartosat-2S, Resourcesat-2A, EOS-04 / RISAT-1A, Oceansat-3), Europe (Sentinel-1A/2A/2B, Pléiades Neo 3, SPOT 7, TerraSAR-X), USA (WorldView-3, Landsat 8/9) and Asia (Gaofen-2, KOMPSAT-3A, ALOS-4).
- **Satellite name search**: filter the fleet and AOI coverage table by a full or partial name, ignoring case. Combine the search with a region filter; use Clear to show the fleet again.
- **Add satellites**: select “+ Add satellite”, enter a unique name, and adjust the prefilled orbit and sensor parameters. Custom satellites join the simulation immediately and are saved in this browser across reloads when browser storage is available. Their passes use the same illustrative model as the built-in fleet.
- **Satellites over AOI**: every satellite that can image the AOI, its next pass and a ±30-day timeline strip.
- **Pass log**: the next 30 days and the past 30 days for the selected satellite, with off-nadir angle, sun elevation and whether the pass can image (optical needs daylight, radar works day and night). Tap a row to fly to or replay that pass.
- **Capture animation**: ground track, swath and pointing reach, sensor cone, footprint, a pushbroom scan line, and a sensor view that builds the image line by line.
- **Sound**: Morse-code beeps (approach pips, `IMG` when imaging starts, `OK` when the scene is stored).
- **Deep zoom** up to ×900 with 1:50M coastlines and borders, day/night terminator, pinch and wheel zoom.

## Accuracy

Orbits use a simplified model (circular orbit, J2 nodal drift, sun-synchronous local time) built from approximate public parameters. Orbital phases are illustrative, not live TLE data, so pass dates show the pattern of coverage rather than the real schedule. Scene thumbnails are synthetic renderings, not real imagery. A natural next step is SGP4 propagation with live TLEs (for example from CelesTrak) using `satellite.js`.

## Project layout

```
index.html                 built, self-contained page (open this)
src/orbit-core.js          orbit model, satellite catalogue, pass prediction
src/ui.template.html       page markup, styles and UI logic
tools/build-map-data.js    builds src/map-data.js from world-atlas (Natural Earth)
tools/build.py             assembles index.html from src/
```

Rebuild after editing:

```
npm install world-atlas@2.0.2 topojson-client@3.1.0
node tools/build-map-data.js
python3 tools/build.py
```

Map data: Natural Earth via [world-atlas](https://github.com/topojson/world-atlas). Libraries: D3 v7 and TopoJSON client (loaded from cdnjs).
