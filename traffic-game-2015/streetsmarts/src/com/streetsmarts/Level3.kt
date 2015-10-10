package com.streetsmarts

import java.util.*

class Level3 : GameLevel(3) {

    fun get() : Level {
        var cells = grid(
                row(grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), rd_ns(), grass(), grass(), grass(), rd_ns(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), rd_ns(), grass(), grass(), grass(), rd_ns(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), grass(), rd_ns(), eb_se(), rd_ew(), eb_nw(), grass(), grass(), grass(), rd_ns(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), grass(), eb_ne(), i_nsw(), grass(), grass(), grass(), grass(), grass(), eb_ne(), eb_sw(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), eb_se(), rd_ew(), rd_ew(), i_sew(), i_new(), i_all(), rd_ew(), rd_ew(), rd_ew(), rd_ew(), rd_ew(), rd_ew()),
                row(grass(), grass(), grass(), grass(), eb_se(), i_all(), rd_ew(), rd_ew(), eb_nw(), grass(), grass(), rd_ns(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass()),
                row(rd_ew(), rd_ew(), rd_ew(), rd_ew(), eb_nw(), rd_ns(), grass(), grass(), grass(), grass(), grass(), rd_ns(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), eb_ne(), rd_ew(), i_nsw(), grass(), grass(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), eb_se(), rd_ew(), eb_nw(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), eb_se(), rd_ew(), rd_ew(), rd_ew(), rd_ew(), i_all(), rd_ew(), rd_ew(), rd_ew(), rd_ew(), rd_ew(), rd_ew()),
                row(grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), i_nse(), rd_ew(), rd_ew(), rd_ew(), rd_ew(), eb_nw(), grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass()),
                row(grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), grass(), rd_ns(), grass(), grass(), grass(), grass(), grass(), grass())
        );

        var grid = Grid(cells);

        var cars = ArrayList<Car>();

        var dest1 = Point(7, 0);
        var dest2 = Point(4, 0);
        var dest3 = Point(11, 0);
        var dest4 = Point(13, 0);
        var dest5 = Point(19, 4);
        var dest6 = Point(19, 10);

        var carA1 = Car("carA1", "red", Direction.E, dest2.copy(), Point(-1, -1), 1);
        var carA2 = Car("carA2", "red", Direction.E, dest4.copy(), Point(-1, -1), 4);
        var carA3 = Car("carA3", "red", Direction.E, dest1.copy(), Point(-1, -1), 7);
        var carA4 = Car("carA4", "red", Direction.E, dest1.copy(), Point(-1, -1), 10);
        var carA5 = Car("carA5", "red", Direction.E, dest2.copy(), Point(-1, -1), 13);
        var carA6 = Car("carA6", "red", Direction.E, dest5.copy(), Point(-1, -1), 17);

        var carB1 = Car("carB1", "red", Direction.N, dest5.copy(), Point(-1, -1), 2);
        var carB2 = Car("carB2", "red", Direction.N, dest1.copy(), Point(-1, -1), 4);
        var carB3 = Car("carB3", "red", Direction.N, dest2.copy(), Point(-1, -1), 6);
        var carB4 = Car("carB4", "red", Direction.N, dest6.copy(), Point(-1, -1), 9);
        var carB5 = Car("carB5", "red", Direction.N, dest4.copy(), Point(-1, -1), 12);
        var carB6 = Car("carB6", "red", Direction.N, dest5.copy(), Point(-1, -1), 16);
        var carB7 = Car("carB7", "red", Direction.N, dest4.copy(), Point(-1, -1), 20);
        var carB8 = Car("carB8", "red", Direction.N, dest3.copy(), Point(-1, -1), 21);
        var carB9 = Car("carB9", "red", Direction.N, dest6.copy(), Point(-1, -1), 25);

        var carC1 = Car("carC1", "red", Direction.N, dest1.copy(), Point(-1, -1), 10);
        var carC2 = Car("carC2", "red", Direction.N, dest1.copy(), Point(-1, -1), 15);
        var carC3 = Car("carC3", "red", Direction.N, dest1.copy(), Point(-1, -1), 17);
        var carC4 = Car("carC4", "red", Direction.N, dest1.copy(), Point(-1, -1), 23);

        var sourceA = Source(Point(0,6), arrayOf(carA1, carA2, carA3, carA4, carA5, carA6).toArrayList());
        var sourceB = Source(Point(3,19), arrayOf(carB1, carB2, carB3, carB4, carB5, carB6, carB7, carB8, carB9).toArrayList());
        //var sourceC = Source(Point(13,19), arrayOf(carC1, carC2, carC3, carC4).toArrayList());

        var sources = arrayOf(sourceA, sourceB);

        var light1 = TrafficLight("", LightRightOfWay.EW,Point(5,5), 10, 10)
        var light2 = TrafficLight("", LightRightOfWay.EW,Point(13,10), 10, 10)
        var light3 = TrafficLight("", LightRightOfWay.EW,Point(13,4), 10, 10)
        var light4 = TrafficLight("", LightRightOfWay.NS,Point(3,12), 10, 10)
        var lights = arrayOf(light1, light2, light3, light4);

        var level = Level(2, grid, sources, lights);
        return level;
    }
}