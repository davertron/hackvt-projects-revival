package com.streetsmarts

/**
 * Created by ddcbenc on 10/10/15.
 */
class MoveResolver {

    fun pointBlocked(cars : List<Car>, pt : Point) : Boolean {

        return pointBlockedByCar(cars, pt);// && pointBlockedByTrafficlight(cars, pt) && pointBlockByStopSign(cars, pt);
    }

    fun pointBlockedByCar(cars : List<Car>, pt : Point) : Boolean {
        for(car in cars) {
            if(pt.equals(car.point)) {
                //println("Point (" + pt.x + "," + pt.y + ") is blocked!");
                return true;
            }
        }
        //println("Point (" + pt.x + "," + pt.y + ") is clear!");
        return false;
    }

    fun pointBlockedByTrafficlight(car : Car?, lights : Map<Point, TrafficLight>, pt: Point): Boolean {

        //Hack: checking for a car to enter the grid, we don't have a car yet
        if(car == null){
            return false;
        }

        var light = lights[pt];
        if(light == null){
            return false;
        }

        if(light.rightOfWay == LightRightOfWay.EW && pt.y == car.point.y){
            return true;
        }


        if(light.rightOfWay == LightRightOfWay.NS && pt.x == car.point.x){
            return true;
        }

        return false;
    }

    fun pointBlockByStopSign(cars: List<Car>, pt: Point): Boolean {
        return false;
    }


}