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
	                       description="The hills are alive with the sound of music",
	                       lat=44.548798, long=-72.794587, elevation=542.3023681640625,
	                       trail_length=1500,
	                       difficulty="medium"))

	locations.append(Trail(id="stowepinnacle",
	                       name="Stowe Pinnacle",
	                       description="Corey once wore the same underwear for a whole month.  This trail rocks!",
	                       lat=44.429751, long=-72.650441, elevation=542.3023681640625,
	                       trail_length=3500,
	                       difficulty="medium-rare"))

	locations.append(Trail(id="camelshump",
	                       name="Camels Hump",
	                       description="A Trail shaped like the hump of a camel",
	                       lat=44.36958, long=-72.87931, elevation=542.3023681640625,
	                       trail_length=3500,
	                       difficulty="medium-rare"))

	locations.append(Trail(id="boltonvalleyout",
	                       name="Bolton Valley",
	                       description="David Davis Likes to sing Back Street Boys in the shower",
	                       lat=44.429751, long=-72.650441, elevation=542.3023681640625,
	                       trail_length=3500,
	                       difficulty="medium-rare"))

	return locations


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

	x_offset = min_x + (delta_x/2)
	y_offset = min_y + (delta_y/2)
	z_offset = min_z + (delta_z/2)

	return [(point[0]-x_offset, point[1]-y_offset, point[2]-z_offset)  for point in trail_path]


def trail_path(trail_id):

	path = []

	trail_files = {"hellbrook" : "hell-brook-out.csv",
	               "stowepinnacle"  : "stowe-pinnacle-out.csv",
	               "camelshump" : "camels-hump-out.csv",
	               "boltonvalleyout" : "bolton-valley-out.csv"
	               }

	file = trail_files.get(trail_id)
	if file:
		with open(file, 'rb') as csvfile:
			reader = csv.reader(csvfile)
			for row in reader:
				path.append([float(point) for point in row])

	return normalize_trail(path)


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
