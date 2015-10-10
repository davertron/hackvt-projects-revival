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

        var cars = ArrayList<Car>();
        for(i in 1..5) {
            cars.add(Car("red", Direction.E, Point(9, 4), Point(-1, -1)));
        }
        var sources = arrayOf(Source(Point(0, 4), cars));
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



    var carsOnGrid : ArrayList<Car> = ArrayList<Car>();

    fun pointBlocked(cars : List<Car>, pt : Point) : Boolean {
        for(car in cars) {
            if(pt.equals(car.point)) {
                return true;
            }
        }
        return false;
    }

    fun tick(level : Level, carToPath : Map<Car, MutableList<Point>>) : GameState {

        // first move cras on grid
        var carsCopy = ArrayList<Car>(carsOnGrid);
        var moved = true;

        // loop through cars until all moved or none can move
        while(carsCopy.size() > 0 && moved) {
            moved = false;

            for(car in ArrayList<Car>(carsCopy)) {
                // try to move this car to its next point
                var pt = carToPath[car]?.get(0);
                if(!pointBlocked(carsOnGrid, pt as Point)) {
                    car.point = pt;
                    moved = true;
                    carsCopy.remove(car);
                }

                // check that you made it to your goal??
                if(car.destination.equals(pt)) {
                    carsOnGrid.remove(car);
                }
            }
        }

        // now enter new cars from sources
        for(source in level.sources) {
            if(!pointBlocked(carsOnGrid, source.point) && source.cars.size() > 0) {
                var car = source.cars.remove(0);
                if(carToPath.containsKey(car.destination)) {
                    car.point = source.point;
                    carsOnGrid.add(car);
                }
            }
        }


        var gameStateCars = ArrayList<Car>();
        var gameStateLights = ArrayList<TrafficLight>();
        for(car in carsOnGrid) {
            var copyCar = Car(car.type, car.direction, car.destination, Point(car.point.x, car.point.y));
            gameStateCars.add(copyCar);
        }

        var gameState = GameState(gameStateCars.toTypedArray(), gameStateLights.toTypedArray());
        return gameState;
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