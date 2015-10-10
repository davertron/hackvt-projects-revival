package com.streetsmarts

data class Level(var n : Int, var grid : Grid);

data class Point(var x : Int, var y : Int) {
    override fun equals(other: Any?): Boolean {
        return other is Point && (other as Point).x == x && (other as Point).y == y;
    }
}

data class Grid(var cells : Array<Array<GridCell>>);

data class GridCell(var type : String);