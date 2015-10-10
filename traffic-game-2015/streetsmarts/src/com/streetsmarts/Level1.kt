package com.streetsmarts

import java.util.*

class Level1 : GameLevel(1) {

    fun get() : Level {
        var cells = grid(
                row(cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass")),
                row(cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass")),
                row(cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass")),
                row(cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass")),
                row(
                        cell("road_straight_EW"), cell("road_straight_EW"), cell("road_straight_EW"), cell("road_straight_EW"), cell("road_straight_EW"),
                        cell("road_straight_EW"), cell("road_straight_EW"), cell("road_straight_EW"), cell("road_straight_EW"), cell("road_straight_EW")
                ),
                row(cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass")),
                row(cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass")),
                row(cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass")),
                row(cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass")),
                row(cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"), cell("grass"))
        );

        var grid = Grid(cells);

        var cars = ArrayList<Car>();
        for (i in 1..5) {
            cars.add(Car("red" + i, "red", Direction.E, Point(9, 4), Point(-1, -1)));
        }
        var sources = arrayOf(Source(Point(0, 4), cars));
        var level = Level(1, grid, sources, HashMap<Point, TrafficLight>());

        level.backup();
        return level;
    }
}
