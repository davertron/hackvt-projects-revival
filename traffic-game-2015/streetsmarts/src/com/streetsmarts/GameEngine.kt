package com.streetsmarts

import java.util.*

class GameEngine {

    var carsOnGrid : HashMap<String, Car> = HashMap<String, Car>();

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

//    @native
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
            cars.add(Car("red" + i, "red", Direction.E, Point(9, 4), Point(-1, -1)));
        }
        var sources = arrayOf(Source(Point(0, 4), cars));
        var level = Level(n, grid, sources);
        return level;
    }

    fun carCount(level : Level) : Int {
        var count = carsOnGrid.size();
        for( source in level.sources){
            count += source.cars.size();
        }
        return count;
    }

//    @native
    fun runGame(level : Level) : List<GameState> {
        var gameStates = ArrayList<GameState>();

        var carToPath = initialize(level);
        while(carCount(level) > 0) {
            //println("before tick");
            gameStates.add(tick(level, carToPath));
            //println("after tick");
        }

        return gameStates;
    }

    fun initialize(level : Level) : Map<String, MutableList<Point>> {

        var graph = Graph(level.grid);


        var carToPath = HashMap<String, MutableList<Point>>()

        for( source in level.sources){

            var shortestpathAllNodes = graph.dijkstra(source.point)

            for(car in source.cars){

                var path = ArrayList<Point>(createCarRoute(source.point, car.destination, shortestpathAllNodes));
                //println("Assigning path of size " + path.size() + " to car " + car.type);
                carToPath[car.id] = path;
            }
        }

        return carToPath
    }


    fun pointBlocked(cars : List<Car>, pt : Point) : Boolean {
        for(car in cars) {
            if(pt.equals(car.point)) {
                //println("Point (" + pt.x + "," + pt.y + ") is blocked!");
                return true;
            }
        }
        //println("Point (" + pt.x + "," + pt.y + ") is clear!");
        return false;
    }

    fun getCarDirection(curDirection : Direction, prevPoint : Point, curPoint : Point, nextPoint : Point) : Direction {
        if(curPoint.x > prevPoint.x) {
            // heading EAST
            if(nextPoint.x > curPoint.x) {
                return Direction.E;
            }
            else if(nextPoint.y > curPoint.y) {
                return Direction.SE;
            }
            else if(nextPoint.y < curPoint.y) {
                return Direction.NE;
            }
            else {
                return curDirection;
            }
        }

        else if(curPoint.x < prevPoint.x) {
            // heading WEST
            if(nextPoint.x < curPoint.x) {
                return Direction.W;
            }
            else if(nextPoint.y > curPoint.y) {
                return Direction.SW;
            }
            else if(nextPoint.y < curPoint.y) {
                return Direction.NW;
            }
            else {
                return curDirection;
            }
        }

        else if(curPoint.y > prevPoint.y) {
            // heading SOUTH
            if(nextPoint.y > curPoint.y) {
                return Direction.S;
            }
            else if(nextPoint.x > curPoint.x) {
                return Direction.SE;
            }
            else if(nextPoint.x < curPoint.x) {
                return Direction.SW;
            }
            else {
                return curDirection;
            }
        }

        else if(curPoint.y < prevPoint.y) {
            // heading NORTH
            if(nextPoint.y < curPoint.y) {
                return Direction.N;
            }
            else if(nextPoint.x > curPoint.x) {
                return Direction.NE;
            }
            else if(nextPoint.x < curPoint.x) {
                return Direction.NW;
            }
            else {
                return curDirection;
            }
        }

        else {
            return curDirection;
        }
    }

    fun tick(level : Level, carToPath : Map<String, MutableList<Point>>) : GameState {

        // first move cras on grid
        var carsCopy = ArrayList<Car>(carsOnGrid.values());
        var moved = true;

        // loop through cars until all moved or none can move
        //println("Move");
        while(carsCopy.size() > 0 && moved) {
            moved = false;

            for(car in ArrayList<Car>(carsCopy)) {

                //println(carToPath.get(car.id));

                // try to move this car to its next point
                if((carToPath[car.id] as List<Point>).size() > 0) {
                    var pt = carToPath[car.id]?.get(0) as Point;

                    //println("Me again! I'm " + car.type + " at " + car.point + " and I'm trying to get to " + pt);
                    //println("My final destination is " + car.destination);

                    if (!pointBlocked(carsOnGrid.values().toArrayList(), pt)) {

                        var prevPt = car.point.copy();

                        //println("I'm in!");
                        car.point = pt.copy();
                        moved = true;
                        carsCopy.remove(car);
                        carToPath[car.id]?.remove(0);

                        var nextPt = car.point;
                        if((carToPath[car.id] as List<Point>).size() > 0) {
                            nextPt = carToPath[car.id]?.get(0) as Point;
                        }
                        car.direction = getCarDirection(car.direction,prevPt, car.point, nextPt);
                    }

                } else {
                    println("Uh oh.. am I lost?");
                }

                //println("Did I win? " + car.point);

                // check that you made it to your goal??
                if(car.destination.equals(car.point)) {
                    carsOnGrid.remove(car.id);
                }
            }
        }

        // now enter new cars from sources
        for(source in level.sources) {
            if(!pointBlocked(carsOnGrid.values().toArrayList(), source.point) && source.cars.size() > 0) {
                var car = source.cars.remove(0);

                //println("Hi! I'm " + car.type + " at (" + source.point.x + "," + source.point.y +
                //        ") and trying to get to (" + car.destination.x + "," + car.destination.y + ")");

                if(carToPath.containsKey(car.id)) {
                    //println("copy point");
                    car.point = source.point.copy();
                    //println("add car");
                    carsOnGrid.put(car.id, car);
                } else {
                    //println("No path!  Get out of here!");
                }
            }
        }

        //println("Return state");

        var gameStateCars = ArrayList<Car>();
        var gameStateLights = ArrayList<TrafficLight>();
        for(car in carsOnGrid.values()) {
            var copyCar = Car(car.id, car.type, car.direction, car.destination, Point(car.point.x, car.point.y));
            gameStateCars.add(copyCar);
        }

        var gameState = GameState(gameStateCars.toTypedArray(), gameStateLights.toTypedArray());

        //println("GameState is " + gameState);
        return gameState;
    }

    fun createCarRoute(source : Point, destination : Point, span : Map<Point, Point>) : List<Point> {

        var path = ArrayList<Point>()

        println("Look for path from " + source + " to " + destination);
        if(span.containsKey(destination)){
            path.add(destination);

            var currentPoint = destination
            while(!currentPoint.equals(source)){
                //println("Is " + currentPoint + " equal to " + source + "?");
                var nextPoint = span[currentPoint] as Point
                path.add(nextPoint)
                currentPoint = nextPoint
            }
        } else {
            println("No way to get from " + source + " to " + destination);
        }

        // remove the source point (that is where the car comes out)
        path.remove(path.size()-1);

        var reversePath = path.reversed();

        //println("Returning path of size " + reversePath.size());
        return reversePath;
    }

}