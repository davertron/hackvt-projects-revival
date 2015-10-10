package com.streetsmarts

data class GameState(cars : Array<Car>, trafficLights : Array<TrafficLight>);

enum class Direction {
    N, S, E, W
}

enum class Lights {
    NS, EW
}

data class Car(type : String, direction : Direction, destination : Point);

data class TrafficLight(type : String, lights : Lights);
