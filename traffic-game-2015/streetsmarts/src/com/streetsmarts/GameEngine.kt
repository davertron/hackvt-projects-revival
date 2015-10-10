package com.streetsmarts

import java.util.*

class GameEngine {

    @native
    fun getLevel(n : Int) : Level {
        var cells = HashMap<Point, GridCell>();

        // create a 10x10 grid
        for (x in 0..9) {
            for (y in 0..9) {
                if(x == 4) {
                    cells.put(Point(x, y), GridCell("road_straight_ew"));
                } else {
                    cells.put(Point(x, y), GridCell("grass"));
                }
            }
        }

        var grid = Grid(cells);
        var level = Level(n, grid);
        return level;
    }

    @native
    fun runGame(level : Level) : List<GameState> {
        return ArrayList<GameState>();
    }
}