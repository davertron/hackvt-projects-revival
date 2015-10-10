package com.streetsmarts

import java.util.*

data class Level(var n : Int, var grid : Grid, var sources : Array<Source>, var lights : Map<Point, TrafficLight>) {
    var sourcesBackup : ArrayList<Source> = ArrayList<Source>();

    fun backup() {
        for(src in sources) {
            var carsBackup = ArrayList<Car>();
            for(car in src.cars) {
                var carBackup = Car(car.id, car.type, car.direction, car.destination, Point(car.point.x, car.point.y), car.delay);
                carsBackup.add(carBackup);
            }
            var srcBackup = Source(src.point.copy(), carsBackup);
            sourcesBackup.add(srcBackup);
        }
    }

    fun reset() {
        var sourcesReset = ArrayList<Source>();
        for(src in sourcesBackup) {
            var carsReset = ArrayList<Car>();
            for(car in src.cars) {
                var carReset = Car(car.id, car.type, car.direction, car.destination, Point(car.point.x, car.point.y), car.delay);
                carsReset.add(carReset);
            }
            var srcReset = Source(src.point.copy(), carsReset);
            sourcesReset.add(srcReset);
        }
        this.sources = sourcesReset.toTypedArray();
    }
}

data class Grid(var cells : Array<Array<GridCell>>);

data class GridCell(var type : String);

data class Source(var point : Point, var cars : ArrayList<Car>);