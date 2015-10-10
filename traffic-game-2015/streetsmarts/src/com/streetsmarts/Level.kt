package com.streetsmarts

import java.util.*

data class Level(var n : Int, var grid : Grid, var sources : Array<Source>, var lights : Map<Point, TrafficLight>);

data class Grid(var cells : Array<Array<GridCell>>);

data class GridCell(var type : String);

data class Source(var point : Point, var cars : ArrayList<Car>);