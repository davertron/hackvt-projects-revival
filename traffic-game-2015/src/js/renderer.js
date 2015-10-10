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
var $playButton = $('.play-button');
var $retryButton = $('.retry-button');
var $editorTiles = $('.editor-tiles');

var currentEditorTile;

var MODE;

var fakeGameStates = [
    {
        objects: [
            {type: 'ambulance-se', coords: [0, 4]},
        ]
    },
    {
        objects: [
            {type: 'ambulance-se', coords: [1, 4]},
        ]
    },
    {
        objects: [
            {type: 'ambulance-se', coords: [2, 4]},
        ]
    },
    {
        objects: [
            {type: 'ambulance-se', coords: [3, 4]},
        ]
    },
    {
        objects: [
            {type: 'ambulance-se', coords: [4, 4]},
        ]
    },
    {
        objects: [
            {type: 'ambulance-se', coords: [5, 4]},
        ]
    },
    {
        objects: [
            {type: 'ambulance-se', coords: [6, 4]},
        ]
    },
    {
        objects: [
            {type: 'ambulance-se', coords: [7, 4]},
        ]
    },
    {
        objects: [
            {type: 'ambulance-se', coords: [8, 4]},
        ]
    },
    {
        objects: [
            {type: 'ambulance-se', coords: [9, 4]},
        ]
    }
];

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

function clearItems() {
    $('.item').remove();
}

function drawBoardTiles() {
    for (var y = 0; y < GRID_SIZE; y++) {
        for (var x = 0; x < GRID_SIZE; x++) {
            var pixelCoords = tileCoordToPixelCoord(x, y);

            $board.append('<div id="' + x + '-' + y + '" class="tile ' + cells[y][x].type + '" style="left: ' + pixelCoords[0] + 'px; top: ' + pixelCoords[1] + 'px"><div class="click-target" style="position: relative; left: 40px; top: 16px; height: 40px; width: 50px"></div></div>');
        }
    }

    var $clickTargets = $('.click-target');

    $clickTargets.mouseenter(function() {
        var $parent = $(this).parent();
        $tileMask.css({left: $parent.offset().left - 32 + 'px', top: $parent.offset().top - 25 + 'px'});
    });

    $clickTargets.mouseleave(function() {
        $tileMask.css({left: '-999px'});
    });
}

function drawItems(lastGameState, nextGameState, percentOfNextFrame) {
    for (var i = 0; i < lastGameState.objects.length; i++) {
        var itemLastFrame = lastGameState.objects[i];
        var itemNextFrame = nextGameState.objects[i];
        var lastPixelCoords = centeredOnTile(tileCoordToPixelCoord(itemLastFrame.coords[0], itemLastFrame.coords[1]));
        var nextPixelCoords = centeredOnTile(tileCoordToPixelCoord(itemNextFrame.coords[0], itemNextFrame.coords[1]));

        var pixelCoords = [
            lastPixelCoords[0] + percentOfNextFrame * (nextPixelCoords[0] - lastPixelCoords[0]),
            lastPixelCoords[1] + percentOfNextFrame * (nextPixelCoords[1] - lastPixelCoords[1]),
        ];

        $board.append('<div class="item ' + itemLastFrame.type + '" style="left: ' + pixelCoords[0] + 'px; top: ' + pixelCoords[1] + 'px"></div>');
    }
}

function draw(lastGameState, nextGameState, percentOfNextFrame) {
    if (lastGameState && nextGameState) {
        clearItems();
        drawItems(lastGameState, nextGameState, percentOfNextFrame);
    } else {
        clearBoard();
        drawBoardTiles();
    }
}

var runStart;
function run() {
    if (!runStart) {
        runStart = (new Date()).getTime();
    }
    var now = (new Date()).getTime();

    var secondsIn = (now - runStart) / 1000;
    var lastFrameIndex = Math.floor(secondsIn);
    if (lastFrameIndex < fakeGameStates.length - 1) {
        var lastGameState = fakeGameStates[lastFrameIndex];
        var nextGameState = fakeGameStates[lastFrameIndex + 1];
        draw(lastGameState, nextGameState, secondsIn - lastFrameIndex);
        requestAnimationFrame(run);
    } else {
        setMode('done');
    }
}

function setMode(mode) {
    MODE = mode;

    if (MODE === 'editing') {
        $playButton.show();
        $retryButton.hide();
        $editorTiles.show();
    } else if (MODE === 'running') {
        $playButton.hide();
        $retryButton.hide();
        $editorTiles.hide();
    } else {
        runStart = null;
        $retryButton.show();
    }
}

setMode('editing');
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

$playButton.click(function() {
    setMode('running');
    run();
});

$retryButton.click(function() {
    draw();
    setMode('editing');
});
