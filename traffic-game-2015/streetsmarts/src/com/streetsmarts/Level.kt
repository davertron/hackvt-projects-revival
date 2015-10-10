package com.streetsmarts

data class Level(var n : Int, var grid : Grid);

data class Point(var x : Int, var y : Int);

data class Grid(var cells : Map<Point, GridCell>);

data class GridCell(var type : String);