package com.streetsmarts

data class GameState(var score : Score, var cars : Array<Car>, var trafficLights : Array<TrafficLightState>) {

    fun toString(level : Level) : String {
        var s = "";
        return s;
    }
}

class TrafficLightState(var point :Point, var rightOfWay: LightRightOfWay);


enum class Direction {
    N, S, E, W, NE, SE, NW, SW
}

enum class LightRightOfWay {
    NS, EW
}

data class Score(var emissions : Int, var totalCars : Int, var successCars : Int);

data class Car(var id : String, var type : String, var direction : Direction, var destination : Point, var point : Point, var delay : Int){
    fun tick() {
        delay--;
    }
}

data class TrafficLight(var type : String, var rightOfWay: LightRightOfWay, var nsDurationTicks : Int, var ewDurationTicks : Int){

    var currentTick = 0;
    fun tick(){
        currentTick++;
        if (rightOfWay == LightRightOfWay.NS){
            if (currentTick > nsDurationTicks){
                rightOfWay = LightRightOfWay.EW;
                currentTick = 0;
            }
        }else{
            if(currentTick > ewDurationTicks){
                rightOfWay = LightRightOfWay.NS;
                currentTick = 0;
            }
        }
    }
}
