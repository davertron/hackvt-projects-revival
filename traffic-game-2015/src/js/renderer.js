var ge = new Kotlin.modules.streetsmarts.com.streetsmarts.GameEngine();
var level = ge.getLevel(1);
var cells = level.grid.cells;

var board = document.querySelector('.board');
var TILE_WIDTH = 66;
var TILE_HEIGHT = 66;
var CANVAS_WIDTH = 1200;
var GRID_SIZE = cells.length;
var MIDDLE = Math.floor(GRID_SIZE / 2);

var $board = $('.board');
var $tileMask = $('.tile-hover-mask');

var currentEditorTile;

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

function randomOnTile(coords) {
    return [coords[0] + Math.random() * 90, coords[1] + Math.random() * 40];
}

function clearBoard() {
    document.querySelector('.board').innerHTML = '';
}

function drawBoardTiles() {
    for (var y = 0; y < GRID_SIZE; y++) {
        for (var x = 0; x < GRID_SIZE; x++) {
            var pixelCoords = tileCoordToPixelCoord(x, y);

            $board.append('<div id="' + x + '-' + y + '" class="tile ' + cells[y][x].type + '" style="left: ' + pixelCoords[0] + 'px; top: ' + pixelCoords[1] + 'px"><div class="click-target" style="position: relative; left: 40px; top: 16px; height: 40px; width: 50px"></div></div>');
        }
    }

    $('.click-target').hover(function() {
        var $parent = $(this).parent();
        $tileMask.css({left: $parent.offset().left - 32 + 'px', top: $parent.offset().top - 25 + 'px'});
    });
}

var items = [
    {type: 'ambulance-se', coords: [0, 4]},
    {type: 'tall-tree', coords: [5, 5]},
    {type: 'tall-tree', coords: [6, 5]}
];

function drawItems() {
    for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var pixelCoords = centeredOnTile(tileCoordToPixelCoord(item.coords[0], item.coords[1]));
        $board.append('<div class="tile ' + item.type + '" style="left: ' + pixelCoords[0] + 'px; top: ' + pixelCoords[1] + 'px"></div>');
    }
}

function draw() {
    clearBoard();
    drawBoardTiles();
    drawItems();

    //setTimeout(draw, 500);
}

draw();

$(document).on('click', '.click-target', function(e) {
    var coords = $(e.target).parent().attr('id').split('-');
    console.log(parseInt(coords[0], 10), parseInt(coords[1], 10));

    if (currentEditorTile) {
        cells[coords[1]][coords[0]].type = currentEditorTile;
        draw();
    }
});

$(document).on('click', '.editor-tiles li', function(e) {
    $('.editor-tiles li').removeClass('selected');
    var $li = $(this);
    $li.addClass('selected');
    currentEditorTile = $li.find('div').attr('class');
});

