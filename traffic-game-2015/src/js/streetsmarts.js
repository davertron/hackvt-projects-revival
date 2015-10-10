(function (Kotlin) {
  'use strict';
  var _ = Kotlin.defineRootPackage(null, /** @lends _ */ {
    com: Kotlin.definePackage(null, /** @lends _.com */ {
      streetsmarts: Kotlin.definePackage(null, /** @lends _.com.streetsmarts */ {
        GameEngine: Kotlin.createClass(null, function () {
          this.carsOnGrid = new Kotlin.DefaultPrimitiveHashMap();
          this.lightsOnGrid = new Kotlin.ArrayList();
          this.score = new _.com.streetsmarts.Score(0, 0, 0);
        }, /** @lends _.com.streetsmarts.GameEngine.prototype */ {
          getLevel: function (n) {
            var level;
            if (n === 1) {
              level = (new _.com.streetsmarts.Level1()).get();
            }
             else if (n === 2) {
              level = (new _.com.streetsmarts.Level2()).get();
            }
             else {
              level = (new _.com.streetsmarts.Level3()).get();
            }
            level.backup();
            return level;
          },
          carCount_s88cs0$: function (level) {
            var tmp$0, tmp$1, tmp$2;
            var count = this.carsOnGrid.size();
            tmp$0 = level.sources, tmp$1 = tmp$0.length;
            for (var tmp$2 = 0; tmp$2 !== tmp$1; ++tmp$2) {
              var source = tmp$0[tmp$2];
              count += source.cars.size();
            }
            return count;
          },
          runGame: function (level) {
            level.reset();
            this.carsOnGrid.clear();
            this.score.emissions = 0;
            this.score.totalCars = this.carCount_s88cs0$(level);
            this.score.successCars = 0;
            var gameStates = new Kotlin.ArrayList();
            var carToPath = this.initialize_s88cs0$(level);
            this.lightsOnGrid = this.initializeLights(level);
            while (this.carCount_s88cs0$(level) > 0) {
              gameStates.add_za3rmp$(this.tick_conqti$(level, carToPath));
            }
            gameStates.add_za3rmp$(new _.com.streetsmarts.GameState(this.score, Kotlin.copyToArray(new Kotlin.ArrayList()), this.copyLights(this.lightsOnGrid)));
            return gameStates;
          },
          copyLights: function (lightsOnGrid) {
            var tmp$0;
            var copy = new Kotlin.ArrayList();
            tmp$0 = lightsOnGrid.iterator();
            while (tmp$0.hasNext()) {
              var light = tmp$0.next();
              copy.add_za3rmp$(light.copy());
            }
            return Kotlin.copyToArray(copy);
          },
          initializeLights: function (level) {
            var lights = Kotlin.modules['stdlib'].java.util.ArrayList_4fm7v2$(Kotlin.modules['stdlib'].kotlin.asList_eg9ybj$(level.lights));
            return lights;
          },
          initialize_s88cs0$: function (level) {
            var tmp$0, tmp$1, tmp$2, tmp$3;
            var graph = _.com.streetsmarts.Graph_v5ymm2$(level.grid);
            var carToPath = new Kotlin.DefaultPrimitiveHashMap();
            tmp$0 = level.sources, tmp$1 = tmp$0.length;
            for (var tmp$2 = 0; tmp$2 !== tmp$1; ++tmp$2) {
              var source = tmp$0[tmp$2];
              var shortestpathAllNodes = graph.dijkstra_s5v1yc$(source.point);
              tmp$3 = source.cars.iterator();
              while (tmp$3.hasNext()) {
                var car = tmp$3.next();
                var path = Kotlin.modules['stdlib'].java.util.ArrayList_4fm7v2$(this.createCarRoute_91swgr$(source.point, car.destination, shortestpathAllNodes));
                carToPath.put_wn2jw4$(car.id, path);
              }
            }
            return carToPath;
          },
          pointBlocked_avjge1$: function (car, cars, pt) {
            var resolver = new _.com.streetsmarts.MoveResolver();
            return resolver.pointBlocked_jczvwl$(cars, pt) || resolver.pointBlockedByTrafficlight_i0jhnq$(car, this.lightsOnGrid, pt) || resolver.pointBlockByStopSign_jczvwl$(cars, pt);
          },
          getCarDirection_ayrkyr$: function (curDirection, prevPoint, curPoint, nextPoint) {
            if (curPoint.x > prevPoint.x) {
              if (nextPoint.x > curPoint.x) {
                return _.com.streetsmarts.Direction.object.E;
              }
               else if (nextPoint.y > curPoint.y) {
                return _.com.streetsmarts.Direction.object.SE;
              }
               else if (nextPoint.y < curPoint.y) {
                return _.com.streetsmarts.Direction.object.NE;
              }
               else {
                return curDirection;
              }
            }
             else if (curPoint.x < prevPoint.x) {
              if (nextPoint.x < curPoint.x) {
                return _.com.streetsmarts.Direction.object.W;
              }
               else if (nextPoint.y > curPoint.y) {
                return _.com.streetsmarts.Direction.object.SW;
              }
               else if (nextPoint.y < curPoint.y) {
                return _.com.streetsmarts.Direction.object.NW;
              }
               else {
                return curDirection;
              }
            }
             else if (curPoint.y > prevPoint.y) {
              if (nextPoint.y > curPoint.y) {
                return _.com.streetsmarts.Direction.object.S;
              }
               else if (nextPoint.x > curPoint.x) {
                return _.com.streetsmarts.Direction.object.SE;
              }
               else if (nextPoint.x < curPoint.x) {
                return _.com.streetsmarts.Direction.object.SW;
              }
               else {
                return curDirection;
              }
            }
             else if (curPoint.y < prevPoint.y) {
              if (nextPoint.y < curPoint.y) {
                return _.com.streetsmarts.Direction.object.N;
              }
               else if (nextPoint.x > curPoint.x) {
                return _.com.streetsmarts.Direction.object.NE;
              }
               else if (nextPoint.x < curPoint.x) {
                return _.com.streetsmarts.Direction.object.NW;
              }
               else {
                return curDirection;
              }
            }
             else {
              return curDirection;
            }
          },
          tick_conqti$: function (level, carToPath) {
            var tmp$0, tmp$1, tmp$2, tmp$3, tmp$4, tmp$5, tmp$6, tmp$7, tmp$8, tmp$9, tmp$10, tmp$11, tmp$12, tmp$13, tmp$14, tmp$15, tmp$16, tmp$17, tmp$18, tmp$19, tmp$20, tmp$21, tmp$22;
            tmp$0 = level.sources, tmp$1 = tmp$0.length;
            for (var tmp$2 = 0; tmp$2 !== tmp$1; ++tmp$2) {
              var source = tmp$0[tmp$2];
              tmp$3 = source.cars.iterator();
              while (tmp$3.hasNext()) {
                var car = tmp$3.next();
                car.tick();
              }
            }
            tmp$4 = this.carsOnGrid.keySet().iterator();
            while (tmp$4.hasNext()) {
              var car_0 = tmp$4.next();
              this.score.emissions = this.score.emissions + 5;
            }
            tmp$5 = this.lightsOnGrid.iterator();
            while (tmp$5.hasNext()) {
              var light = tmp$5.next();
              light.tick();
            }
            var carsCopy = Kotlin.modules['stdlib'].java.util.ArrayList_4fm7v2$(this.carsOnGrid.values());
            var goalCars = new Kotlin.ArrayList();
            var moved = true;
            while (carsCopy.size() > 0 && moved) {
              moved = false;
              tmp$6 = Kotlin.modules['stdlib'].java.util.ArrayList_4fm7v2$(carsCopy).iterator();
              while (tmp$6.hasNext()) {
                var car_1 = tmp$6.next();
                if (((tmp$7 = carToPath.get_za3rmp$(car_1.id)) != null ? tmp$7 : Kotlin.throwNPE()).size() > 0) {
                  var pt = (tmp$9 = (tmp$8 = carToPath.get_za3rmp$(car_1.id)) != null ? tmp$8.get_za3lpa$(0) : null) != null ? tmp$9 : Kotlin.throwNPE();
                  if (!this.pointBlocked_avjge1$(car_1, Kotlin.modules['stdlib'].kotlin.toArrayList_4m3c68$(this.carsOnGrid.values()), pt)) {
                    var prevPt = car_1.point.copy();
                    car_1.point = pt.copy();
                    moved = true;
                    carsCopy.remove_za3rmp$(car_1);
                    (tmp$10 = carToPath.get_za3rmp$(car_1.id)) != null ? tmp$10.remove_za3lpa$(0) : null;
                    var nextPt = car_1.point;
                    if (((tmp$11 = carToPath.get_za3rmp$(car_1.id)) != null ? tmp$11 : Kotlin.throwNPE()).size() > 0) {
                      nextPt = (tmp$13 = (tmp$12 = carToPath.get_za3rmp$(car_1.id)) != null ? tmp$12.get_za3lpa$(0) : null) != null ? tmp$13 : Kotlin.throwNPE();
                    }
                    car_1.direction = this.getCarDirection_ayrkyr$(car_1.direction, prevPt, car_1.point, nextPt);
                  }
                }
                 else {
                  Kotlin.println('Uh oh.. am I lost?');
                  throw new Kotlin.RuntimeException('bad state');
                }
                if (car_1.destination.equals_za3rmp$(car_1.point)) {
                  this.carsOnGrid.remove_za3rmp$(car_1.id);
                  goalCars.add_za3rmp$(car_1);
                  tmp$14 = this.score, tmp$15 = tmp$14.successCars, tmp$16 = tmp$15, tmp$14.successCars = tmp$15 + 1, tmp$16;
                }
              }
            }
            tmp$17 = level.sources, tmp$18 = tmp$17.length;
            for (var tmp$19 = 0; tmp$19 !== tmp$18; ++tmp$19) {
              var source_0 = tmp$17[tmp$19];
              if (!this.pointBlocked_avjge1$(null, Kotlin.modules['stdlib'].kotlin.toArrayList_4m3c68$(this.carsOnGrid.values()), source_0.point) && source_0.cars.size() > 0 && source_0.cars.get_za3lpa$(0).delay <= 0) {
                var car_2 = source_0.cars.remove_za3lpa$(0);
                if (carToPath.containsKey_za3rmp$(car_2.id) && ((tmp$20 = carToPath.get_za3rmp$(car_2.id)) != null ? tmp$20 : Kotlin.throwNPE()).size() > 0) {
                  car_2.point = source_0.point.copy();
                  this.carsOnGrid.put_wn2jw4$(car_2.id, car_2);
                }
                 else {
                  Kotlin.println('No path!  Get out of here!');
                }
              }
            }
            var gameStateCars = new Kotlin.ArrayList();
            var gameStateLights = new Kotlin.ArrayList();
            tmp$21 = goalCars.iterator();
            while (tmp$21.hasNext()) {
              var car_3 = tmp$21.next();
              var copyCar = new _.com.streetsmarts.Car(car_3.id, car_3.type, car_3.direction, car_3.destination, new _.com.streetsmarts.Point(car_3.point.x, car_3.point.y), car_3.delay);
              gameStateCars.add_za3rmp$(copyCar);
            }
            tmp$22 = this.carsOnGrid.values().iterator();
            while (tmp$22.hasNext()) {
              var car_4 = tmp$22.next();
              var copyCar_0 = new _.com.streetsmarts.Car(car_4.id, car_4.type, car_4.direction, car_4.destination, new _.com.streetsmarts.Point(car_4.point.x, car_4.point.y), car_4.delay);
              gameStateCars.add_za3rmp$(copyCar_0);
            }
            var gameState = new _.com.streetsmarts.GameState(this.score.copy_qt1dr2$(), Kotlin.copyToArray(gameStateCars), this.copyLights(this.lightsOnGrid));
            return gameState;
          },
          createCarRoute_91swgr$: function (source, destination, span) {
            var tmp$0;
            var path = new Kotlin.ArrayList();
            Kotlin.println('Look for path from ' + source + ' to ' + destination);
            if (span.containsKey_za3rmp$(destination)) {
              path.add_za3rmp$(destination);
              var currentPoint = destination;
              while (!currentPoint.equals_za3rmp$(source)) {
                var nextPoint = (tmp$0 = span.get_za3rmp$(currentPoint)) != null ? tmp$0 : Kotlin.throwNPE();
                path.add_za3rmp$(nextPoint);
                currentPoint = nextPoint;
              }
              path.remove_za3lpa$(path.size() - 1);
            }
             else {
              Kotlin.println('No way to get from ' + source + ' to ' + destination);
            }
            var reversePath = Kotlin.modules['stdlib'].kotlin.reversed_ir3nkc$(path);
            return reversePath;
          }
        }),
        GameLevel: Kotlin.createClass(null, null, /** @lends _.com.streetsmarts.GameLevel.prototype */ {
          grass: function () {
            return this.cell_61zpoe$('grass');
          },
          rd_ns: function () {
            return this.cell_61zpoe$('road_straight_NS');
          },
          rd_ew: function () {
            return this.cell_61zpoe$('road_straight_EW');
          },
          eb_nw: function () {
            return this.cell_61zpoe$('road_elbow_NW');
          },
          eb_ne: function () {
            return this.cell_61zpoe$('road_elbow_NE');
          },
          eb_se: function () {
            return this.cell_61zpoe$('road_elbow_SE');
          },
          eb_sw: function () {
            return this.cell_61zpoe$('road_elbow_SW');
          },
          i_sew: function () {
            return this.cell_61zpoe$('road_intersection_SEW');
          },
          i_nsw: function () {
            return this.cell_61zpoe$('road_intersection_NSW');
          },
          i_new: function () {
            return this.cell_61zpoe$('road_intersection_NEW');
          },
          i_nse: function () {
            return this.cell_61zpoe$('road_intersection_NSE');
          },
          i_all: function () {
            return this.cell_61zpoe$('road_intersection_NSEW');
          },
          cell_61zpoe$: function (s) {
            return new _.com.streetsmarts.GridCell(s);
          },
          row_5b9632$: function (vr) {
            var tmp$0;
            var result = Kotlin.nullArray(vr.length);
            tmp$0 = vr.length - 1;
            for (var i = 0; i <= tmp$0; i++) {
              result[i] = _.com.streetsmarts.GameLevel.row_5b9632$f(vr)(i);
            }
            var r = result;
            return r;
          },
          grid_lvzpc2$: function (vg) {
            var tmp$0;
            var result = Kotlin.nullArray(vg.length);
            tmp$0 = vg.length - 1;
            for (var i = 0; i <= tmp$0; i++) {
              result[i] = _.com.streetsmarts.GameLevel.grid_lvzpc2$f(vg)(i);
            }
            var g = result;
            return g;
          },
          cars_krkyz6$: function (vc) {
            var tmp$0;
            var result = Kotlin.nullArray(vc.length);
            tmp$0 = vc.length - 1;
            for (var i = 0; i <= tmp$0; i++) {
              result[i] = _.com.streetsmarts.GameLevel.cars_krkyz6$f(vc)(i);
            }
            var c = result;
            return c;
          }
        }, /** @lends _.com.streetsmarts.GameLevel */ {
          row_5b9632$f: function (vr) {
            return function (i) {
              return vr[i];
            };
          },
          grid_lvzpc2$f: function (vg) {
            return function (i) {
              return vg[i];
            };
          },
          cars_krkyz6$f: function (vc) {
            return function (i) {
              return vc[i];
            };
          }
        }),
        GameState: Kotlin.createClass(null, function (score, cars, trafficLights) {
          this.score = score;
          this.cars = cars;
          this.trafficLights = trafficLights;
        }, /** @lends _.com.streetsmarts.GameState.prototype */ {
          toString_s88cs0$: function (level) {
            var s = '';
            return s;
          },
          component1: function () {
            return this.score;
          },
          component2: function () {
            return this.cars;
          },
          component3: function () {
            return this.trafficLights;
          },
          copy_1daq5r$: function (score, cars, trafficLights) {
            return new _.com.streetsmarts.GameState(score === void 0 ? this.score : score, cars === void 0 ? this.cars : cars, trafficLights === void 0 ? this.trafficLights : trafficLights);
          },
          toString: function () {
            return 'GameState(score=' + Kotlin.toString(this.score) + (', cars=' + Kotlin.toString(this.cars)) + (', trafficLights=' + Kotlin.toString(this.trafficLights)) + ')';
          },
          hashCode: function () {
            var result = 0;
            result = result * 31 + Kotlin.hashCode(this.score) | 0;
            result = result * 31 + Kotlin.hashCode(this.cars) | 0;
            result = result * 31 + Kotlin.hashCode(this.trafficLights) | 0;
            return result;
          },
          equals_za3rmp$: function (other) {
            return this === other || (other !== null && (typeof other === 'object' && (Object.getPrototypeOf(this) === Object.getPrototypeOf(other) && (Kotlin.equals(this.score, other.score) && Kotlin.equals(this.cars, other.cars) && Kotlin.equals(this.trafficLights, other.trafficLights)))));
          }
        }),
        Direction: Kotlin.createEnumClass(function () {
          return [Kotlin.Enum];
        }, function $fun() {
          $fun.baseInitializer.call(this);
        }, function () {
          return {
            N: new _.com.streetsmarts.Direction(),
            S: new _.com.streetsmarts.Direction(),
            E: new _.com.streetsmarts.Direction(),
            W: new _.com.streetsmarts.Direction(),
            NE: new _.com.streetsmarts.Direction(),
            SE: new _.com.streetsmarts.Direction(),
            NW: new _.com.streetsmarts.Direction(),
            SW: new _.com.streetsmarts.Direction()
          };
        }),
        LightRightOfWay: Kotlin.createEnumClass(function () {
          return [Kotlin.Enum];
        }, function $fun() {
          $fun.baseInitializer.call(this);
        }, function () {
          return {
            NS: new _.com.streetsmarts.LightRightOfWay(),
            EW: new _.com.streetsmarts.LightRightOfWay()
          };
        }),
        Score: Kotlin.createClass(null, function (emissions, totalCars, successCars) {
          this.emissions = emissions;
          this.totalCars = totalCars;
          this.successCars = successCars;
        }, /** @lends _.com.streetsmarts.Score.prototype */ {
          component1: function () {
            return this.emissions;
          },
          component2: function () {
            return this.totalCars;
          },
          component3: function () {
            return this.successCars;
          },
          copy_qt1dr2$: function (emissions, totalCars, successCars) {
            return new _.com.streetsmarts.Score(emissions === void 0 ? this.emissions : emissions, totalCars === void 0 ? this.totalCars : totalCars, successCars === void 0 ? this.successCars : successCars);
          },
          toString: function () {
            return 'Score(emissions=' + Kotlin.toString(this.emissions) + (', totalCars=' + Kotlin.toString(this.totalCars)) + (', successCars=' + Kotlin.toString(this.successCars)) + ')';
          },
          hashCode: function () {
            var result = 0;
            result = result * 31 + Kotlin.hashCode(this.emissions) | 0;
            result = result * 31 + Kotlin.hashCode(this.totalCars) | 0;
            result = result * 31 + Kotlin.hashCode(this.successCars) | 0;
            return result;
          },
          equals_za3rmp$: function (other) {
            return this === other || (other !== null && (typeof other === 'object' && (Object.getPrototypeOf(this) === Object.getPrototypeOf(other) && (Kotlin.equals(this.emissions, other.emissions) && Kotlin.equals(this.totalCars, other.totalCars) && Kotlin.equals(this.successCars, other.successCars)))));
          }
        }),
        Car: Kotlin.createClass(null, function (id, type, direction, destination, point, delay) {
          this.id = id;
          this.type = type;
          this.direction = direction;
          this.destination = destination;
          this.point = point;
          this.delay = delay;
        }, /** @lends _.com.streetsmarts.Car.prototype */ {
          tick: function () {
            this.delay--;
          },
          component1: function () {
            return this.id;
          },
          component2: function () {
            return this.type;
          },
          component3: function () {
            return this.direction;
          },
          component4: function () {
            return this.destination;
          },
          component5: function () {
            return this.point;
          },
          component6: function () {
            return this.delay;
          },
          copy_am4t6h$: function (id, type, direction, destination, point, delay) {
            return new _.com.streetsmarts.Car(id === void 0 ? this.id : id, type === void 0 ? this.type : type, direction === void 0 ? this.direction : direction, destination === void 0 ? this.destination : destination, point === void 0 ? this.point : point, delay === void 0 ? this.delay : delay);
          },
          toString: function () {
            return 'Car(id=' + Kotlin.toString(this.id) + (', type=' + Kotlin.toString(this.type)) + (', direction=' + Kotlin.toString(this.direction)) + (', destination=' + Kotlin.toString(this.destination)) + (', point=' + Kotlin.toString(this.point)) + (', delay=' + Kotlin.toString(this.delay)) + ')';
          },
          hashCode: function () {
            var result = 0;
            result = result * 31 + Kotlin.hashCode(this.id) | 0;
            result = result * 31 + Kotlin.hashCode(this.type) | 0;
            result = result * 31 + Kotlin.hashCode(this.direction) | 0;
            result = result * 31 + Kotlin.hashCode(this.destination) | 0;
            result = result * 31 + Kotlin.hashCode(this.point) | 0;
            result = result * 31 + Kotlin.hashCode(this.delay) | 0;
            return result;
          },
          equals_za3rmp$: function (other) {
            return this === other || (other !== null && (typeof other === 'object' && (Object.getPrototypeOf(this) === Object.getPrototypeOf(other) && (Kotlin.equals(this.id, other.id) && Kotlin.equals(this.type, other.type) && Kotlin.equals(this.direction, other.direction) && Kotlin.equals(this.destination, other.destination) && Kotlin.equals(this.point, other.point) && Kotlin.equals(this.delay, other.delay)))));
          }
        }),
        TrafficLight: Kotlin.createClass(null, function (type, rightOfWay, point, nsDurationTicks, ewDurationTicks) {
          this.type = type;
          this.rightOfWay = rightOfWay;
          this.point = point;
          this.nsDurationTicks = nsDurationTicks;
          this.ewDurationTicks = ewDurationTicks;
          this.currentTick = 0;
        }, /** @lends _.com.streetsmarts.TrafficLight.prototype */ {
          tick: function () {
            this.currentTick++;
            if (this.rightOfWay === _.com.streetsmarts.LightRightOfWay.object.NS) {
              if (this.currentTick > this.nsDurationTicks) {
                this.rightOfWay = _.com.streetsmarts.LightRightOfWay.object.EW;
                this.currentTick = 0;
              }
            }
             else {
              if (this.currentTick > this.ewDurationTicks) {
                this.rightOfWay = _.com.streetsmarts.LightRightOfWay.object.NS;
                this.currentTick = 0;
              }
            }
          },
          copy: function () {
            var lightState = _.com.streetsmarts.LightRightOfWay.object.EW;
            if (this.rightOfWay === _.com.streetsmarts.LightRightOfWay.object.NS) {
              lightState = _.com.streetsmarts.LightRightOfWay.object.NS;
            }
            return new _.com.streetsmarts.TrafficLight(this.type, lightState, new _.com.streetsmarts.Point(this.point.x, this.point.y), this.nsDurationTicks, this.ewDurationTicks);
          },
          component1: function () {
            return this.type;
          },
          component2: function () {
            return this.rightOfWay;
          },
          component3: function () {
            return this.point;
          },
          component4: function () {
            return this.nsDurationTicks;
          },
          component5: function () {
            return this.ewDurationTicks;
          },
          copy_y4n1ok$: function (type, rightOfWay, point, nsDurationTicks, ewDurationTicks) {
            return new _.com.streetsmarts.TrafficLight(type === void 0 ? this.type : type, rightOfWay === void 0 ? this.rightOfWay : rightOfWay, point === void 0 ? this.point : point, nsDurationTicks === void 0 ? this.nsDurationTicks : nsDurationTicks, ewDurationTicks === void 0 ? this.ewDurationTicks : ewDurationTicks);
          },
          toString: function () {
            return 'TrafficLight(type=' + Kotlin.toString(this.type) + (', rightOfWay=' + Kotlin.toString(this.rightOfWay)) + (', point=' + Kotlin.toString(this.point)) + (', nsDurationTicks=' + Kotlin.toString(this.nsDurationTicks)) + (', ewDurationTicks=' + Kotlin.toString(this.ewDurationTicks)) + ')';
          },
          hashCode: function () {
            var result = 0;
            result = result * 31 + Kotlin.hashCode(this.type) | 0;
            result = result * 31 + Kotlin.hashCode(this.rightOfWay) | 0;
            result = result * 31 + Kotlin.hashCode(this.point) | 0;
            result = result * 31 + Kotlin.hashCode(this.nsDurationTicks) | 0;
            result = result * 31 + Kotlin.hashCode(this.ewDurationTicks) | 0;
            return result;
          },
          equals_za3rmp$: function (other) {
            return this === other || (other !== null && (typeof other === 'object' && (Object.getPrototypeOf(this) === Object.getPrototypeOf(other) && (Kotlin.equals(this.type, other.type) && Kotlin.equals(this.rightOfWay, other.rightOfWay) && Kotlin.equals(this.point, other.point) && Kotlin.equals(this.nsDurationTicks, other.nsDurationTicks) && Kotlin.equals(this.ewDurationTicks, other.ewDurationTicks)))));
          }
        }),
        Graph: Kotlin.createClass(null, function () {
          this.graph = new Kotlin.ComplexHashMap();
        }, /** @lends _.com.streetsmarts.Graph.prototype */ {
          addConnection_ems3os$: function (pt1, pt2) {
            var tmp$0, tmp$1;
            (tmp$0 = this.graph.get_za3rmp$(pt1)) != null ? tmp$0.add_za3rmp$(pt2) : null;
            (tmp$1 = this.graph.get_za3rmp$(pt2)) != null ? tmp$1.add_za3rmp$(pt1) : null;
          },
          minVertex_wr3gkz$: function (dist, v) {
            var tmp$0;
            var x = Kotlin.modules['stdlib'].kotlin.js.internal.IntCompanionObject.MAX_VALUE;
            var y = new _.com.streetsmarts.Point(-1, -1);
            tmp$0 = dist.keySet().iterator();
            while (tmp$0.hasNext()) {
              var pt = tmp$0.next();
              var value;
              getOrElse_lphkgk$break: {
                var value_0 = dist.get_za3rmp$(pt);
                if (value_0 == null && !dist.containsKey_za3rmp$(pt)) {
                  value = Kotlin.modules['stdlib'].kotlin.js.internal.IntCompanionObject.MAX_VALUE;
                  break getOrElse_lphkgk$break;
                }
                 else {
                  value = value_0;
                  break getOrElse_lphkgk$break;
                }
              }
              var getOrElse_lphkgk$result;
              getOrElse_lphkgk$break_0: {
                var value_1 = v.get_za3rmp$(pt);
                if (value_1 == null && !v.containsKey_za3rmp$(pt)) {
                  getOrElse_lphkgk$result = false;
                  break getOrElse_lphkgk$break_0;
                }
                 else {
                  getOrElse_lphkgk$result = value_1;
                  break getOrElse_lphkgk$break_0;
                }
              }
              if (!getOrElse_lphkgk$result && value < x) {
                y = pt;
                x = value;
              }
            }
            return y;
          },
          route_tjonv8$: function (x1, y1, x2, y2) {
            var path = this.dijkstra_s5v1yc$(new _.com.streetsmarts.Point(x1, y1));
            var dest = new _.com.streetsmarts.Point(x2, y2);
            Kotlin.println('' + dest.x + ',' + dest.y);
            while (path.containsKey_za3rmp$(dest)) {
              getOrElse_lphkgk$break: {
                var value = path.get_za3rmp$(dest);
                if (value == null && !path.containsKey_za3rmp$(dest)) {
                  dest = new _.com.streetsmarts.Point(-1, -1);
                  break getOrElse_lphkgk$break;
                }
                 else {
                  dest = value;
                  break getOrElse_lphkgk$break;
                }
              }
              dest = dest;
              Kotlin.println('' + dest.x + ',' + dest.y);
            }
          },
          dijkstra_s5v1yc$: function (s) {
            var tmp$0, tmp$1, tmp$2;
            var dist = new Kotlin.ComplexHashMap();
            var pred = new Kotlin.ComplexHashMap();
            var visited = new Kotlin.ComplexHashMap();
            tmp$0 = this.graph.keySet().iterator();
            while (tmp$0.hasNext()) {
              var pt = tmp$0.next();
              dist.put_wn2jw4$(pt, Kotlin.modules['stdlib'].kotlin.js.internal.IntCompanionObject.MAX_VALUE);
            }
            dist.put_wn2jw4$(s, 0);
            tmp$1 = dist.size() - 1;
            for (var i = 0; i <= tmp$1; i++) {
              var next = this.minVertex_wr3gkz$(dist, visited);
              visited.put_wn2jw4$(next, true);
              if (this.graph.containsKey_za3rmp$(next)) {
                var n = this.graph.get_za3rmp$(next);
                tmp$2 = Kotlin.modules['stdlib'].kotlin.js.iterator_s8jyvl$(n);
                while (tmp$2.hasNext()) {
                  var v = tmp$2.next();
                  var getOrElse_lphkgk$result;
                  getOrElse_lphkgk$break: {
                    var value = dist.get_za3rmp$(next);
                    if (value == null && !dist.containsKey_za3rmp$(next)) {
                      getOrElse_lphkgk$result = Kotlin.modules['stdlib'].kotlin.js.internal.IntCompanionObject.MAX_VALUE;
                      break getOrElse_lphkgk$break;
                    }
                     else {
                      getOrElse_lphkgk$result = value;
                      break getOrElse_lphkgk$break;
                    }
                  }
                  var d = getOrElse_lphkgk$result + 1;
                  var getOrElse_lphkgk$result_0;
                  getOrElse_lphkgk$break_0: {
                    var value_0 = dist.get_za3rmp$(v);
                    if (value_0 == null && !dist.containsKey_za3rmp$(v)) {
                      getOrElse_lphkgk$result_0 = Kotlin.modules['stdlib'].kotlin.js.internal.IntCompanionObject.MAX_VALUE;
                      break getOrElse_lphkgk$break_0;
                    }
                     else {
                      getOrElse_lphkgk$result_0 = value_0;
                      break getOrElse_lphkgk$break_0;
                    }
                  }
                  if (getOrElse_lphkgk$result_0 > d) {
                    dist.put_wn2jw4$(v, d);
                    pred.put_wn2jw4$(v, next);
                  }
                }
              }
            }
            return pred;
          }
        }, /** @lends _.com.streetsmarts.Graph */ {
        }),
        Graph_v5ymm2$: function (grid, $this) {
          $this = $this || Object.create(_.com.streetsmarts.Graph.prototype);
          _.com.streetsmarts.Graph.call($this);
          var tmp$0, tmp$1;
          tmp$0 = grid.cells.length - 1;
          for (var y = 0; y <= tmp$0; y++) {
            tmp$1 = grid.cells[y].length - 1;
            for (var x = 0; x <= tmp$1; x++) {
              var row = y;
              var col = x;
              var c = grid.cells[row][col];
              var pt = new _.com.streetsmarts.Point(x, y);
              if (!$this.graph.containsKey_za3rmp$(pt)) {
                $this.graph.put_wn2jw4$(pt, new Kotlin.ComplexHashSet());
              }
              if (Kotlin.modules['stdlib'].kotlin.contains_gnw9n7$(c.type, 'N') && y > 0 && Kotlin.modules['stdlib'].kotlin.contains_gnw9n7$(grid.cells[row - 1][col].type, 'S')) {
                $this.addConnection_ems3os$(pt, new _.com.streetsmarts.Point(x, y - 1));
              }
              if (Kotlin.modules['stdlib'].kotlin.contains_gnw9n7$(c.type, 'E') && x < grid.cells[y].length - 1 && Kotlin.modules['stdlib'].kotlin.contains_gnw9n7$(grid.cells[row][col + 1].type, 'W')) {
                $this.addConnection_ems3os$(pt, new _.com.streetsmarts.Point(x + 1, y));
              }
              if (Kotlin.modules['stdlib'].kotlin.contains_gnw9n7$(c.type, 'S') && y < grid.cells.length - 1 && Kotlin.modules['stdlib'].kotlin.contains_gnw9n7$(grid.cells[row + 1][col].type, 'N')) {
                $this.addConnection_ems3os$(pt, new _.com.streetsmarts.Point(x, y + 1));
              }
              if (Kotlin.modules['stdlib'].kotlin.contains_gnw9n7$(c.type, 'W') && x > 0 && Kotlin.modules['stdlib'].kotlin.contains_gnw9n7$(grid.cells[row][col - 1].type, 'E')) {
                $this.addConnection_ems3os$(pt, new _.com.streetsmarts.Point(x - 1, y));
              }
            }
          }
          return $this;
        },
        Level: Kotlin.createClass(null, function (n, grid, sources, lights) {
          this.n = n;
          this.grid = grid;
          this.sources = sources;
          this.lights = lights;
          this.sourcesBackup = new Kotlin.ArrayList();
        }, /** @lends _.com.streetsmarts.Level.prototype */ {
          backup: function () {
            var tmp$0, tmp$1, tmp$2, tmp$3;
            tmp$0 = this.sources, tmp$1 = tmp$0.length;
            for (var tmp$2 = 0; tmp$2 !== tmp$1; ++tmp$2) {
              var src = tmp$0[tmp$2];
              var carsBackup = new Kotlin.ArrayList();
              tmp$3 = src.cars.iterator();
              while (tmp$3.hasNext()) {
                var car = tmp$3.next();
                var carBackup = new _.com.streetsmarts.Car(car.id, car.type, car.direction, car.destination, new _.com.streetsmarts.Point(car.point.x, car.point.y), car.delay);
                carsBackup.add_za3rmp$(carBackup);
              }
              var srcBackup = new _.com.streetsmarts.Source(src.point.copy(), carsBackup);
              this.sourcesBackup.add_za3rmp$(srcBackup);
            }
          },
          reset: function () {
            var tmp$0, tmp$1;
            var sourcesReset = new Kotlin.ArrayList();
            tmp$0 = this.sourcesBackup.iterator();
            while (tmp$0.hasNext()) {
              var src = tmp$0.next();
              var carsReset = new Kotlin.ArrayList();
              tmp$1 = src.cars.iterator();
              while (tmp$1.hasNext()) {
                var car = tmp$1.next();
                var carReset = new _.com.streetsmarts.Car(car.id, car.type, car.direction, car.destination, new _.com.streetsmarts.Point(car.point.x, car.point.y), car.delay);
                carsReset.add_za3rmp$(carReset);
              }
              var srcReset = new _.com.streetsmarts.Source(src.point.copy(), carsReset);
              sourcesReset.add_za3rmp$(srcReset);
            }
            this.sources = Kotlin.copyToArray(sourcesReset);
          },
          component1: function () {
            return this.n;
          },
          component2: function () {
            return this.grid;
          },
          component3: function () {
            return this.sources;
          },
          component4: function () {
            return this.lights;
          },
          copy_jrk6g$: function (n, grid, sources, lights) {
            return new _.com.streetsmarts.Level(n === void 0 ? this.n : n, grid === void 0 ? this.grid : grid, sources === void 0 ? this.sources : sources, lights === void 0 ? this.lights : lights);
          },
          toString: function () {
            return 'Level(n=' + Kotlin.toString(this.n) + (', grid=' + Kotlin.toString(this.grid)) + (', sources=' + Kotlin.toString(this.sources)) + (', lights=' + Kotlin.toString(this.lights)) + ')';
          },
          hashCode: function () {
            var result = 0;
            result = result * 31 + Kotlin.hashCode(this.n) | 0;
            result = result * 31 + Kotlin.hashCode(this.grid) | 0;
            result = result * 31 + Kotlin.hashCode(this.sources) | 0;
            result = result * 31 + Kotlin.hashCode(this.lights) | 0;
            return result;
          },
          equals_za3rmp$: function (other) {
            return this === other || (other !== null && (typeof other === 'object' && (Object.getPrototypeOf(this) === Object.getPrototypeOf(other) && (Kotlin.equals(this.n, other.n) && Kotlin.equals(this.grid, other.grid) && Kotlin.equals(this.sources, other.sources) && Kotlin.equals(this.lights, other.lights)))));
          }
        }),
        Grid: Kotlin.createClass(null, function (cells) {
          this.cells = cells;
        }, /** @lends _.com.streetsmarts.Grid.prototype */ {
          component1: function () {
            return this.cells;
          },
          copy_lvzpc2$: function (cells) {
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
        Source: Kotlin.createClass(null, function (point, cars) {
          this.point = point;
          this.cars = cars;
        }, /** @lends _.com.streetsmarts.Source.prototype */ {
          component1: function () {
            return this.point;
          },
          component2: function () {
            return this.cars;
          },
          copy_cg0nqh$: function (point, cars) {
            return new _.com.streetsmarts.Source(point === void 0 ? this.point : point, cars === void 0 ? this.cars : cars);
          },
          toString: function () {
            return 'Source(point=' + Kotlin.toString(this.point) + (', cars=' + Kotlin.toString(this.cars)) + ')';
          },
          hashCode: function () {
            var result = 0;
            result = result * 31 + Kotlin.hashCode(this.point) | 0;
            result = result * 31 + Kotlin.hashCode(this.cars) | 0;
            return result;
          },
          equals_za3rmp$: function (other) {
            return this === other || (other !== null && (typeof other === 'object' && (Object.getPrototypeOf(this) === Object.getPrototypeOf(other) && (Kotlin.equals(this.point, other.point) && Kotlin.equals(this.cars, other.cars)))));
          }
        }),
        Level1: Kotlin.createClass(function () {
          return [_.com.streetsmarts.GameLevel];
        }, function $fun() {
          $fun.baseInitializer.call(this, 1);
        }, /** @lends _.com.streetsmarts.Level1.prototype */ {
          get: function () {
            var tmp$0;
            var cells = this.grid_lvzpc2$([this.row_5b9632$([this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass')]), this.row_5b9632$([this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass')]), this.row_5b9632$([this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass')]), this.row_5b9632$([this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass')]), this.row_5b9632$([this.cell_61zpoe$('road_straight_EW'), this.cell_61zpoe$('road_straight_EW'), this.cell_61zpoe$('road_straight_EW'), this.cell_61zpoe$('road_straight_EW'), this.cell_61zpoe$('road_straight_EW'), this.cell_61zpoe$('road_straight_EW'), this.cell_61zpoe$('road_straight_EW'), this.cell_61zpoe$('road_straight_EW'), this.cell_61zpoe$('road_straight_EW'), this.cell_61zpoe$('road_straight_EW')]), this.row_5b9632$([this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass')]), this.row_5b9632$([this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass')]), this.row_5b9632$([this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass')]), this.row_5b9632$([this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass')]), this.row_5b9632$([this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass'), this.cell_61zpoe$('grass')])]);
            var grid = new _.com.streetsmarts.Grid(cells);
            var cars = new Kotlin.ArrayList();
            tmp$0 = 5;
            for (var i = 1; i <= tmp$0; i++) {
              cars.add_za3rmp$(new _.com.streetsmarts.Car('red' + i, 'red', _.com.streetsmarts.Direction.object.E, new _.com.streetsmarts.Point(9, 4), new _.com.streetsmarts.Point(-1, -1), 0));
            }
            var sources = [new _.com.streetsmarts.Source(new _.com.streetsmarts.Point(0, 4), cars)];
            var level = new _.com.streetsmarts.Level(1, grid, sources, Kotlin.nullArray(0));
            return level;
          }
        }),
        Level2: Kotlin.createClass(function () {
          return [_.com.streetsmarts.GameLevel];
        }, function $fun() {
          $fun.baseInitializer.call(this, 2);
        }, /** @lends _.com.streetsmarts.Level2.prototype */ {
          get: function () {
            var cells = this.grid_lvzpc2$([this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.eb_se(), this.rd_ew(), this.eb_nw(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.grass(), this.eb_ne(), this.i_nsw(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.eb_se(), this.rd_ew()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.grass(), this.eb_se(), this.i_all(), this.rd_ew(), this.rd_ew(), this.eb_nw(), this.grass()]), this.row_5b9632$([this.rd_ew(), this.rd_ew(), this.rd_ew(), this.rd_ew(), this.eb_nw(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.eb_se(), this.rd_ew(), this.eb_nw(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()])]);
            var grid = new _.com.streetsmarts.Grid(cells);
            var cars = new Kotlin.ArrayList();
            var carA1 = new _.com.streetsmarts.Car('carA1', 'red', _.com.streetsmarts.Direction.object.E, new _.com.streetsmarts.Point(7, 0), new _.com.streetsmarts.Point(-1, -1), 1);
            var carA2 = new _.com.streetsmarts.Car('carA2', 'red', _.com.streetsmarts.Direction.object.E, new _.com.streetsmarts.Point(4, 0), new _.com.streetsmarts.Point(-1, -1), 4);
            var carA3 = new _.com.streetsmarts.Car('carA3', 'red', _.com.streetsmarts.Direction.object.E, new _.com.streetsmarts.Point(7, 0), new _.com.streetsmarts.Point(-1, -1), 7);
            var carB1 = new _.com.streetsmarts.Car('carB1', 'red', _.com.streetsmarts.Direction.object.N, new _.com.streetsmarts.Point(7, 0), new _.com.streetsmarts.Point(-1, -1), 2);
            var carB2 = new _.com.streetsmarts.Car('carB2', 'red', _.com.streetsmarts.Direction.object.N, new _.com.streetsmarts.Point(9, 4), new _.com.streetsmarts.Point(-1, -1), 4);
            var carB3 = new _.com.streetsmarts.Car('carB3', 'red', _.com.streetsmarts.Direction.object.N, new _.com.streetsmarts.Point(7, 0), new _.com.streetsmarts.Point(-1, -1), 6);
            var carB4 = new _.com.streetsmarts.Car('carB4', 'red', _.com.streetsmarts.Direction.object.N, new _.com.streetsmarts.Point(4, 0), new _.com.streetsmarts.Point(-1, -1), 9);
            var carB5 = new _.com.streetsmarts.Car('carB5', 'red', _.com.streetsmarts.Direction.object.N, new _.com.streetsmarts.Point(4, 0), new _.com.streetsmarts.Point(-1, -1), 10);
            var sourceA = new _.com.streetsmarts.Source(new _.com.streetsmarts.Point(0, 6), Kotlin.modules['stdlib'].kotlin.toArrayList_eg9ybj$([carA1, carA2, carA3]));
            var sourceB = new _.com.streetsmarts.Source(new _.com.streetsmarts.Point(3, 9), Kotlin.modules['stdlib'].kotlin.toArrayList_eg9ybj$([carB1, carB2, carB3, carB4, carB5]));
            var sources = [sourceA, sourceB];
            var light1 = new _.com.streetsmarts.TrafficLight('', _.com.streetsmarts.LightRightOfWay.object.EW, new _.com.streetsmarts.Point(5, 5), 10, 10);
            var lights = [light1];
            var level = new _.com.streetsmarts.Level(2, grid, sources, lights);
            return level;
          }
        }),
        Level3: Kotlin.createClass(function () {
          return [_.com.streetsmarts.GameLevel];
        }, function $fun() {
          $fun.baseInitializer.call(this, 3);
        }, /** @lends _.com.streetsmarts.Level3.prototype */ {
          get: function () {
            var cells = this.grid_lvzpc2$([this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.eb_se(), this.rd_ew(), this.eb_nw(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.grass(), this.eb_ne(), this.i_nsw(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.eb_ne(), this.eb_sw(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.eb_se(), this.rd_ew(), this.rd_ew(), this.i_sew(), this.i_new(), this.i_all(), this.rd_ew(), this.rd_ew(), this.rd_ew(), this.rd_ew(), this.rd_ew(), this.rd_ew()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.grass(), this.eb_se(), this.i_all(), this.rd_ew(), this.rd_ew(), this.eb_nw(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.rd_ew(), this.rd_ew(), this.rd_ew(), this.rd_ew(), this.eb_nw(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.eb_ne(), this.rd_ew(), this.i_nsw(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.eb_se(), this.rd_ew(), this.eb_nw(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.eb_se(), this.rd_ew(), this.rd_ew(), this.rd_ew(), this.rd_ew(), this.i_all(), this.rd_ew(), this.rd_ew(), this.rd_ew(), this.rd_ew(), this.rd_ew(), this.rd_ew()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.i_nse(), this.rd_ew(), this.rd_ew(), this.rd_ew(), this.rd_ew(), this.eb_nw(), this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()]), this.row_5b9632$([this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.rd_ns(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass(), this.grass()])]);
            var grid = new _.com.streetsmarts.Grid(cells);
            var cars = new Kotlin.ArrayList();
            var dest1 = new _.com.streetsmarts.Point(7, 0);
            var dest2 = new _.com.streetsmarts.Point(4, 0);
            var dest3 = new _.com.streetsmarts.Point(11, 0);
            var dest4 = new _.com.streetsmarts.Point(13, 0);
            var dest5 = new _.com.streetsmarts.Point(19, 4);
            var dest6 = new _.com.streetsmarts.Point(19, 10);
            var carA1 = new _.com.streetsmarts.Car('carA1', 'red', _.com.streetsmarts.Direction.object.E, dest2.copy(), new _.com.streetsmarts.Point(-1, -1), 1);
            var carA2 = new _.com.streetsmarts.Car('carA2', 'red', _.com.streetsmarts.Direction.object.E, dest4.copy(), new _.com.streetsmarts.Point(-1, -1), 4);
            var carA3 = new _.com.streetsmarts.Car('carA3', 'red', _.com.streetsmarts.Direction.object.E, dest1.copy(), new _.com.streetsmarts.Point(-1, -1), 7);
            var carA4 = new _.com.streetsmarts.Car('carA4', 'red', _.com.streetsmarts.Direction.object.E, dest1.copy(), new _.com.streetsmarts.Point(-1, -1), 10);
            var carA5 = new _.com.streetsmarts.Car('carA5', 'red', _.com.streetsmarts.Direction.object.E, dest2.copy(), new _.com.streetsmarts.Point(-1, -1), 13);
            var carA6 = new _.com.streetsmarts.Car('carA6', 'red', _.com.streetsmarts.Direction.object.E, dest5.copy(), new _.com.streetsmarts.Point(-1, -1), 17);
            var carB1 = new _.com.streetsmarts.Car('carB1', 'red', _.com.streetsmarts.Direction.object.N, dest5.copy(), new _.com.streetsmarts.Point(-1, -1), 2);
            var carB2 = new _.com.streetsmarts.Car('carB2', 'red', _.com.streetsmarts.Direction.object.N, dest1.copy(), new _.com.streetsmarts.Point(-1, -1), 4);
            var carB3 = new _.com.streetsmarts.Car('carB3', 'red', _.com.streetsmarts.Direction.object.N, dest2.copy(), new _.com.streetsmarts.Point(-1, -1), 6);
            var carB4 = new _.com.streetsmarts.Car('carB4', 'red', _.com.streetsmarts.Direction.object.N, dest6.copy(), new _.com.streetsmarts.Point(-1, -1), 9);
            var carB5 = new _.com.streetsmarts.Car('carB5', 'red', _.com.streetsmarts.Direction.object.N, dest4.copy(), new _.com.streetsmarts.Point(-1, -1), 12);
            var carB6 = new _.com.streetsmarts.Car('carB6', 'red', _.com.streetsmarts.Direction.object.N, dest5.copy(), new _.com.streetsmarts.Point(-1, -1), 16);
            var carB7 = new _.com.streetsmarts.Car('carB7', 'red', _.com.streetsmarts.Direction.object.N, dest4.copy(), new _.com.streetsmarts.Point(-1, -1), 20);
            var carB8 = new _.com.streetsmarts.Car('carB8', 'red', _.com.streetsmarts.Direction.object.N, dest3.copy(), new _.com.streetsmarts.Point(-1, -1), 21);
            var carB9 = new _.com.streetsmarts.Car('carB9', 'red', _.com.streetsmarts.Direction.object.N, dest6.copy(), new _.com.streetsmarts.Point(-1, -1), 25);
            var carC1 = new _.com.streetsmarts.Car('carC1', 'red', _.com.streetsmarts.Direction.object.N, dest1.copy(), new _.com.streetsmarts.Point(-1, -1), 10);
            var carC2 = new _.com.streetsmarts.Car('carC2', 'red', _.com.streetsmarts.Direction.object.N, dest1.copy(), new _.com.streetsmarts.Point(-1, -1), 15);
            var carC3 = new _.com.streetsmarts.Car('carC3', 'red', _.com.streetsmarts.Direction.object.N, dest1.copy(), new _.com.streetsmarts.Point(-1, -1), 17);
            var carC4 = new _.com.streetsmarts.Car('carC4', 'red', _.com.streetsmarts.Direction.object.N, dest1.copy(), new _.com.streetsmarts.Point(-1, -1), 23);
            var sourceA = new _.com.streetsmarts.Source(new _.com.streetsmarts.Point(0, 6), Kotlin.modules['stdlib'].kotlin.toArrayList_eg9ybj$([carA1, carA2, carA3, carA4, carA5, carA6]));
            var sourceB = new _.com.streetsmarts.Source(new _.com.streetsmarts.Point(3, 19), Kotlin.modules['stdlib'].kotlin.toArrayList_eg9ybj$([carB1, carB2, carB3, carB4, carB5, carB6, carB7, carB8, carB9]));
            var sources = [sourceA, sourceB];
            var light1 = new _.com.streetsmarts.TrafficLight('', _.com.streetsmarts.LightRightOfWay.object.EW, new _.com.streetsmarts.Point(5, 5), 10, 10);
            var light2 = new _.com.streetsmarts.TrafficLight('', _.com.streetsmarts.LightRightOfWay.object.EW, new _.com.streetsmarts.Point(13, 10), 10, 10);
            var light3 = new _.com.streetsmarts.TrafficLight('', _.com.streetsmarts.LightRightOfWay.object.EW, new _.com.streetsmarts.Point(13, 4), 10, 10);
            var light4 = new _.com.streetsmarts.TrafficLight('', _.com.streetsmarts.LightRightOfWay.object.NS, new _.com.streetsmarts.Point(3, 12), 10, 10);
            var lights = [light1, light2, light3, light4];
            var level = new _.com.streetsmarts.Level(2, grid, sources, lights);
            return level;
          }
        }),
        MoveResolver: Kotlin.createClass(null, null, /** @lends _.com.streetsmarts.MoveResolver.prototype */ {
          pointBlocked_jczvwl$: function (cars, pt) {
            return this.pointBlockedByCar_jczvwl$(cars, pt);
          },
          pointBlockedByCar_jczvwl$: function (cars, pt) {
            var tmp$0;
            tmp$0 = cars.iterator();
            while (tmp$0.hasNext()) {
              var car = tmp$0.next();
              if (pt.equals_za3rmp$(car.point)) {
                return true;
              }
            }
            return false;
          },
          findLightByPoint: function (lights, pt) {
            var tmp$0, tmp$1;
            tmp$0 = lights.iterator();
            while (tmp$0.hasNext()) {
              var light = tmp$0.next();
              if ((tmp$1 = light.point) != null ? tmp$1.equals_za3rmp$(pt) : null) {
                return light;
              }
            }
            return null;
          },
          pointBlockedByTrafficlight_i0jhnq$: function (car, lights, pt) {
            if (car == null) {
              return false;
            }
            var light = this.findLightByPoint(lights, pt);
            if (light == null) {
              return false;
            }
            if (light.rightOfWay === _.com.streetsmarts.LightRightOfWay.object.EW && pt.y === car.point.y) {
              return true;
            }
            if (light.rightOfWay === _.com.streetsmarts.LightRightOfWay.object.NS && pt.x === car.point.x) {
              return true;
            }
            return false;
          },
          pointBlockByStopSign_jczvwl$: function (cars, pt) {
            return false;
          }
        }),
        Point: Kotlin.createClass(null, function (x, y) {
          this.x = x;
          this.y = y;
        }, /** @lends _.com.streetsmarts.Point.prototype */ {
          equals_za3rmp$: function (other) {
            if (Kotlin.isType(other, _.com.streetsmarts.Point)) {
              var otherPoint = other;
              return otherPoint.x === this.x && otherPoint.y === this.y;
            }
             else {
              return false;
            }
          },
          toString: function () {
            return '(' + this.x + ',' + this.y + ')';
          },
          copy: function () {
            return new _.com.streetsmarts.Point(this.x, this.y);
          },
          component1: function () {
            return this.x;
          },
          component2: function () {
            return this.y;
          },
          copy_vux9f0$: function (x, y) {
            return new _.com.streetsmarts.Point(x === void 0 ? this.x : x, y === void 0 ? this.y : y);
          },
          hashCode: function () {
            var result = 0;
            result = result * 31 + Kotlin.hashCode(this.x) | 0;
            result = result * 31 + Kotlin.hashCode(this.y) | 0;
            return result;
          }
        }),
        Test: Kotlin.createClass(null, null, /** @lends _.com.streetsmarts.Test.prototype */ {
          test: function () {
            var tmp$0;
            var engine = new _.com.streetsmarts.GameEngine();
            var level = engine.getLevel(2);
            tmp$0 = engine.runGame(level).iterator();
            while (tmp$0.hasNext()) {
              var state = tmp$0.next();
              console.log(state);
            }
          },
          main_kand9s$: function (args) {
            Kotlin.println('Hello World!');
          }
        })
      })
    })
  });
  Kotlin.defineModule('streetsmarts', _);
}(Kotlin));
