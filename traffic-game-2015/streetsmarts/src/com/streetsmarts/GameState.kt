package com.streetsmarts

data class GameState(var score : Score, var cars : Array<Car>, var trafficLights : Map<Point, TrafficLight>) {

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

data class Score(var emissions : Int, var totalCars : Int, var successCars : Int);

data class Car(var id : String, var type : String, var direction : Direction, var destination : Point, var point : Point, var delay : Int){
    fun tick() {
        delay--;
    }
}

data class TrafficLight(var type : String, var lights : Lights, var nsDurationTicks : Int, var ewDurationTicks : Int){

    var currentTick = 0;
    fun tick(){
        currentTick++;
        if (lights == Lights.NS){
            if (currentTick > nsDurationTicks){
                lights = Lights.EW;
                currentTick = 0;
            }
        }else{
            if(currentTick > ewDurationTicks){
                lights = Lights.NS;
                currentTick = 0;
            }
        }
    }
}
