package com.streetsmarts

import java.util.*

class Graph {
    var graph : HashMap<Point, HashSet<Point>> = HashMap();

    constructor(grid : Grid) {
        for(y in 0..grid.cells.size()-1) {
            for(x in 0..grid.cells.get(y).size()-1) {
                var c = grid.cells[x][y];
                var pt = Point(x, y);
                if(!graph.containsKey(pt)) {
                    graph.put(pt, HashSet<Point>());
                }

                // this assumes 2 way roads only
                if(c.type.contains("N") && y > 0 && grid.cells[x][y-1].type.contains("S")) {
                    addConnection(pt, Point(x, y-1));
                }
                if(c.type.contains("E") && x < grid.cells.get(y).size()-1 && grid.cells[x+1][y].type.contains("W")) {
                    addConnection(pt, Point(x+1, y));
                }
                if(c.type.contains("S") && y < grid.cells.size()-1 && grid.cells[x][y+1].type.contains("N")) {
                    addConnection(pt, Point(x, y+1));
                }
                if(c.type.contains("W") && x > 0 && grid.cells[x-1][y].type.contains("E")) {
                    addConnection(pt, Point(x-1, y));
                }
            }
        }
    }

    fun addConnection(pt1 : Point, pt2 : Point) {
        graph.get(pt1)?.add(pt2);
        graph.get(pt2)?.add(pt1);
    }
}
