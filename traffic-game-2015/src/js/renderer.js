var ge = new Kotlin.modules.streetsmarts.com.streetsmarts.GameEngine();
var level;
var cells;

var board = document.querySelector('.board');
var TILE_WIDTH = 66;
var TILE_HEIGHT = 66;
var CANVAS_WIDTH = 1200;
var GRID_SIZE;
var MIDDLE;

var $board = $('.board');
var $tileMask = $('.tile-hover-mask');
var $playButton = $('.play-button');
var $retryButton = $('.retry-button');
var $editorTiles = $('.editor-tiles');
var $levelSelect = $('#level-select');
var $scores = $('#scores');
var $emissionScore = $('#emission-score');
var $successCars = $('#success-cars');
var $totalCars = $('#total-cars');

var $lightModal = $('#light-modal');
var $lightModalNS = $('#light-modal-ns');
var $lightModalEW = $('#light-modal-ew');
var $lightModalUpdate = $('#light-modal-update');
var $lightModalCancel = $('#light-modal-cancel');
var currentModalLight;

var currentEditorTile;

var MODE;

var gameStates;

var levelTreeCoords;

function loadLevel(l) {
    console.log(level);
    level = ge.getLevel(l);
    cells = level.grid.cells;
    GRID_SIZE = cells.length;
    MIDDLE = Math.floor(GRID_SIZE / 2);

    if (l === 1) {
        levelTreeCoords = [
            [0, 3],
            [0, 4],
            [1, 3],
            [1, 4],
            [2, 3],
            [2, 4],
            [3, 3],
            [3, 4],
            [4, 3],
            [4, 4],
            [5, 3],
            [5, 4],
            [6, 3],
            [6, 4],
            [7, 3],
            [7, 4],
            [8, 3],
            [8, 4],
            [9, 3],
            [9, 4],
        ];
    } else if (l === 2) {
        levelTreeCoords = [
            [0, 1],
            [0, 2],
            [0, 3],
            [2, 2],
            [2, 3],
            [6, 6],
            [7, 7],
            [8, 7],
            [8, 9],
            [9, 9]
        ];
    } else if (l === 3) {
        levelTreeCoords = [
            [0, 1],
            [0, 2],
            [0, 3],
            [2, 2],
            [2, 3],
            [3, 6],
            [17, 5],
            [7, 7],
            [8, 7],
            [8, 9],
            [9, 9],
            [5, 12],
            [10, 12],
            [15, 15],
            [8, 18],
            [9, 19]
        ];
    } else {
        levelTreeCoords = null;
    }

    draw();
}

