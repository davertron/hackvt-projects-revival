package com.streetsmarts

data class GameState(var cars : Array<Car>, var trafficLights : Array<TrafficLight>) {

    fun toString(level : Level) : String {
        var s = "";
        return s;
    }
}

enum class Direction {
    N, S, E, W, NE, SE, NW, SW
}

enum class Lights {
    NS, EW
}

data class Car(var id : String, var type : String, var direction : Direction, var destination : Point, var point : Point);

data class TrafficLight(var type : String, var lights : Lights);
