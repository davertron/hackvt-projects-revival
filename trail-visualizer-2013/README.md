# Trail visualizer

Real mountains in 3D with nine hiking trails drawn on them, in Vermont, New Hampshire and New York.

## Run it

    python main.py

Then open http://localhost:8080/. It needs Python 3 and nothing else: no packages, no API key, no build step.
The original page from 2013 is still at http://localhost:8080/2013.

## The 3D page

- `static/index.html`, `app.css`, `app.js`: the page, its menu and the panel at the bottom
- `static/scene.js`: the mountain, the trail line and the camera
- `static/trail-math.js`: distances, climbing, steepness and the elevation profile
- `static/terrain/`: ready-made heights, shading and trail points
- `static/vendor/`: three.js r128 (MIT) and the National Park typeface (SIL Open Font License)

Heights are drawn 1.5 times taller than they are. Link straight to a trail with its id, such as `/#hellbrook`.

## Add or change a mountain

The trails come from the GPS recordings in the `.csv` files (not the `-out.csv` ones). Edit the lists in `tools/build_terrain.py`, then:

    pip install rasterio numpy scipy pillow
    python tools/build_terrain.py

Elevation data is from the U.S. Geological Survey's 3D Elevation Program and is in the public domain.
Poke-O-Moonshine uses the 10 meter data because the finer lidar isn't available there; the rest use 1 meter lidar.
