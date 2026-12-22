import { BANDS, FEET, Trail } from './trail-math.js';
import { Scene, loadMountain } from './scene.js';

const $ = (id) => document.getElementById(id);
const whole = (value) => Math.round(value).toLocaleString('en-US');
const tens = (value) => whole(Math.round(value / 10) * 10); // the data isn't good to the foot

const view = $('view'), message = $('message'), slider = $('position');
const pins = { start: $('pin-start'), top: $('pin-top'), hiker: $('hiker') };
const compass = document.querySelector('#compass svg');

let scene, mountains, trails, trail;

function say(text) {
    message.textContent = text;
    message.hidden = !text;
}

function put(element, spot) {
    element.hidden = !spot;
    if (spot) element.style.transform = `translate(${spot.x.toFixed(1)}px, ${spot.y.toFixed(1)}px)`;
}

// Runs after every frame, to keep the labels on their spots
function placeLabels() {
    if (scene.trail !== trail) return; // the next mountain is still loading
    const start = scene.onScreen(0), top = scene.onScreen(trail.top);
    const crowded = start && top && Math.abs(start.x - top.x) < 150 && Math.abs(start.y - top.y) < 90;
    const underHiker = scene.hiking && scene.position < 0.06;
    put(pins.start, crowded || underHiker ? null : start);
    put(pins.top, top);
    put(pins.hiker, scene.onScreen(scene.position));
    compass.style.transform = `rotate(${180 - scene.bearing * 180 / Math.PI}deg)`;
}

// Everything that depends on where you are along the trail
function showPosition(position) {
    const here = trail.at(position);
    slider.value = Math.round(position * 1000);
    slider.setAttribute('aria-valuetext', `Mile ${(here.walked / 1609.34).toFixed(1)}, ${tens(here.height * FEET)} feet`);
    $('ahead').style.left = `${position * 100}%`;
    $('n-elevation').textContent = tens(here.height * FEET);
    $('n-walked').textContent = (here.walked / 1609.34).toFixed(1);
    $('n-left').textContent = tens(here.climbLeft * FEET);
    $('n-grade').textContent = `${Math.round(Math.abs(here.grade) * 100)}%`;
    $('n-direction').textContent = here.grade > 0.02 ? 'uphill' : here.grade < -0.02 ? 'downhill' : 'level';
}

function showButtons() {
    const { hiking, playing, position, wide } = scene;
    document.body.classList.toggle('hiking', hiking);
    document.body.classList.toggle('playing', playing);
    $('hike').lastElementChild.textContent = !hiking ? 'Hike this trail' : playing ? 'Rest' : position === 0 ? 'Start hiking' : position >= 0.999 ? 'Hike it again' : 'Keep hiking';
    $('step-back').textContent = hiking ? 'Leave the trail' : wide ? 'Closer on the trail' : 'Whole mountain';
}

function drawProfile() {
    const { line, area, stretches } = trail.profile();
    const paths = scene.hiking
        ? stretches.map(({ path, color }) => `<path d="${path}" fill="${color}"/>`)
        : [`<path class="area" d="${area}"/>`, `<path class="line" d="${line}"/>`];
    document.querySelector('#profile svg').innerHTML = paths.join('');
}

function drawMenu() {
    const areas = [...new Set(trails.map((each) => each.area))];
    $('area').replaceChildren(...areas.map((area) => new Option(area, area, false, area === trail.area)));
    $('trails').replaceChildren(...trails.filter((each) => each.area === trail.area).map((each) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = each.name;
        button.setAttribute('aria-pressed', each === trail);
        button.addEventListener('click', () => choose(each));
        return button;
    }));
    $('trails').querySelector('[aria-pressed="true"]').scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

async function choose(next) {
    const refocus = $('trails').contains(document.activeElement);
    trail = next;
    history.replaceState(null, '', `#${trail.id}`);
    drawMenu();
    if (refocus) $('trails').querySelector('[aria-pressed="true"]').focus();

    const hours = Math.floor(trail.minutes / 60), minutes = String(trail.minutes % 60).padStart(2, '0');
    document.querySelector('h1').textContent = trail.name;
    document.title = `${trail.name} - Take a Hike`;
    $('summary').textContent = `${trail.miles.toFixed(1)} ${trail.shape === 'loop' ? 'mile' : 'miles'} ${trail.shape}, ${tens(trail.climb * FEET)} ft of climbing, about ${hours}\u00a0h\u00a0${minutes}\u00a0min`;
    $('n-length').textContent = `of ${trail.miles.toFixed(1)} mi`;
    pins.start.querySelector('b').textContent = `${tens(trail.points[0][2] * FEET)} ft`;
    pins.top.querySelector('b').textContent = `${tens(trail.highest * FEET)} ft`;

    // Stop until the new mountain is here
    scene.play(false);
    setReady(false);
    const slow = setTimeout(() => say('Loading the mountain'), 250);
    try {
        const mountain = await loadMountain(trail.mountain, mountains[trail.mountain]);
        if (trail !== next) return; // another trail was picked meanwhile
        scene.show(mountain, trail);
        say('');
        setReady(true);
        drawProfile();
        showPosition(0);
        showButtons();
    } catch (error) {
        console.error(error);
        if (trail === next) say('This mountain could not be loaded. Pick the trail again to retry.');
    } finally {
        clearTimeout(slow);
    }
}

function setReady(yes) {
    for (const control of [$('hike'), $('step-back'), slider, ...document.querySelectorAll('.buttons button')]) control.disabled = !yes;
    if (yes) return;
    for (const pin of Object.values(pins)) pin.hidden = true;
}

function setHiking(yes) {
    document.body.classList.toggle('hiking', yes); // first, because the scene makes room for the menu
    scene.play(yes);
    scene.setHiking(yes);
    drawProfile();
    showButtons();
}

function connect() {
    $('hike').addEventListener('click', () => {
        if (!scene.hiking) return setHiking(true);
        scene.play(!scene.playing);
        showButtons();
    });
    $('step-back').addEventListener('click', () => {
        if (scene.hiking) setHiking(false);
        else scene.setWide(!scene.wide);
    });
    slider.addEventListener('input', () => {
        scene.moveTo(slider.value / 1000);
        showPosition(scene.position);
        showButtons();
    });
    $('zoom-in').addEventListener('click', () => scene.zoom(0.8));
    $('zoom-out').addEventListener('click', () => scene.zoom(1.25));
    $('reset').addEventListener('click', () => scene.reset());
    $('area').addEventListener('change', (event) => choose(trails.find((each) => each.area === event.target.value)));
    window.addEventListener('hashchange', () => {
        const next = trails.find((each) => each.id === location.hash.slice(1));
        if (next && next !== trail) choose(next);
    });
    $('legend').innerHTML = BANDS.map(({ color, label }) => `<li><i style="background: ${color}"></i>${label}</li>`).join('');
}

async function start() {
    setReady(false);
    try {
        scene = new Scene($('scene'), {
            move: showPosition,
            end: showButtons,
            wide: showButtons,
            drawn: placeLabels,
            covered: () => document.querySelector('nav').getBoundingClientRect().bottom,
        });
    } catch (error) {
        console.error(error);
        say('This browser could not start 3D graphics.');
        return;
    }
    try {
        const data = await (await fetch('/static/terrain/trails.json')).json();
        mountains = data.mountains;
        trails = data.trails.map((each) => new Trail(each));
    } catch (error) {
        console.error(error);
        say('The trails could not be loaded. Reload the page to retry.');
        return;
    }
    connect();
    choose(trails.find((each) => each.id === location.hash.slice(1)) || trails[0]);
}

start();
