__author__ = 'ddcbenc'

import math
import csv
from collections import namedtuple
import os


def distance_between_coordiantes(lat1, long1, lat2, long2):
	"""
	http://www.johndcook.com/python_longitude_latitude.html
	"""

	# Convert latitude and longitude to
	# spherical coordinates in radians.
	degrees_to_radians = math.pi/180.0

	# phi = 90 - latitude
	phi1 = (90.0 - lat1)*degrees_to_radians
	phi2 = (90.0 - lat2)*degrees_to_radians

	# theta = longitude
	theta1 = long1*degrees_to_radians
	theta2 = long2*degrees_to_radians

	# Compute spherical distance from spherical coordinates.

	# For two locations in spherical coordinates
	# (1, theta, phi) and (1, theta, phi)
	# cosine( arc length ) =
	#    sin phi sin phi' cos(theta-theta') + cos phi cos phi'
	# distance = rho * arc length

	cos = (math.sin(phi1)*math.sin(phi2)*math.cos(theta1 - theta2) +
	       math.cos(phi1)*math.cos(phi2))
	# rounding can push cos just past 1 when both points are the same
	arc = math.acos( max(-1.0, min(1.0, cos)) )

	# Remember to multiply arc by the radius of the earth
	# in your favorite set of units to get length.
	return arc * 3960


def trail_path_and_hegith(trail_id):

	path = []

	trail_files = {"hellbrook" : "hell-brook-out.csv",
	               "stowepinnacle"  : "stowe-pinnacle-out.csv",
	               "camelshump" : "camels-hump-out.csv",
	               "boltonvalley" : "bolton-valley-out.csv",
	               "chesterfield"    : "chesterfield-out.csv",
	               "hinsdale" : "hinsdale-out.csv",
	               "madamesherry" : "madame-sherry-out.csv",
	               "pokeomoonshine" : "poke-o-moonshine-out.csv",
	                "vernon" : "vernon-out.csv"
	}

	file = trail_files.get(trail_id)
	if file:
		with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), file), newline='') as csvfile:
			reader = csv.reader(csvfile)
			for row in reader:
				path.append([float(point) for point in row])

	return normalize_trail_and_get_vertical_height(path)



def normalize_trail_and_get_vertical_height(trail_path):

	min_x = min((point[0] for point in trail_path))
	max_x = max((point[0] for point in trail_path))
	delta_x = max_x - min_x

	min_y = min((point[1] for point in trail_path))
	max_y = max((point[1] for point in trail_path))
	delta_y = max_y-min_y

	min_z = min((point[2] for point in trail_path))
	max_z = max((point[2] for point in trail_path))
	delta_z = max_z - min_z

	x_offset = min_x + (delta_x/2)
	y_offset = min_y + (delta_y/2)
	z_offset = min_z + (delta_z/2)

	return int(delta_z), [(point[0]-x_offset, point[1]-y_offset, point[2]-z_offset)  for point in trail_path]




class Trail:
	def __init__(self, id, name, description, lat, long, elevation, trail_length, difficulty, checkins_30d, checkins_lifetime, image_url=""):
		self.name = name
		self.description = description
		self.lat = lat
		self.long = long
		self.trail_length = trail_length
		self.difficulty = difficulty
		self.elevation = elevation
		self.id = id
		self.checkins_30d = checkins_30d
		self.checkins_lifetime = checkins_lifetime
		self.image_url = image_url


def filter_by_locations(locations, radius, lat, long):
	"""
	return locations that are within the radius of the lat long provided
	"""

	close_locations = []
	for location in locations:
		distance = distance_between_coordiantes(lat, long, location.lat, location.long)
		if distance < radius:
			close_locations.append(location)

	return close_locations



