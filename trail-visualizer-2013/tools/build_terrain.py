#!/usr/bin/env python3
"""Build the terrain and trail files that the 3D page loads.

    pip install rasterio numpy scipy pillow
    python tools/build_terrain.py              all mountains
    python tools/build_terrain.py camelshump   just one

You only need this to add or change a mountain: the results are committed in
static/terrain/. Elevation comes from the USGS 3D Elevation Program, which is
free and needs no key or account. Only the parts that are needed get downloaded.

For each mountain this writes
    <mountain>.heights   a grid of heights: uint16, little endian, decimeters
    <mountain>.jpg       shading at finer detail: red = sunlight, green = how
                         open the spot is (ridge or hollow), blue = steepness
and trails.json, which describes every mountain and holds every trail's points.
"""

import csv
import json
import os
import sys

import numpy as np
import rasterio
from PIL import Image
from rasterio.transform import from_origin
from rasterio.warp import Resampling, reproject, transform
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates
from scipy.spatial import cKDTree

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "static", "terrain")
USGS = "/vsicurl/https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/"
CRS = "EPSG:26918"  # UTM zone 18N, in meters

GRID_POINTS = 140_000
SHADING_PIXELS = 2_300_000
MARGIN = 800  # least distance from a trail to the edge, in meters

VERMONT = "1m/Projects/VT_Statewide_A23/TIFF/USGS_1M_18_x{x}y{y}_VT_Statewide_A23.tif"
NEW_HAMPSHIRE = "1m/Projects/NH_CT_RiverNorthL6_2015/TIFF/USGS_one_meter_x{x}y{y}_NH_CT_RiverNorthL6_2015.tif"

# center (lat, long) and size (east-west, north-south, in meters) take in the whole mountain.
# lidar: 1 m sources, best first. tile: the 10 m USGS tile, used for the heights and to fill gaps.
# view: opening camera, as compass bearing from the mountain and angle above the horizon.
# trails: id, name, recording, and whether the recording runs from the top down.
MOUNTAINS = {
	"camelshump": dict(
		area="Near Burlington", center=(44.326, -72.885), size=(10500, 12400), tile="n45w073", lidar=[VERMONT],
		view=(290, 25), trails=[("camelshump", "Camel's Hump", "camels-hump.csv", False)]),
	"mansfield": dict(
		area="Near Burlington", center=(44.540, -72.815), size=(9500, 10500), tile="n45w073", lidar=[VERMONT],
		view=(70, 37), trails=[("hellbrook", "Hell Brook", "hell-brook.csv", False)]),
	"stowepinnacle": dict(
		area="Near Burlington", center=(44.432, -72.655), size=(8500, 9000), tile="n45w073", lidar=[VERMONT],
		view=(285, 27), trails=[("stowepinnacle", "Stowe Pinnacle", "stowe-pinnacle.csv", True)]),
	"bolton": dict(
		area="Near Burlington", center=(44.432, -72.825), size=(8500, 8500), tile="n45w073", lidar=[VERMONT],
		view=(325, 30), trails=[("boltonvalley", "Bolton Valley", "bolton-valley.csv", False)]),
	"pokeomoonshine": dict(
		area="Near Burlington", center=(44.402, -73.514), size=(6500, 6500), tile="n45w074", lidar=[],
		view=(95, 28), trails=[("pokeomoonshine", "Poke-O-Moonshine", "poke-o-moonshine.csv", False)]),
	"wantastiquet": dict(
		area="Near Brattleboro", center=(42.861, -72.538), size=(7000, 7000), tile="n43w073", lidar=[NEW_HAMPSHIRE, VERMONT],
		view=(235, 30), trails=[
			("chesterfield", "Chesterfield", "chesterfield.csv", False),
			("hinsdale", "Hinsdale", "hinsdale.csv", False),
			("madamesherry", "Madame Sherry", "madame-sherry.csv", False),
			("vernon", "Vernon", "vernon.csv", False)]),
}


def read_elevation(files, west, north, width, height, cell):
	"""Heights in meters on our own grid. The first file that covers a spot wins; NaN where none does."""
	result = np.full((height, width), np.nan, "f4")
	for name in files:
		if not np.isnan(result).any():
			break
		layer = np.full((height, width), np.nan, "f4")
		try:
			with rasterio.open(USGS + name) as source:
				# Read a reduced copy when it is still finer than our grid
				levels = [i for i, factor in enumerate(source.overviews(1)) if factor * source.res[0] <= cell]
			options = {"overview_level": levels[-1]} if levels and name.startswith("1m/") else {}
			with rasterio.open(USGS + name, **options) as source:
				reproject(rasterio.band(source, 1), layer, dst_transform=from_origin(west, north, cell, cell),
				          dst_crs=CRS, dst_nodata=np.nan, resampling=Resampling.bilinear)
		except rasterio.errors.RasterioIOError as error:
			if "404" not in str(error) and "does not exist" not in str(error):
				raise
			continue  # no tile here: outside that survey
		layer[layer < -100] = np.nan
		result = np.where(np.isnan(result), layer, result)
	return result