function tileCoordToPixelCoord(x, y) {
    var xShift = (y * -TILE_WIDTH) + CANVAS_WIDTH / 3;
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

    if (levelTreeCoords) {
        R.forEach(function(coord) {
            var pixelCoords = centeredOnTile(tileCoordToPixelCoord(coord[0], coord[1]));
            $board.append('<div class="tile tall-tree" style="left: ' + pixelCoords[0] + 'px; top: ' + pixelCoords[1] + 'px"></div>');
        }, levelTreeCoords);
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

function getCarDirection(carDirection) {
    switch (carDirection.name$) {
        case 'N':
            return 'ne';
            break;
        case 'NE':
            return 'e';
            break;
        case 'E':
            return 'se';
            break;
        case 'SE':
            return 's';
            break;
        case 'S':
            return 'sw';
            break;
        case 'SW':
            return 'w';
            break;
        case 'W':
            return 'nw';
            break;
        case 'NW':
            return 'n';
            break;
    }
}

function drawCars(lastGameState, nextGameState, percentOfNextFrame) {
    for (var i = 0; i < lastGameState.cars.length; i++) {
        var carLastFrame = lastGameState.cars[i];
        var carNextFrame = R.find(R.propEq('id', carLastFrame.id), nextGameState.cars);

        if (carNextFrame) {
            var lastPixelCoords = centeredOnTile(tileCoordToPixelCoord(carLastFrame.point.x, carLastFrame.point.y));
            var nextPixelCoords = centeredOnTile(tileCoordToPixelCoord(carNextFrame.point.x, carNextFrame.point.y));

            var pixelCoords = [
                lastPixelCoords[0] + percentOfNextFrame * (nextPixelCoords[0] - lastPixelCoords[0]),
                lastPixelCoords[1] + percentOfNextFrame * (nextPixelCoords[1] - lastPixelCoords[1]),
            ];

            var carDirection = getCarDirection(carLastFrame.direction);

            var carClass = 'car' + carLastFrame.type + '1-' + carDirection;

            $board.append('<div id="' + carLastFrame.id + '" class="item ' + carClass + '" style="left: ' + pixelCoords[0] + 'px; top: ' + pixelCoords[1] + 'px"></div>');
        }
    }
}

function drawLights(lights) {
    R.forEach(function(light) {
        var pixelCoords = centeredOnTile(tileCoordToPixelCoord(light.point.x, light.point.y));
        $board.append('<div class="item traffic-light-' + light.rightOfWay.name$ + '" style="left: ' + pixelCoords[0] + 'px; top: ' + pixelCoords[1] + 'px"></div>');
    }, lights);
}

function draw(lastGameState, nextGameState, percentOfNextFrame) {
    if (lastGameState && nextGameState) {
        clearItems();
        drawCars(lastGameState, nextGameState, percentOfNextFrame);
        drawLights(lastGameState.trafficLights);
    } else {
        clearBoard();
        drawBoardTiles();
        drawLights(level.lights);
    }
}

function updateScores(gameState) {
    $emissionScore.html(gameState.score.emissions);
    $successCars.html(gameState.score.successCars);
    $totalCars.html(gameState.score.totalCars);
}

var runStart;
function run() {
    if (MODE === 'running') {
        if (!runStart) {
            gameStates = ge.runGame(level).array;
            runStart = (new Date()).getTime();
        }
        var now = (new Date()).getTime();

        var secondsIn = (now - runStart) / 1000;
        var lastFrameIndex = Math.floor(secondsIn);
        if (lastFrameIndex < gameStates.length - 1) {
            var lastGameState = gameStates[lastFrameIndex];
            var nextGameState = gameStates[lastFrameIndex + 1];
            updateScores(lastGameState);
            draw(lastGameState, nextGameState, secondsIn - lastFrameIndex);
            requestAnimationFrame(run);
        } else {
            setMode('done');
        }
    }
}

function setMode(mode) {
    MODE = mode;

    if (MODE === 'editing') {
        $scores.hide();
        $playButton.show();
        $levelSelect.show();
        $retryButton.addClass('hidden');
        $editorTiles.show();
    } else if (MODE === 'running') {
        $scores.show();
        $playButton.hide();
        $levelSelect.hide();
        $retryButton.removeClass('hidden');
        $editorTiles.hide();
    } else {
        runStart = null;
        $retryButton.removeClass('hidden');
    }
}

setMode('editing');
loadLevel(1);

$(document).on('click', '.click-target', function(e) {
    var coords = $(e.target).parent().attr('id').split('-');

    var lightAtCoordinate = R.find(function(light) {
        return light.point.x === parseInt(coords[0], 10) && light.point.y === parseInt(coords[1], 10);
    }, level.lights);

    if (lightAtCoordinate) {
        currentModalLight = lightAtCoordinate;
        $lightModalNS.val(lightAtCoordinate.nsDurationTicks);
        $lightModalEW.val(lightAtCoordinate.ewDurationTicks);
        $lightModal.toggleClass('show');
    } else {
        if (currentEditorTile) {
            cells[coords[1]][coords[0]].type = currentEditorTile;
            draw();
        }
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
    gameStates = null;
    runStart = null;
    draw();
    setMode('editing');
});

$levelSelect.on('change', function() {
    var level = parseInt($(this).val(), 10);
    loadLevel(level);
});

var clouds = [];
function cloudSpawner() {
    if (Math.floor(Math.random() * 100) === 50 && clouds.length < 3) {
        var cloudId = (new Date()).getTime();
        var top = Math.random() * window.innerHeight;
        var scale = Math.random();
        var zIndex = Math.random() > 0.5 ? 1 : -1;
        $('body').append('<div id="' + cloudId + '" class="cloud" style="position: absolute; z-index: ' + zIndex + '; top: ' + top + 'px; transform: scale(' + scale + ')"></div>');
        var cloud = document.getElementById(cloudId);
        TweenLite.fromTo(cloud, (Math.random() * 120) + 60, {left: '-200px'}, {left: window.innerWidth + 200 + 'px', onComplete: function() {
            $('#' + cloudId).remove();
            clouds = R.reject(function(cId) { return cId === cloudId}, clouds);
        }});
        clouds.push(cloudId);
    }
}

setInterval(cloudSpawner, 30);

$lightModalUpdate.click(function(e) {
    e.preventDefault();

    currentModalLight.nsDurationTicks = parseInt($lightModalNS.val(), 10);
    currentModalLight.ewDurationTicks = parseInt($lightModalEW.val(), 10);

    console.log(currentModalLight);

    currentModalLight = null;

    $lightModal.toggleClass('show');
});

$lightModalCancel.click(function(e) {
    e.preventDefault();
    $lightModal.toggleClass('show');
});

