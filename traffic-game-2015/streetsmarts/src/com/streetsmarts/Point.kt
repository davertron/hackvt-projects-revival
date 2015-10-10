package com.streetsmarts

data class Point(var x : Int, var y : Int) {
    override fun equals(other: Any?): Boolean {
        if(other is Point) {
            var otherPoint = other;
            return otherPoint.x == this.x && otherPoint.y == this.y;
        } else {
            return false;
        }
    }
}
