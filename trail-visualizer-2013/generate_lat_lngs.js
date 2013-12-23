/* 
 * A script to generate a grid of points from upper left to lower right lat
 * lngs 
 */

// Hard-coded to generate points for mt. mansfield, but change the points below
// to get a different grid
var upperLeftLat = 44.549194031647815,
    upperLeftLong = -72.83008575439453,
    lowerRightLat = 44.53353314727455,
    lowerRightLong = -72.80450820922852;

var latDiff = upperLeftLat - lowerRightLat,
    longDiff = lowerRightLong - upperLeftLong;

// Get 40 points between each corner in the x and y directions
var NUM_OF_POINTS = 40;
var latDistance = latDiff / NUM_OF_POINTS,
    longDistance = longDiff / NUM_OF_POINTS;

var points = [];
for(var lat = lowerRightLat; lat < upperLeftLat; lat += latDistance){
    for(var lng = upperLeftLong; lng < lowerRightLong; lng += longDistance){
        points.push({lat: lat, lng: lng});
    }
}
console.log(JSON.stringify(points));
