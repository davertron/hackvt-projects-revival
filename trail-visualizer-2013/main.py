#!/usr/bin/env python

# account REMOVED_ACCOUNT
# password REMOVED

import web
import json
from dataSets import *


urls = (
        "/trails/(.*)/", "TrailInfo",
        "/trails/", "trails",
        "/qr/(.*)/(.*)/", "QrCheckPoints",
        "/", "main",
        "/.*", "hello",

        )

app = web.application(urls, globals())


class hello:
	def GET(self):
		return 'default'

class main:
	def GET(self):

		return open("static/index.html").read()


class QrCheckPoints:
	def GET(self, trail, checkpoint):

		web.seeother("/trails/"+trail)


def hiking_time(length, difficulty):

	miles_per_hour = 5.0;
	if difficulty == "Moderate":  miles_per_hour = 4.2
	if difficulty == "Difficult": miles_per_hour = 2.9

	total_mins = int(length/miles_per_hour * 60)
	mins = total_mins % 60
	hours = int(total_mins / 60)

	return "%02d:%02d"%(hours, mins)


class trails:
	def GET(self):
		inputs = web.input(radius=1000, lat=44.548798, long=-72.794587)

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
			height, path = trail_path_and_hegith(trail.id)
			trail_detail["path"] = path
			trail_detail["height"] = height
			trail_detail["avg_duration"] = hiking_time(trail.trail_length, trail.difficulty)

			all_info.append(trail_detail)

		return json.dumps(all_info)


if __name__ == "__main__":
	app.run()
