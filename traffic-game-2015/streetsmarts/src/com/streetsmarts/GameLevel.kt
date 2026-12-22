package com.streetsmarts

open class GameLevel(n : Int) {

    fun grass() : GridCell {
        return cell("grass");
    }

    fun r() : GridCell {
        return cell("river");
    }

    fun b() : GridCell {
        return cell("road_bridge");
    }

    fun rd_ns() : GridCell {
        return cell("road_straight_NS");
    }
    fun rd_ew() : GridCell {
        return cell("road_straight_EW");
    }
    fun eb_nw() : GridCell {
        return cell("road_elbow_NW");
    }
    fun eb_ne() : GridCell {
        return cell("road_elbow_NE");
    }
    fun eb_se() : GridCell {
        return cell("road_elbow_SE");
    }
    fun eb_sw() : GridCell {
        return cell("road_elbow_SW");
    }
    fun i_sew() : GridCell {
        return cell("road_intersection_SEW");
    }
    fun i_nsw() : GridCell {
        return cell("road_intersection_NSW");
    }
    fun i_new() : GridCell {
        return cell("road_intersection_NEW");
    }
    fun i_nse() : GridCell {
        return cell("road_intersection_NSE");
    }
    fun i_all() : GridCell {
        return cell("road_intersection_NSEW");
    }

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

    fun cars(vararg vc : Car) : Array<Car> {
        val c = Array<Car>(vc.size(), {i -> vc.get(i)})
        return c;
    }
}