def shading(heights, cell):
	south, east = np.gradient(heights, cell)
	bump = 1.6  # exaggerate the relief a little
	length = np.sqrt(1 + (bump * east) ** 2 + (bump * south) ** 2)

	def light(bearing, angle):
		b, a = np.radians(bearing), np.radians(angle)
		x, y, z = np.sin(b) * np.cos(a), np.cos(b) * np.cos(a), np.sin(a)
		return np.clip((-bump * east * x + bump * south * y + z) / length, 0, 1)

	sun = .72 * light(300, 38) + .28 * light(40, 55)
	openness = sum(np.tanh((heights - gaussian_filter(heights, r / cell)) / (r * .22)) for r in (40, 140, 450)) / 3
	steepness = np.hypot(east, south) / 1.2
	return (np.dstack([sun, openness * .5 + .5, steepness]) * 255).clip(0, 255).astype("u1")


def read_trail(name, reverse):
	with open(os.path.join(ROOT, name), newline="") as recording:
		points = [(float(row[0]), float(row[1])) for row in csv.reader(recording) if len(row) >= 2]
	if reverse:
		points.reverse()
	x, y = map(np.array, transform("EPSG:4326", CRS, [p[0] for p in points], [p[1] for p in points]))
	moved = np.r_[True, np.hypot(np.diff(x), np.diff(y)) > 0]
	return x[moved], y[moved]


def shape_of(x, y):
	"""How the recording runs: one way, a loop, or up and back on the same path."""
	if np.hypot(x[0] - x[-1], y[0] - y[-1]) > 250:
		return "one way"
	points = np.c_[x, y]
	half = len(points) // 2
	apart = np.median(cKDTree(points[:half]).query(points[half:])[0])
	return "out and back" if apart < 25 else "loop"


def build(key):
	mountain = MOUNTAINS[key]
	(cx,), (cy,) = transform("EPSG:4326", CRS, [mountain["center"][1]], [mountain["center"][0]])
	width, height = mountain["size"]
	west, north = cx - width / 2, cy + height / 2

	coarse = ["13/TIFF/current/%s/USGS_13_%s.tif" % (mountain["tile"], mountain["tile"])]
	cell = (width * height / GRID_POINTS) ** .5
	columns, rows = int(width / cell), int(height / cell)
	grid = read_elevation(coarse, west, north, columns, rows, cell)
	if np.isnan(grid).any():
		sys.exit("%s: the area reaches outside the 10 m tile" % key)
	np.round(grid.clip(0) * 10).astype("<u2").tofile(os.path.join(OUT, key + ".heights"))

	fine = (width * height / SHADING_PIXELS) ** .5
	size = int(width / fine), int(height / fine)
	tiles = [survey.format(x=x, y=y) for survey in mountain["lidar"]
	         for x in range(int(west // 10000), int((west + width) // 10000) + 1)
	         for y in range(int((north - height) // 10000) + 1, int(north // 10000) + 2)]
	detail = read_elevation(tiles, west, north, *size, fine)
	covered = 1 - np.isnan(detail).mean()
	if covered < 1:
		detail = np.where(np.isnan(detail), read_elevation(coarse, west, north, *size, fine), detail)
	Image.fromarray(shading(detail, fine)).save(os.path.join(OUT, key + ".jpg"), quality=76, subsampling=0)
	print("%s: %d x %d grid every %.0f m, lidar covers %.0f%%" % (key, columns, rows, cell, covered * 100))

	trails = []
	for trail_id, name, recording, reverse in mountain["trails"]:
		x, y = read_trail(recording, reverse)
		if min(x.min() - west, west + width - x.max(), north - y.max(), y.min() - north + height) < MARGIN:
			sys.exit("%s: %s runs too close to the edge; move the center or raise the size" % (key, name))
		along = np.r_[0, np.cumsum(np.hypot(np.diff(x), np.diff(y)))]
		even = np.linspace(0, along[-1], int(min(520, along[-1] / 12)))
		step = even[1]
		east = gaussian_filter1d(np.interp(even, along, x) - west, 12 / step, mode="nearest")
		south = gaussian_filter1d(north - np.interp(even, along, y), 12 / step, mode="nearest")
		ground = map_coordinates(grid, [south / cell - .5, east / cell - .5], order=1, mode="nearest")
		ground = gaussian_filter1d(ground, 40 / step, mode="nearest")  # GPS wobble is not climbing
		trails.append(dict(id=trail_id, name=name, area=mountain["area"], mountain=key, shape=shape_of(x, y),
		                   length=round(float(along[-1]), 1),
		                   points=[[round(float(v), 1) for v in p] for p in zip(east, south, ground)]))
		climb = np.diff(ground).clip(0).sum()
		print("  %s: %.1f mi %s, %.0f ft climb" % (name, along[-1] / 1609.34, trails[-1]["shape"], climb * 3.28084))
	return dict(columns=columns, rows=rows, cell=round(float(cell), 4), view=mountain["view"]), trails


def main(keys):
	os.makedirs(OUT, exist_ok=True)
	index = os.path.join(OUT, "trails.json")
	data = {"mountains": {}, "trails": []}
	if keys and os.path.exists(index):
		with open(index, encoding="utf-8") as file:
			data = json.load(file)
	for key in keys or MOUNTAINS:
		info, trails = build(key)
		data["mountains"][key] = info
		data["trails"] = [t for t in data["trails"] if t["mountain"] != key] + trails
	order = list(MOUNTAINS)
	data["trails"].sort(key=lambda t: order.index(t["mountain"]))
	with open(index, "w", encoding="utf-8", newline="\n") as file:
		json.dump(data, file, separators=(",", ":"))


if __name__ == "__main__":
	unknown = [key for key in sys.argv[1:] if key not in MOUNTAINS]
	if unknown:
		sys.exit("Unknown mountain: %s. Known: %s" % (", ".join(unknown), ", ".join(MOUNTAINS)))
	main(sys.argv[1:])
