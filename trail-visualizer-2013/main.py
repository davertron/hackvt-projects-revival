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
			trail_detail["path"] = trail_path(trail.id)

			all_info.append(trail_detail)

		return json.dumps(all_info)


if __name__ == "__main__":
	app.run()
