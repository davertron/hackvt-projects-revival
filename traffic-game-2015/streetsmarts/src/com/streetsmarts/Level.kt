package com.streetsmarts

data class Level(n : Int, grid : Grid);

data class Point(x : Int, y : Int);

data class Grid(cells : Map<Point, GridCell>);

data class GridCell(type : String);