def find_locations(radius, lat, long):
	locations = []

	locations.append(Trail(id="hellbrook",
	                       name="Hell Brook",
	                       description="""This very challenging trail begins at a
											right fork 0.1 miles up the Sunset Ridge
											Trail and follows a more direct route
											up a steep, forested ravine for 1.4 miles,
											rejoining the Sunset Ridge Trail a couple
											of hundred feet East of its intersection
											with the Long Trail. Proceed North on
											the Long Trail 0.2m to the Chin.""",
	                       lat=44.548798, long=-72.794587, elevation=542.3023681640625,
	                       trail_length=4.89,
	                       difficulty="Difficult",
	                       checkins_30d=5,
	                       checkins_lifetime=57,
	                       image_url="http://2.bp.blogspot.com/_Rmav50MtQoU/TDc3_AgYXZI/AAAAAAAADGk/oBskAxOMoqI/s1600/Mount+Mansfield+-+chin3.JPG"))

	locations.append(Trail(id="stowepinnacle",
	                       name="Stowe Pinnacle",
	                       description="""Follow the CCC road an additional 0.2m South
											from the intersection with Sunset Ridge Trail.
											The Halfway House Trail intersects with The
											Long Trail after 1.1m.  Continue South on The
											Long Trail for 0.2m to the Summit Station.""",
	                       lat=44.429751, long=-72.650441, elevation=542.3023681640625,
	                       trail_length=4.72,
	                       difficulty="Moderate",
	                       checkins_30d=7,
	                       checkins_lifetime=54,
	                       image_url="http://farm9.staticflickr.com/8306/7937074492_a43df4e7b6_h.jpg"))

	locations.append(Trail(id="camelshump",
	                       name="Camel's Hump",
	                       description="""From the parking area at the Underhill State Park
											Ranger Station, follow the CCC road or Eagle Cut
											trail up to the trail heads.  (Eagle Cut, through
											slightly shoerter, is a steeper climb).  All trails
											marked with blue blazes""",
	                       lat=44.36958, long=-72.87931, elevation=542.3023681640625,
	                       trail_length=4.96,
	                       difficulty="Easy",
	                       checkins_30d=32,
	                       checkins_lifetime=271,
	                       image_url="https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/CamelsHumpVT2012.jpg/800px-CamelsHumpVT2012.jpg"))


	locations.append(Trail(id="boltonvalley",
	                       name="Bolton Valley",
	                       description="""From the CCC road, follow the Sunset Ridge Trail
											0.7m to a spur bearing left 0.2m to Cantilever
											Rock.  Wedged between two boulders, this natural
											stone obelisk projects horizontally over 30 feet into
											space, some 60 feet above your vantage point at the
											base of a 100 foot cliff.""",
	                       lat=44.42016460428325, long=-72.85195112228394, elevation=542.3023681640625,
	                       trail_length=3.21,
	                       difficulty="Moderate",
	                       checkins_30d=8,
	                       checkins_lifetime=63,
	                       image_url="http://www.bikerag.com/images/PICTURES/vt_bolton_valley_pics/boltoncautiondrop.JPG"))

	#TODO: update descriptions difficulty and tail_len
	locations.append(Trail(id="chesterfield",
	                       name="Chesterfield",
	                       description="""From the CCC road, follow the Sunset Ridge Trail
											0.7m to a spur bearing left 0.2m to Cantilever
											Rock.  Wedged between two boulders, this natural
											stone obelisk projects horizontally over 30 feet into
											space, some 60 feet above your vantage point at the
											base of a 100 foot cliff.""",
	                       lat=42.864804, long=-72.518212, elevation=542.3023681640625,
	                       trail_length=3.21,
	                       difficulty="Moderate",
	                       checkins_30d=2,
	                       checkins_lifetime=19,
	                       image_url="http://www.hdwallpapersinn.com/wp-content/uploads/2013/03/Mountain-Valley.jpg"))

	#TODO: update descriptions difficulty and tail_len
	locations.append(Trail(id="hinsdale",
	                       name="Hinsdale",
	                       description="""From the CCC road, follow the Sunset Ridge Trail
											0.7m to a spur bearing left 0.2m to Cantilever
											Rock.  Wedged between two boulders, this natural
											stone obelisk projects horizontally over 30 feet into
											space, some 60 feet above your vantage point at the
											base of a 100 foot cliff.""",
	                       lat=42.852963, long=-72.549099, elevation=542.3023681640625,
	                       trail_length=3.21,
	                       difficulty="Moderate",
	                       checkins_30d=16,
	                       checkins_lifetime=120,
	                       image_url="http://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/View_of_Mount_Wachusett_and_Wachusett_Lake_from_the_Westminster_side%2C_MA.jpg/1280px-View_of_Mount_Wachusett_and_Wachusett_Lake_from_the_Westminster_side%2C_MA.jpg"))

	#TODO: update descriptions difficulty and tail_len
	locations.append(Trail(id="madamesherry",
	                       name="Madame Sherry",
	                       description="""From the CCC road, follow the Sunset Ridge Trail
											0.7m to a spur bearing left 0.2m to Cantilever
											Rock.  Wedged between two boulders, this natural
											stone obelisk projects horizontally over 30 feet into
											space, some 60 feet above your vantage point at the
											base of a 100 foot cliff.""",
	                       lat=42.864662, long=-72.51831, elevation=542.3023681640625,
	                       trail_length=3.21,
	                       difficulty="Moderate",
	                       checkins_30d=16,
	                       checkins_lifetime=120,
	                       image_url="http://thedreamyidealist.files.wordpress.com/2013/07/dscn4577.jpg"))

	#TODO: update descriptions difficulty and tail_len
	locations.append(Trail(id="pokeomoonshine",
	                       name="Poke-O-Moonshine",
	                       description="""From the CCC road, follow the Sunset Ridge Trail
											0.7m to a spur bearing left 0.2m to Cantilever
											Rock.  Wedged between two boulders, this natural
											stone obelisk projects horizontally over 30 feet into
											space, some 60 feet above your vantage point at the
											base of a 100 foot cliff.""",
	                       lat=44.401525, long=-73.502856, elevation=542.3023681640625,
	                       trail_length=3.21,
	                       difficulty="Moderate",
	                       checkins_30d=16,
	                       checkins_lifetime=120,
	                       image_url="http://upload.wikimedia.org/wikipedia/commons/0/0d/Poke-O-Moonshine_cliffs_panorama.jpg"))

	#TODO: update descriptions difficulty and tail_len
	locations.append(Trail(id="vernon",
	                       name="Vernon",
	                       description="""From the CCC road, follow the Sunset Ridge Trail
											0.7m to a spur bearing left 0.2m to Cantilever
											Rock.  Wedged between two boulders, this natural
											stone obelisk projects horizontally over 30 feet into
											space, some 60 feet above your vantage point at the
											base of a 100 foot cliff.""",
	                       lat=42.850739, long=-72.556667, elevation=542.3023681640625,
	                       trail_length=3.21,
	                       difficulty="Moderate",
	                       checkins_30d=16,
	                       checkins_lifetime=120,
	                       image_url="http://upload.wikimedia.org/wikipedia/commons/e/e2/Mount_mansfield_20040926.jpg"))

	locations = filter_by_locations(locations, radius, lat, long)

	return locations



