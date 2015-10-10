package com.streetsmarts

import java.util.*

class Graph {
    var graph : HashMap<Point, HashSet<Point>> = HashMap();

    constructor(grid : Grid) {
        for(y in 0..grid.cells.size()-1) {
            for(x in 0..grid.cells.get(y).size()-1) {
                println("" + x + "," + y);
                var row = y;
                var col = x;

                var c = grid.cells[row][col];
                var pt = Point(x, y);
                if(!graph.containsKey(pt)) {
                    graph.put(pt, HashSet<Point>());
                }

                // this assumes 2 way roads only
                println(c.type);
                if(c.type.contains("N") && y > 0 && grid.cells[row-1][col].type.contains("S")) {
                    println("has S");
                    addConnection(pt, Point(x, y-1));
                }
                if(c.type.contains("E") && x < grid.cells.get(y).size()-1 && grid.cells[row][col+1].type.contains("W")) {
                    println("has E");
                    addConnection(pt, Point(x+1, y));
                }
                if(c.type.contains("S") && y < grid.cells.size()-1 && grid.cells[row+1][col].type.contains("N")) {
                    println("has S");
                    addConnection(pt, Point(x, y+1));
                }
                if(c.type.contains("W") && x > 0 && grid.cells[row][col-1].type.contains("E")) {
                    println("has W");
                    addConnection(pt, Point(x-1, y));
                }
            }
        }
    }

    fun addConnection(pt1 : Point, pt2 : Point) {
        graph.get(pt1)?.add(pt2);
        graph.get(pt2)?.add(pt1);
    }

    fun minVertex (dist : Map<Point, Int>, v : Map<Point, Boolean>) : Point {
        var x = Int.MAX_VALUE;
        var y = Point(-1, -1); // graph not connected, or no unvisited vertices
        for(pt in dist.keySet()) {
            var value = dist.getOrElse(pt, {Int.MAX_VALUE});
            if(!v.getOrElse(pt, {false}) && value < x) {
                y = pt;
                x = value;
            }
        }
        return y;
    }

    // Dijkstra's algorithm to find shortest path from s to all other nodes
//    @native
    fun route (x1 : Int, y1 : Int, x2 : Int, y2 : Int) {
        var path = dijkstra(Point(x1, y1));
        var dest = Point(x2, y2);
        println("" + dest.x + "," + dest.y);
        while(path.containsKey(dest)) {
            dest = path.getOrElse(dest, {Point(-1,-1)});
            println("" + dest.x + "," + dest.y);
        }
    }
    fun dijkstra (s : Point) : Map<Point, Point> {
        var dist = HashMap<Point, Int>();  // shortest known distance from "s"
        var pred = HashMap<Point, Point>(); // preceeding node in path
        var visited = HashMap<Point, Boolean>(); // all false initially

        for(pt in graph.keySet()) {
            dist.put(pt, Int.MAX_VALUE);
        }
        dist.put(s, 0);

        for(i in 0..dist.size()-1) {
            var next = minVertex(dist, visited);
            visited.put(next, true);

            // The shortest path to next is dist[next] and via pred[next].
            if(graph.containsKey(next)) {
                var n = graph.get(next);
                for (v in n) {
                    var d = dist.getOrElse(next, { Int.MAX_VALUE }) + 1; // weight is always 1
                    if (dist.getOrElse(v, { Int.MAX_VALUE }) > d) {
                        dist.put(v, d);
                        pred.put(v, next);
                    }
                }
            }
        }
        return pred;  // (ignore pred[s]==0!)
    }
}
