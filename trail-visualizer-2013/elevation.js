/* A script to get a grid of elevations from upper left to lower right */

var request = require('request'),
    sleep = require('sleep'),
    fs = require('fs'),
    async = require('async')
    _ = require('underscore');

var pointsFile = 'missing_mansfield_points.json';
var pointText = fs.readFileSync(pointsFile);
var points = JSON.parse(pointText);

// DEBUG
//_.each(points, function(p){ console.log(p.lat, p.lng); });

var requestUrls = [],
    currentRequestUrl = 'http://maps.googleapis.com/maps/api/elevation/json?sensor=false&locations=';
// TODO: Parse elevations.json and don't add points to urls if we already have
// data for those points.
for(var i = 0; i < points.length; i++){
    if((currentRequestUrl.length + (points[i].lat.toString() + points[i].lng.toString()).length + 2) > 1950){
        requestUrls.push(currentRequestUrl.slice(0, -1));
        currentRequestUrl = 'http://maps.googleapis.com/maps/api/elevation/json?sensor=false&locations=';
    } else {
        currentRequestUrl += points[i].lat.toString() + ',' + points[i].lng.toString() + '|';
    }
}

requestUrls.push(currentRequestUrl.slice(0, -1));

var failedRequests = [],
    getElevationData = function(url, callback){
        sleep.sleep(1);
        console.log(url);
        request(url, function(error, response, body){
            if(!error && response.statusCode === 200){
                var responseBody = JSON.parse(body);
                console.log(body);
                if(responseBody && 
                   responseBody.results && 
                   responseBody.results.length){

                   callback(null, responseBody.results);
                } else {
                    if(responseBody.status){
                        if(responseBody.error_message){
                            console.log('Failed request: ' + responseBody.error_message);
                        } else  {
                            console.log('Failed request: ' + responseBody.status);
                        }
                    }
                    failedRequests.push(url);
                    callback(null, null);
                }
            } else {
                console.log(error, response.statusCode, url.length);
                callback(null, null);
            }
        });
    };

async.map(requestUrls,
    getElevationData,
    function(err, results){
        if(err){
            console.log(err);
        } else {
            if(failedRequests.length > 0){
                sleep.sleep(10);
                async.map(failedRequests, getElevationData, function(err, failedRequestsResults){
                    if(err){
                        console.log(err);
                    } else {
                        console.log(JSON.stringify(_.compact(_.flatten(results.concat(failedRequestsResults)))));
                    }
                });
            } else {
                console.log(JSON.stringify(_.compact(_.flatten(results))));
            }
        }
    }
);

