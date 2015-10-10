package com.streetsmarts

import java.util.*

class GameEngine {

    var carsOnGrid : HashMap<String, Car> = HashMap<String, Car>();
    var lightsOnGrid : ArrayList<TrafficLight> = ArrayList();

    var score : Score = Score(0, 0, 0);;

    @native
    fun getLevel(n : Int) : Level {
        var level : Level;
        if(n == 1) {
            level = Level1().get();
        } else if(n == 2) {
            level = Level2().get();
        } else {
            level = Level3().get();
        }
        level.backup();
        return level;
    }

    fun carCount(level : Level) : Int {
        var count = carsOnGrid.size();
        for( source in level.sources){
            count += source.cars.size();
        }
        return count;
    }

    @native
    fun runGame(level : Level) : List<GameState> {
        level.reset();

        carsOnGrid.clear();
        score.emissions = 0;
        score.totalCars = carCount(level);
        score.successCars = 0;

        var gameStates = ArrayList<GameState>();

        var carToPath = initialize(level);

        lightsOnGrid = initializeLights(level);

        while(carCount(level) > 0) {
            //println("before tick");
            gameStates.add(tick(level, carToPath));
            //println("after tick");
        }

        gameStates.add(GameState(score, ArrayList<Car>().toTypedArray(), copyLights(lightsOnGrid)));

        return gameStates;
    }

    private fun copyLights(lightsOnGrid: ArrayList<TrafficLight>): Array<TrafficLight> {

        var copy = ArrayList<TrafficLight>();
        for(light in lightsOnGrid){
            copy.add(light.copy())
        }
        return copy.toTypedArray();
    }


    private fun initializeLights(level: Level): ArrayList<TrafficLight> {

        var lights = ArrayList<TrafficLight>(level.lights.asList());

        return lights;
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


    fun pointBlocked(car : Car?, cars : List<Car>, pt : Point) : Boolean {

        var resolver = MoveResolver()

        return resolver.pointBlocked(cars, pt) ||
        resolver.pointBlockedByTrafficlight(car, lightsOnGrid, pt) ||
        resolver.pointBlockByStopSign(cars, pt)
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
        for(source in level.sources) {
            for(car in source.cars) {
                car.tick();
            }
        }
        for(car in carsOnGrid.keySet()){
            score.emissions += 5;
        }

        //update traffic lights
        for(light in lightsOnGrid){
            light.tick()
        }

        // first move cras on grid
        var carsCopy = ArrayList<Car>(carsOnGrid.values());
        var goalCars = ArrayList<Car>();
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

                    if (!pointBlocked(car, carsOnGrid.values().toArrayList(), pt)) {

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
                    throw RuntimeException("bad state");
                }

                //println("Did I win? " + car.point);

                // check that you made it to your goal??
                if(car.destination.equals(car.point)) {
                    carsOnGrid.remove(car.id);
                    goalCars.add(car);
                    score.successCars++;
                }
            }
        }

        // now enter new cars from sources
        for(source in level.sources) {
            if(!pointBlocked(null, carsOnGrid.values().toArrayList(), source.point) && source.cars.size() > 0
                && (source.cars.get(0) as Car).delay <= 0) {
                var car = source.cars.remove(0);

                //println("Hi! I'm " + car.type + " at (" + source.point.x + "," + source.point.y +
                //        ") and trying to get to (" + car.destination.x + "," + car.destination.y + ")");

                if(carToPath.containsKey(car.id) && (carToPath.get(car.id) as List<Point>).size() > 0) {
                    //println("copy point");
                    car.point = source.point.copy();
                    //println("add car");
                    carsOnGrid.put(car.id, car);
                } else {
                    println("No path!  Get out of here!");
                }
            }
        }

        //println("Return state");

        var gameStateCars = ArrayList<Car>();
        var gameStateLights = ArrayList<TrafficLight>();

        for(car in goalCars) {
            var copyCar = Car(car.id, car.type, car.direction, car.destination, Point(car.point.x, car.point.y), car.delay);
            gameStateCars.add(copyCar);
        }
        for(car in carsOnGrid.values()) {
            var copyCar = Car(car.id, car.type, car.direction, car.destination, Point(car.point.x, car.point.y), car.delay);
            gameStateCars.add(copyCar);
        }

        var gameState = GameState(score.copy(), gameStateCars.toTypedArray(), copyLights(lightsOnGrid));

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

            // remove the source point (that is where the car comes out)
            path.remove(path.size()-1);
        } else {
            println("No way to get from " + source + " to " + destination);
        }

        var reversePath = path.reversed();

        //println("Returning path of size " + reversePath.size());
        return reversePath;
    }

}
