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

for (var y = 0; y < 10; y++) {
    for (var x = 0; x < 10; x++) {
        var div = document.createElement('div');
        var pixelCoords = tileCoordToPixelCoord(x, y);
        div.className = 'tile grass';
        div.setAttribute('style', 'left: ' + pixelCoords[0] + 'px; top: ' + pixelCoords[1] + 'px');
        board.appendChild(div);
    }
}
