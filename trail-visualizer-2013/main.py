#!/usr/bin/env python3
"""Trail visualizer server. Needs only the Python 3 standard library.

    python main.py [port]      then open http://localhost:8080/

The 3D page needs no key. The original page from 2013 is still at /2013. It
shows a Google map if there is a key in the GOOGLE_MAPS_API_KEY environment
variable or in local_config.json (see local_config.example.json), and a plain
list of trails if there isn't.
"""

import html
import json
import os
import re
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, quote, urlsplit

from dataSets import find_locations, trail_path_and_hegith

ROOT = os.path.dirname(os.path.abspath(__file__))
MAPS_PLACEHOLDER = "<!-- GOOGLE_MAPS_SCRIPT -->"


def google_maps_key():
	key = os.environ.get("GOOGLE_MAPS_API_KEY")
	if key:
		return key

	try:
		with open(os.path.join(ROOT, "local_config.json"), encoding="utf-8") as config:
			return json.load(config).get("google_maps_api_key", "")
	except FileNotFoundError:
		return ""


def page(name):
	with open(os.path.join(ROOT, "static", name), encoding="utf-8") as file:
		return file.read()


def page_2013():
	key = google_maps_key()
	script = ""
	if key:
		src = "https://maps.googleapis.com/maps/api/js?key=" + quote(key, safe="")
		script = '<script type="text/javascript" src="%s"></script>' % html.escape(src)

	return page("2013.html").replace(MAPS_PLACEHOLDER, script)


def hiking_time(length, difficulty):

	miles_per_hour = 5.0
	if difficulty == "Moderate":  miles_per_hour = 4.2
	if difficulty == "Difficult": miles_per_hour = 2.9

	total_mins = int(length/miles_per_hour * 60)

	return "%02d:%02d" % divmod(total_mins, 60)


def trails(radius, lat, long):
	all_info = []
	for trail in find_locations(radius, lat, long):
		#copy trail properites
		trail_detail = dict(vars(trail))

		#get the actual points for the trail
		height, path = trail_path_and_hegith(trail.id)
		trail_detail["path"] = path
		trail_detail["height"] = height
		trail_detail["avg_duration"] = hiking_time(trail.trail_length, trail.difficulty)

		all_info.append(trail_detail)

	return all_info


class Handler(SimpleHTTPRequestHandler):
	# Windows can report .js as text/plain, so don't rely on the system's types
	extensions_map = {
		**SimpleHTTPRequestHandler.extensions_map,
		".js": "text/javascript",
		".css": "text/css",
		".png": "image/png",
		".jpg": "image/jpeg",
		".json": "application/json",
		".heights": "application/octet-stream",
		".woff2": "font/woff2",
	}

	def __init__(self, *args, **kwargs):
		super().__init__(*args, directory=ROOT, **kwargs)

	def do_GET(self):
		url = urlsplit(self.path)
		qr = re.fullmatch(r"/qr/([^/]+)/([^/]+)/", url.path)

		if url.path == "/":
			self.reply(page("index.html"), "text/html; charset=utf-8")
		elif url.path in ("/2013", "/2013/"):
			self.reply(page_2013(), "text/html; charset=utf-8")
		elif url.path in ("/trails", "/trails/"):
			self.get_trails(parse_qs(url.query))
		elif qr:
			self.send_response(303)
			self.send_header("Location", "/trails/" + qr.group(1))
			self.end_headers()
		elif self.is_static():
			super().do_GET()
		else:
			self.reply("default", "text/plain; charset=utf-8")

	def do_HEAD(self):
		if self.is_static():
			super().do_HEAD()
		else:
			self.send_error(405)

	def is_static(self):
		# Resolve the path first, so nothing outside static/ (such as
		# local_config.json) can be reached with ".."
		static = os.path.join(ROOT, "static") + os.sep
		return os.path.abspath(self.translate_path(self.path)).startswith(static)

	def get_trails(self, query):
		try:
			radius = float(query.get("radius", [1000])[0])
			lat = float(query.get("lat", [44.548798])[0])
			long = float(query.get("long", [-72.794587])[0])
		except ValueError:
			self.send_error(400, "radius, lat and long must be numbers")
			return

		self.reply(json.dumps(trails(radius, lat, long)), "application/json")

	def reply(self, body, content_type):
		body = body.encode("utf-8")
		self.send_response(200)
		self.send_header("Content-Type", content_type)
		self.send_header("Content-Length", str(len(body)))
		self.end_headers()
		self.wfile.write(body)


if __name__ == "__main__":
	port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
	print("Trail visualizer running at http://localhost:%d/" % port)
	try:
		ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
	except KeyboardInterrupt:
		pass
