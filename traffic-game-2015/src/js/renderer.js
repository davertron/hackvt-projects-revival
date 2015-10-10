var ge = new Kotlin.modules.streetsmarts.com.streetsmarts.GameEngine();
var level = ge.getLevel(1);
var cells = level.grid.cells;

var board = document.querySelector('.board');
var TILE_WIDTH = 66;
var TILE_HEIGHT = 66;
var CANVAS_WIDTH = 1200;
var GRID_SIZE = cells.length;
var MIDDLE = Math.floor(GRID_SIZE / 2);

function tileCoordToPixelCoord(x, y) {
    var xShift = (y * -TILE_WIDTH) + CANVAS_WIDTH / 2;
    var yShift = ((TILE_HEIGHT / 2) * x) + (y * -33);
    var pixelX = ((x * TILE_WIDTH) + xShift);
    var pixelY = ((y * TILE_HEIGHT) + yShift);

    return [pixelX, pixelY];
}

function centeredOnTile(coords) {
    return [coords[0] + 45, coords[1] + 10];
}

function clearBoard() {
    document.querySelector('.board').innerHTML = '';
}

function drawBoardTiles() {
    for (var y = 0; y < GRID_SIZE; y++) {
        for (var x = 0; x < GRID_SIZE; x++) {
            var div = document.createElement('div');
            var pixelCoords = tileCoordToPixelCoord(x, y);
            div.className = 'tile ' + cells[y][x].type;
            div.setAttribute('style', 'left: ' + pixelCoords[0] + 'px; top: ' + pixelCoords[1] + 'px');
            board.appendChild(div);
        }
    }
}

var carCoords = [0, 4];

function updateCarCoords() {
    carCoords[0] += 1;
    if (carCoords[0] >= GRID_SIZE) {
        carCoords[0] = 0;
    }
}

function drawItems() {
    var carDiv = document.createElement('div');
    var carPixelCoords = centeredOnTile(tileCoordToPixelCoord(carCoords[0], carCoords[1]));
    carDiv.className = 'tile ambulance-se';
    carDiv.setAttribute('style', 'left: ' + carPixelCoords[0] + 'px; top: ' + carPixelCoords[1] + 'px');
    board.appendChild(carDiv);
}

function draw() {
    clearBoard();
    updateCarCoords();
    drawBoardTiles();
    drawItems();

    setTimeout(draw, 500);
}

draw();
