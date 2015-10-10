package com.streetsmarts

import java.util.*

class GameEngine {

    fun cell(s : String) : GridCell {
        return GridCell(s);
    }

    fun row(vararg vr : GridCell) : Array<GridCell> {
        val r = Array<GridCell>(vr.size(), {i -> vr.get(i)})
        return r;
    }

    fun grid(vararg vg : Array<GridCell>) : Array<Array<GridCell>> {
        val g = Array<Array<GridCell>>(vg.size(), {i -> vg.get(i)})
        return g;
    }

    @native
    fun getLevel(n : Int) : Level {
        var cells = grid(
                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass")),
                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass")),
                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass")),
                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass")),
                row(
                        cell("road_straight_EW"),cell("road_straight_EW"),cell("road_straight_EW"),cell("road_straight_EW"),cell("road_straight_EW"),
                        cell("road_straight_EW"),cell("road_straight_EW"),cell("road_straight_EW"),cell("road_straight_EW"),cell("road_straight_EW")
                ),
                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass")),
                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass")),
                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass")),
                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass")),
                row(cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"),cell("grass"))
        );

        var grid = Grid(cells);
        var sources = emptyArray<Source>();
        var level = Level(n, grid, sources);
        return level;
    }

    @native
    fun runGame(level : Level) : List<GameState> {
        var gameStates = ArrayList<GameState>();

        return gameStates;
    }

    fun initilize(level : Level) : Map<Car, List<Point>> {

        var graph = Graph(level.grid);


        var carToPath = HashMap<Car, List<Point>>()

        for( source in level.sources){

            var shortestpathAllNodes = graph.dijkstra(source.point)

            for(car in source.cars){

                var path = createCarRoute(source.point, car.destination, shortestpathAllNodes)
                carToPath[car] = path
            }
        }

        return carToPath
    }

    fun createCarRoute(source : Point, destination : Point, span : Map<Point, Point>) : List<Point> {

        var path = ArrayList<Point>()

        if(span.containsKey(destination)){
            var currentPoint = destination
            while(!currentPoint.equals(source)){
                var nextPoint = span[currentPoint] as Point
                path.add(nextPoint)
                currentPoint = nextPoint
            }
        }

        return path.reversed()
    }

}