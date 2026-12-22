package com.streetsmarts

import java.util.*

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

    private fun findLightByPoint(lights: ArrayList<TrafficLight>, pt: Point): TrafficLight? {
        for(light in lights){
            if(light.point == pt){
                return light;
            }
        }

        return null;
    }

    fun pointBlockedByTrafficlight(car : Car?, lights : ArrayList<TrafficLight>, pt: Point): Boolean {

        //Hack: checking for a car to enter the grid, we don't have a car yet
        if(car == null){
            return false;
        }

        var light = findLightByPoint(lights, pt);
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