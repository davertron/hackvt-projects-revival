package com.streetsmarts

/**
 * Created by ddcbenc on 10/10/15.
 */
class moveResolver {

    fun pointBlocked(cars : List<Car>, pt : Point) : Boolean {

        return pointBlockedByCar(cars, pt) && pointBlockedByTrafficlight(cars, pt) && pointBlockByStopSign(cars, pt);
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

    private fun pointBlockedByTrafficlight(cars: List<Car>, pt: Point): Boolean {
        return false;
    }

    private fun pointBlockByStopSign(cars: List<Car>, pt: Point): Boolean {
        return false;
    }


}