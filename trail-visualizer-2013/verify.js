var fs = require('fs'),
    mansfieldPoints = JSON.parse(fs.readFileSync('mount_mansfield_points.json')),
    elevations = JSON.parse(fs.readFileSync('elevations.json')),
    pointsMissingElevations = [],
    i,
    j,
    found;

for(i = 0; i < mansfieldPoints.length; i++){
    found = false;

    for(j = 0; j < elevations.length; j++){
        if(elevations[j].location.lat === mansfieldPoints[i].lat && elevations[j].location.lng === mansfieldPoints[i].lng){
            found = true;
            break;
        }
    }

    if(!found){
        pointsMissingElevations.push(mansfieldPoints[i]);
    }
}

console.log('Number of points missing elevations: ' + pointsMissingElevations.length);
console.log(JSON.stringify(pointsMissingElevations));
