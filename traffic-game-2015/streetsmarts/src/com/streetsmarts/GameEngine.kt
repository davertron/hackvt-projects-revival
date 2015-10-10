package com.streetsmarts

import java.util.*

class GameEngine {

    @native
    fun getLevel(n : Int) : Level {
        var cells = HashMap<Point, GridCell>();
        cells.put(Point(0, 0), GridCell("A"));
        cells.put(Point(0, 1), GridCell("B"));
        cells.put(Point(1, 0), GridCell("C"));
        cells.put(Point(1, 1), GridCell("D"));
        var grid = Grid(cells);
        var level = Level(n, grid);
        return level;
    }
}