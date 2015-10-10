package com.streetsmarts

import java.util.*

class Level2 : GameLevel(2) {

    fun get() : Level {
        var cells = grid(
                row(grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), rd_ns(), grass(), grass()),
                row(grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), rd_ns(), grass(), grass()),
                row(grass(), grass(), grass(), grass(), rd_ns(), eb_se(), rd_ew(), eb_nw(), grass(), grass()),
                row(grass(), grass(), grass(), grass(), eb_ne(), i_nsw(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), eb_se(), rd_ew()),
                row(grass(), grass(), grass(), grass(), eb_se(), i_all(), rd_ew(), rd_ew(), eb_nw(), grass()),
                row(rd_ew(), rd_ew(), rd_ew(), rd_ew(), eb_nw(), rd_ns(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), eb_se(), rd_ew(), eb_nw(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass())
        );

        var grid = Grid(cells);

        var cars = ArrayList<Car>();

        // 8 cars
        var carA1 = Car("carA1", "red", Direction.E, Point(7, 0), Point(-1, -1), 1);
        var carA2 = Car("carA2", "red", Direction.E, Point(4, 0), Point(-1, -1), 4);
        var carA3 = Car("carA3", "red", Direction.E, Point(7, 0), Point(-1, -1), 7);

        var carB1 = Car("carB1", "red", Direction.N, Point(7, 0), Point(-1, -1), 2);
        var carB2 = Car("carB2", "red", Direction.N, Point(9, 4), Point(-1, -1), 4);
        var carB3 = Car("carB3", "red", Direction.N, Point(7, 0), Point(-1, -1), 6);
        var carB4 = Car("carB4", "red", Direction.N, Point(4, 0), Point(-1, -1), 9);
        var carB5 = Car("carB5", "red", Direction.N, Point(4, 0), Point(-1, -1), 10);

        var sourceA = Source(Point(0,6), arrayOf(carA1, carA2, carA3).toArrayList());
        var sourceB = Source(Point(3,9), arrayOf(carB1, carB2, carB3, carB4, carB5).toArrayList());

        var sources = arrayOf(sourceA, sourceB);

        var light1 = TrafficLight("", LightRightOfWay.EW, 10, 10)
        var lights =  HashMap<Point, TrafficLight>()
        lights[Point(5,5)] = light1;
        var level = Level(2, grid, sources, lights);
        return level;
    }
}