var ge = new Kotlin.modules.streetsmarts.com.streetsmarts.GameEngine();
var level = ge.getLevel(1);

var board = document.querySelector('.board');
var TILE_WIDTH = 65;
var TILE_HEIGHT = 66;
var BOARD_WIDTH = 1200;

function tileCoordToPixelCoord(x, y) {
    var xShift = (y * -TILE_WIDTH) + BOARD_WIDTH / 2;
    var yShift = ((TILE_HEIGHT / 2) * x) + (y * -33);
    var pixelX = ((x * TILE_WIDTH) + xShift);
    var pixelY = ((y * TILE_HEIGHT) + yShift);

    return [pixelX, pixelY];
}

function centeredOnTile(coords) {
    return [coords[0] + 45, coords[1] + 10];
}

function drawBoardTiles() {
    for (var y = 0; y < 10; y++) {
        for (var x = 0; x < 10; x++) {
            var div = document.createElement('div');
            var pixelCoords = tileCoordToPixelCoord(x, y);
            if (x == 5 && y == 5) {
                div.className = 'tile road';
            } else {
                div.className = 'tile grass';
            }
            div.setAttribute('style', 'left: ' + pixelCoords[0] + 'px; top: ' + pixelCoords[1] + 'px');
            board.appendChild(div);
        }
    }
}

function drawItems() {
    var carDiv = document.createElement('div');
    var carPixelCoords = centeredOnTile(tileCoordToPixelCoord(5, 5));
    carDiv.className = 'tile ambulance-ne';
    carDiv.setAttribute('style', 'left: ' + carPixelCoords[0] + 'px; top: ' + carPixelCoords[1] + 'px');
    board.appendChild(carDiv);
}

drawBoardTiles();
drawItems();

