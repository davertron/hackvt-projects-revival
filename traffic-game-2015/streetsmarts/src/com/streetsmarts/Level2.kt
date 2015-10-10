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
                row(rd_ew(), rd_ew(), rd_ew(), rd_ew(), eb_ne(), rd_ns(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), eb_se(), rd_ew(), eb_nw(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass())
        );

        var grid = Grid(cells);

        var cars = ArrayList<Car>();
        for (i in 1..5) {
            cars.add(Car("red" + i, "red", Direction.E, Point(9, 4), Point(-1, -1)));
        }
        var sources = arrayOf(Source(Point(0, 4), cars));
        var level = Level(2, grid, sources);
        return level;
    }
}