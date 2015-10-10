(function (Kotlin) {
  'use strict';
  var _ = Kotlin.defineRootPackage(null, /** @lends _ */ {
    com: Kotlin.definePackage(null, /** @lends _.com */ {
      streetsmarts: Kotlin.definePackage(null, /** @lends _.com.streetsmarts */ {
        GameEngine: Kotlin.createClass(null, null, /** @lends _.com.streetsmarts.GameEngine.prototype */ {
          getLevel: function (n) {
            var tmp$0, tmp$1;
            var cells = new Kotlin.ComplexHashMap();
            tmp$0 = 9;
            for (var x = 0; x <= tmp$0; x++) {
              tmp$1 = 9;
              for (var y = 0; y <= tmp$1; y++) {
                if (x === 4) {
                  cells.put_wn2jw4$(new _.com.streetsmarts.Point(x, y), new _.com.streetsmarts.GridCell('road_straight_ew'));
                }
                 else {
                  cells.put_wn2jw4$(new _.com.streetsmarts.Point(x, y), new _.com.streetsmarts.GridCell('grass'));
                }
              }
            }
            var grid = new _.com.streetsmarts.Grid(cells);
            var level = new _.com.streetsmarts.Level(n, grid);
            return level;
          },
          runGame: function (level) {
            return new Kotlin.ArrayList();
          }
        }),
        GameState: Kotlin.createClass(null, null),
        Level: Kotlin.createClass(null, function (n, grid) {
          this.n = n;
          this.grid = grid;
        }, /** @lends _.com.streetsmarts.Level.prototype */ {
          component1: function () {
            return this.n;
          },
          component2: function () {
            return this.grid;
          },
          copy_ri00k0$: function (n, grid) {
            return new _.com.streetsmarts.Level(n === void 0 ? this.n : n, grid === void 0 ? this.grid : grid);
          },
          toString: function () {
            return 'Level(n=' + Kotlin.toString(this.n) + (', grid=' + Kotlin.toString(this.grid)) + ')';
          },
          hashCode: function () {
            var result = 0;
            result = result * 31 + Kotlin.hashCode(this.n) | 0;
            result = result * 31 + Kotlin.hashCode(this.grid) | 0;
            return result;
          },
          equals_za3rmp$: function (other) {
            return this === other || (other !== null && (typeof other === 'object' && (Object.getPrototypeOf(this) === Object.getPrototypeOf(other) && (Kotlin.equals(this.n, other.n) && Kotlin.equals(this.grid, other.grid)))));
          }
        }),
        Point: Kotlin.createClass(null, function (x, y) {
          this.x = x;
          this.y = y;
        }, /** @lends _.com.streetsmarts.Point.prototype */ {
          component1: function () {
            return this.x;
          },
          component2: function () {
            return this.y;
          },
          copy_vux9f0$: function (x, y) {
            return new _.com.streetsmarts.Point(x === void 0 ? this.x : x, y === void 0 ? this.y : y);
          },
          toString: function () {
            return 'Point(x=' + Kotlin.toString(this.x) + (', y=' + Kotlin.toString(this.y)) + ')';
          },
          hashCode: function () {
            var result = 0;
            result = result * 31 + Kotlin.hashCode(this.x) | 0;
            result = result * 31 + Kotlin.hashCode(this.y) | 0;
            return result;
          },
          equals_za3rmp$: function (other) {
            return this === other || (other !== null && (typeof other === 'object' && (Object.getPrototypeOf(this) === Object.getPrototypeOf(other) && (Kotlin.equals(this.x, other.x) && Kotlin.equals(this.y, other.y)))));
          }
        }),
        Grid: Kotlin.createClass(null, function (cells) {
          this.cells = cells;
        }, /** @lends _.com.streetsmarts.Grid.prototype */ {
          component1: function () {
            return this.cells;
          },
          copy_hvop9d$: function (cells) {
            return new _.com.streetsmarts.Grid(cells === void 0 ? this.cells : cells);
          },
          toString: function () {
            return 'Grid(cells=' + Kotlin.toString(this.cells) + ')';
          },
          hashCode: function () {
            var result = 0;
            result = result * 31 + Kotlin.hashCode(this.cells) | 0;
            return result;
          },
          equals_za3rmp$: function (other) {
            return this === other || (other !== null && (typeof other === 'object' && (Object.getPrototypeOf(this) === Object.getPrototypeOf(other) && Kotlin.equals(this.cells, other.cells))));
          }
        }),
        GridCell: Kotlin.createClass(null, function (type) {
          this.type = type;
        }, /** @lends _.com.streetsmarts.GridCell.prototype */ {
          component1: function () {
            return this.type;
          },
          copy_61zpoe$: function (type) {
            return new _.com.streetsmarts.GridCell(type === void 0 ? this.type : type);
          },
          toString: function () {
            return 'GridCell(type=' + Kotlin.toString(this.type) + ')';
          },
          hashCode: function () {
            var result = 0;
            result = result * 31 + Kotlin.hashCode(this.type) | 0;
            return result;
          },
          equals_za3rmp$: function (other) {
            return this === other || (other !== null && (typeof other === 'object' && (Object.getPrototypeOf(this) === Object.getPrototypeOf(other) && Kotlin.equals(this.type, other.type))));
          }
        }),
        TrafficLight: Kotlin.createClass(null, null),
        Vehicle: Kotlin.createClass(null, null)
      })
    })
  });
  Kotlin.defineModule('streetsmarts', _);
}(Kotlin));
