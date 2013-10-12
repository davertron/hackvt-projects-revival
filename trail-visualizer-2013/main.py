#!/usr/bin/env python

# account REMOVED_ACCOUNT
# password REMOVED

import web
import json
import csv
from collections import namedtuple
import os


urls = (
        "/trails/(.*)/", "TrailInfo",
        "/trails/", "trails",
        "/qr/(.*)/(.*)/", "QrCheckPoints",
        "/.*", "hello",
        )

app = web.application(urls, globals())

class hello:
	def GET(self):
		return 'default'

class QrCheckPoints:
	def GET(self, trail, checkpoint):

		web.seeother("/trails/"+trail)

class trails:
	def GET(self):
		inputs = web.input(radius=10, lat=0, long=0)

		radius = int(inputs.radius)
		location_lat = int(inputs.lat)
		location_long  = int(inputs.long)

		return json.dumps({"radius":radius, "location":(location_lat, location_long)})


class Trail:
	def __init__(self, id, name, description, lat, long, elevation, trail_length, difficulty):
		self.name = name
		self.description = description
		self.lat = lat
		self.long = long
		self.trail_length = trail_length
		self.difficulty = difficulty
		self.elevation = elevation
		self.id = id


def find_locations(radius, lat, long):
	locations = []

	locations.append(Trail(id="hellbrook",
	                       name="Hell Brook",
	                       description="A trail. Duh.",
	                       lat=44.548798, long=-72.794587, elevation=542.3023681640625,
	                       trail_length=1500,
	                       difficulty="medium"))

	locations.append(Trail(id="stowepinnacle",
	                       name="Stowe Pinnacle",
	                       description="Best trail in Vermont.  Boom!",
	                       lat=44.548798, long=-75.794587, elevation=542.3023681640625,
	                       trail_length=3500,
	                       difficulty="medium-rare"))

	locations.append(Trail(id="stowepinnacle2",
	                       name="Stowe Pinnacle the sequal",
	                       description="Its not a real trail!",
	                       lat=44.548798, long=-75.794587, elevation=542.3023681640625,
	                       trail_length=3500,
	                       difficulty="medium-rare"))

	locations.append(Trail(id="stowepinnacle3",
	                       name="Tree Sap Hill",
	                       description="David Davis Likes long walks on the beach",
	                       lat=44.548798, long=-75.794587, elevation=542.3023681640625,
	                       trail_length=3500,
	                       difficulty="medium-rare"))

	return normalize_trail(locations)


def normalize_trail(trail_path):
	min_x = min((point[0] for point in trail_path))
	max_x = max((point[0] for point in trail_path))
	delta_x = max_x - min_x

	min_y = min((point[1] for point in trail_path))
	max_y = max((point[1] for point in trail_path))
	delta_y = max_y-min_y

	min_z = min((point[2] for point in trail_path))
	max_z = max((point[2] for point in trail_path))
	delta_z = max_z - min_z

	#delta = max(delta_x, delta_y, delta_z)
	scale = 1 #2/delta

	x_offset = 0 - (delta_x*scale)/2
	y_offset = 0 - (delta_y*scale)/2
	z_offset = 0 - (delta_z*scale)/2

	return [(point[0]*scale+x_offset, point[1]*scale+y_offset, point[2]*scale+z_offset)  for point in trail_path]


def trail_path(trail_id):

	path = []

	trail_files = {"hellbrook" : "hell-brook-out.csv",
	               "stowepinnacle"  : "stowe-pinnacle-out.csv",
	               "stowepinnacle2" : "stowe-pinnacle-out.csv",
	               "stowepinnacle3" : "stowe-pinnacle-out.csv"
	               }

	file = trail_files.get(trail_id)
	if file:
		with open(file, 'rb') as csvfile:
			reader = csv.reader(csvfile)
			for row in reader:
				path.append([float(point) for point in row])

	return path


class trails:
	def GET(self):
		inputs = web.input(radius=10, lat=0.0, long=0.0)

		radius = float(inputs.radius)
		lat = float(inputs.lat)
		long  = float(inputs.long)

		trails = find_locations(radius, lat, long )

		all_info = []
		for trail in trails:
			trail_detail = {}

			#copy trail properites
			for k,v in trail.__dict__.iteritems():
				trail_detail[k] = v

			#get the actual points for the trail
			trail_detail["path"] = trail_path(trail.id)

			all_info.append(trail_detail)

		return json.dumps(all_info)


if __name__ == "__main__":
	app.run()
