package com.streetsmarts

import java.util.*

class GameEngine {

//    fun cell(s : String) : GridCell {
//        return GridCell(s);
//    }
//
//    fun row(vararg vr : GridCell) : Array<GridCell> {
//        val r = Array<GridCell>(vr.size(), {i -> vr.get(i)})
//        return r;
//    }
//
//    fun grid(vararg vg : Array<GridCell>) : Array<Array<GridCell>> {
//        val g = Array<Array<GridCell>>(vg.size(), {i -> vg.get(i)})
//        return g;
//    }

    @native
    fun getLevel(n : Int) : Level {
        var cells = null;
//        grid(
//                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass")),
//                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass")),
//                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass")),
//                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass")),
//                row(
//                        cell("road_straight_ew"),cell("road_straight_ew"),cell("road_straight_ew"),cell("road_straight_ew"),cell("road_straight_ew"),
//                        cell("road_straight_ew"),cell("road_straight_ew"),cell("road_straight_ew"),cell("road_straight_ew"),cell("road_straight_ew")
//                ),
//                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass")),
//                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass")),
//                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass")),
//                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass")),
//                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"))
//        );

        var grid = Grid(cells);
        var level = Level(n, grid);
        return level;
    }

    @native
    fun runGame(level : Level) : List<GameState> {
        return ArrayList<GameState>();
    }
}