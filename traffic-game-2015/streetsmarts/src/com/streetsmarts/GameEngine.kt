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

    fun carCount(level : Level) : Int {
        var count = 0;
        for( source in level.sources){
            count += source.cars.size();
        }
        return count;
    }

    @native
    fun runGame(level : Level) : List<GameState> {
        var gameStates = ArrayList<GameState>();

        var carToPath = initialize(level);
        while(carCount(level) > 0) {
            gameStates.add(tick(level, carToPath));
        }

        return gameStates;
    }

    fun initialize(level : Level) : Map<Car, MutableList<Point>> {

        var graph = Graph(level.grid);


        var carToPath = HashMap<Car, MutableList<Point>>()

        for( source in level.sources){

            var shortestpathAllNodes = graph.dijkstra(source.point)

            for(car in source.cars){

                var path = createCarRoute(source.point, car.destination, shortestpathAllNodes)
                carToPath[car] = ArrayList<Point>(path)
            }
        }

        return carToPath
    }

    fun tick(level : Level, carToPath : Map<Car, MutableList<Point>>) : GameState {
        throw NotImplementedError();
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