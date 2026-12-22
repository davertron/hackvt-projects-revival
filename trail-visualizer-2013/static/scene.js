// The 3D mountain with the trail on it. World units are kilometers: x is east, y is up, z is south,
// and the middle of the terrain is at 0, 0.

import { BANDS } from './trail-math.js';

const THREE = window.THREE;
const KM = 0.001;
const STRETCH = 1.5; // heights are drawn 1.5 times taller, so the shapes read well
const LIFT = 0.012; // keeps the trail just above the ground
const SKY = '#d9e1e4'; // same as --sky in app.css
const HIKE_DISTANCE = 4.1;
const HIKE_ANGLE = 0.5;
const LABEL = 60; // pixels a label takes above its spot, with some air
const SECONDS_PER_KM = 9.4;

const clamp = (value, low, high) => Math.min(Math.max(value, low), high);
const turnBetween = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

const TERRAIN_VERTEX = `
    attribute float height;
    attribute float edge; // 0 on the ground, 1 at the top of the cut sides, 2 at their foot
    varying float vHeight, vEdge, vAway;
    varying vec2 vUv;
    varying vec3 vPlace;
    void main() {
        vHeight = height;
        vEdge = edge;
        vUv = uv;
        vPlace = position;
        vec4 seen = modelViewMatrix * vec4(position, 1.);
        vAway = -seen.z;
        gl_Position = projectionMatrix * seen;
    }`;

// The shading picture holds sunlight in red, openness (ridge or hollow) in green, steepness in blue
const TERRAIN_FRAGMENT = `
    uniform sampler2D shading;
    uniform vec3 sky;
    uniform float haze, hazeStart;
    varying float vHeight, vEdge, vAway;
    varying vec2 vUv;
    varying vec3 vPlace;
    void main() {
        vec3 s = texture2D(shading, vUv).rgb;
        // Height in meters decides the color; ridges and sunny spots count as a little higher
        float h = vHeight + ((s.g - .5) * 420. + (s.r - .5) * 160.) * .35;
        vec3 color = mix(vec3(.66, .70, .47), vec3(.41, .52, .33), smoothstep(150., 420., h)); // fields to hardwoods
        color = mix(color, vec3(.24, .38, .29), smoothstep(520., 860., h)); // spruce and fir
        color = mix(color, vec3(.47, .50, .42), smoothstep(1080., 1200., h) * .9); // scrub
        color = mix(color, vec3(.70, .69, .65), smoothstep(1200., 1290., h)); // bare summit
        color = mix(color, vec3(.60, .59, .55), smoothstep(.62, .95, s.b) * .75); // cliffs
        color *= mix(vec3(.30, .37, .50), vec3(1.42, 1.36, 1.22), pow(s.r, 1.25));
        color *= mix(.62, 1.22, smoothstep(.2, .8, s.g));
        if (vEdge > .5) color = mix(vec3(.40, .37, .34), vec3(.45, .42, .385), step(.5, fract(vPlace.y * 3.2)));
        color = mix(color, sky, smoothstep(hazeStart, hazeStart + 7.5, vAway) * haze * .92);
        gl_FragColor = vec4(color, 1.);
    }`;

// A ribbon that keeps the same width on screen at any distance
const TRAIL_VERTEX = `
    attribute vec3 before, after, steepness;
    attribute float side, along;
    uniform vec2 halfScreen;
    uniform float width;
    varying vec3 vSteepness;
    varying float vAlong;
    vec2 onScreen(vec4 p) { return p.xy / max(p.w, .001) * halfScreen; }
    void main() {
        vSteepness = steepness;
        vAlong = along;
        mat4 view = projectionMatrix * modelViewMatrix;
        vec4 here = view * vec4(position, 1.);
        vec2 way = onScreen(view * vec4(after, 1.)) - onScreen(view * vec4(before, 1.));
        way = length(way) > 1e-4 ? normalize(way) : vec2(1., 0.);
        here.xy += vec2(-way.y, way.x) * side * width / halfScreen * here.w;
        here.z -= .0006 * here.w;
        gl_Position = here;
    }`;

const TRAIL_FRAGMENT = `
    uniform vec3 color;
    uniform float opacity, bySteepness, walked;
    varying vec3 vSteepness;
    varying float vAlong;
    void main() {
        float fade = bySteepness > .5 && vAlong > walked ? .62 : 1.;
        gl_FragColor = vec4(mix(color, vSteepness, bySteepness), opacity * fade);
    }`;

async function get(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: ${response.status}`);
    return response;
}

const loaded = new Map();
export function loadMountain(name, info) {
    if (!loaded.has(name)) {
        const picture = new Image();
        picture.src = `/static/terrain/${name}.jpg`;
        const wait = Promise.all([
            get(`/static/terrain/${name}.heights`).then((response) => response.arrayBuffer()),
            picture.decode(),
        ]).then(([buffer]) => new Mountain(name, info, new Uint16Array(buffer), picture));
        wait.catch(() => loaded.delete(name)); // so that choosing it again tries again
        loaded.set(name, wait);
    }
    return loaded.get(name);
}

class Mountain {
    constructor(name, info, decimeters, picture) {
        Object.assign(this, info, { name, decimeters, picture });
        this.width = this.columns * this.cell; // meters
        this.depth = this.rows * this.cell;
        this.low = Infinity;
        this.high = -Infinity;
        for (const height of decimeters) {
            this.low = Math.min(this.low, height / 10);
            this.high = Math.max(this.high, height / 10);
        }
        this.bearing = this.view[0] * Math.PI / 180;
        this.angle = this.view[1] * Math.PI / 180;
    }

    // Height in meters at a spot in meters from the north-west corner
    heightAt(east, south) {
        const x = clamp(east / this.cell - 0.5, 0, this.columns - 1.001);
        const y = clamp(south / this.cell - 0.5, 0, this.rows - 1.001);
        const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
        const at = (column, row) => this.decimeters[row * this.columns + column] / 10;
        return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
    }

    up(height) {
        return (height - this.low) * STRETCH * KM;
    }

    // World position of a spot on the ground, or at a height if that is above the ground
    place(east, south, height = 0) {
        const y = this.up(Math.max(height, this.heightAt(east, south)));
        return new THREE.Vector3((east - this.width / 2) * KM, y, (south - this.depth / 2) * KM);
    }

    groundUnder(point) {
        const east = point.x / KM + this.width / 2, south = point.z / KM + this.depth / 2;
        if (east < 0 || south < 0 || east > this.width || south > this.depth) return -Infinity;
        return this.up(this.heightAt(east, south));
    }

    get middle() {
        return new THREE.Vector3(0, this.up(this.high) * 0.42, 0);
    }

    geometry() {
        const { columns, rows, cell } = this;
        const position = [], height = [], uv = [], edge = [], index = [];
        const x = (i) => ((i + 0.5) * cell - this.width / 2) * KM;
        const z = (j) => ((j + 0.5) * cell - this.depth / 2) * KM;
        const heightOf = (i, j) => this.decimeters[j * columns + i] / 10;

        for (let j = 0; j < rows; j++) {
            for (let i = 0; i < columns; i++) {
                const meters = heightOf(i, j);
                position.push(x(i), this.up(meters), z(j));
                height.push(meters);
                uv.push((i + 0.5) / columns, 1 - (j + 0.5) / rows);
                edge.push(0);
                if (i < columns - 1 && j < rows - 1) {
                    const a = j * columns + i, b = a + columns;
                    index.push(a, b, a + 1, a + 1, b, b + 1);
                }
            }
        }

        // The cut sides, once around the block
        const around = [];
        for (let i = 0; i < columns; i++) around.push([i, 0]);
        for (let j = 1; j < rows; j++) around.push([columns - 1, j]);
        for (let i = columns - 2; i >= 0; i--) around.push([i, rows - 1]);
        for (let j = rows - 2; j >= 0; j--) around.push([0, j]);
        around.forEach(([i, j], k) => {
            const n = position.length / 3, meters = heightOf(i, j);
            position.push(x(i), this.up(meters), z(j), x(i), this.foot, z(j));
            height.push(meters, this.low);
            uv.push(0, 0, 0, 0);
            edge.push(1, 2);
            if (k < around.length - 1) index.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
        });

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
        geometry.setAttribute('height', new THREE.Float32BufferAttribute(height, 1));
        geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        geometry.setAttribute('edge', new THREE.Float32BufferAttribute(edge, 1));
        geometry.setIndex(index);
        return geometry;
    }

    // How far down the cut sides go
    get foot() {
        return -Math.max(this.width, this.depth) * KM * 0.035;
    }
}

export class Scene {
    // on.move(position) while playing, on.end() at the end of the trail, on.wide(yes) when the
    // view crosses between the trail and the whole mountain, on.drawn(scene) after every frame.
    // on.covered() gives the height in pixels that the menu covers at the top of the view
    constructor(canvas, on) {
        this.canvas = canvas;
        this.on = on;
        this.position = 0;
        this.hiking = false;
        this.playing = false;
        this.wide = false;
        this.room = 0; // share of the view that the menu covers at the top
        this.shift = 0; // how far down the picture is moved for that, as a share of the view; glides to room / 2

        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
        this.world = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(24, 1, 0.05, 200);

        // Where the camera is: looking at target, from a compass bearing, an angle above the horizon, and a distance
        this.target = new THREE.Vector3();
        this.bearing = 0;
        this.angle = HIKE_ANGLE;
        this.distance = 10;
        this.turned = 0; // how far the person has turned the camera away from the trail while hiking
        this.goal = {}; // values that are gliding: angle, distance, bearing

        this.haze = { value: 0 };
        this.hazeStart = { value: 0 };
        this.halfScreen = { value: new THREE.Vector2(1, 1) };
        this.walked = { value: 0 };
        this.bySteepness = { value: 0 };
        this.casing = { value: new THREE.Color('#ffffff') };

        this.listen();
        new ResizeObserver(() => this.resize()).observe(canvas.parentElement);
        requestAnimationFrame((now) => this.tick(now));
    }

    show(mountain, trail) {
        if (mountain !== this.mountain) {
            this.discard(this.ground);
            const shading = new THREE.Texture(mountain.picture);
            shading.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
            shading.needsUpdate = true;
            this.ground = new THREE.Mesh(mountain.geometry(), new THREE.ShaderMaterial({
                vertexShader: TERRAIN_VERTEX,
                fragmentShader: TERRAIN_FRAGMENT,
                side: THREE.DoubleSide,
                uniforms: { shading: { value: shading }, sky: { value: new THREE.Color(SKY) }, haze: this.haze, hazeStart: this.hazeStart },
            }));
            this.world.add(this.ground);
            this.mountain = mountain;
        }
        this.trail = trail;
        this.position = 0;
        this.playing = false;
        this.discard(this.path);
        this.path = this.drawTrail();
        this.world.add(this.path);
        this.resize();
        this.shift = this.room / 2;
        this.reset();
    }

    discard(object) {
        if (!object) return;
        this.world.remove(object);
        object.traverse((part) => {
            if (!part.geometry) return;
            part.geometry.dispose();
            if (part.material.uniforms.shading) part.material.uniforms.shading.value.dispose();
            part.material.dispose();
        });
    }

    drawTrail() {
        const { mountain, trail } = this;
        const places = trail.points.map(([east, south, height]) => {
            const place = mountain.place(east, south, height);
            place.y += LIFT;
            return place;
        });
        const values = { position: [], before: [], after: [], steepness: [], side: [], along: [] };
        const index = [], last = places.length - 1;
        places.forEach((place, i) => {
            const color = new THREE.Color(BANDS[trail.bands[i]].color).toArray();
            for (const side of [-1, 1]) {
                values.position.push(...place.toArray());
                values.before.push(...places[Math.max(0, i - 1)].toArray());
                values.after.push(...places[Math.min(last, i + 1)].toArray());
                values.steepness.push(...color);
                values.side.push(side);
                values.along.push(i / last);
            }
            if (i < last) index.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3);
        });
        const geometry = new THREE.BufferGeometry();
        for (const [name, list] of Object.entries(values)) {
            geometry.setAttribute(name, new THREE.Float32BufferAttribute(list, name === 'side' || name === 'along' ? 1 : 3));
        }
        geometry.setIndex(index);

        const orange = { value: new THREE.Color('#ff4d12') };
        const layer = (order, { color, width, opacity = 1, behind = false, bySteepness = { value: 0 } }) => {
            const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
                vertexShader: TRAIL_VERTEX,
                fragmentShader: TRAIL_FRAGMENT,
                transparent: true,
                depthTest: !behind,
                depthWrite: false,
                side: THREE.DoubleSide,
                uniforms: {
                    color, bySteepness, width: { value: width }, opacity: { value: opacity },
                    halfScreen: this.halfScreen, walked: this.walked,
                },
            }));
            mesh.renderOrder = order;
            mesh.frustumCulled = false;
            return mesh;
        };
        const group = new THREE.Group();
        group.add(
            layer(1, { color: orange, width: 1.8, opacity: 0.35, behind: true, bySteepness: this.bySteepness }), // faint where a ridge hides it
            layer(2, { color: this.casing, width: 4.6, opacity: 0.95 }),
            layer(3, { color: orange, width: 2.6, bySteepness: this.bySteepness }),
        );
        return group;
    }

    resize() {
        const box = this.canvas.parentElement;
        this.width = Math.max(2, box.clientWidth);
        this.height = Math.max(2, box.clientHeight);
        this.renderer.setSize(this.width, this.height, false);
        this.camera.aspect = this.width / this.height;
        this.room = clamp(this.on.covered() / this.height, 0, 0.5);
        this.halfScreen.value.set(this.width / 2, this.height / 2);
        if (this.mountain) this.measure();
        this.stale = true;
    }

    placeOnTrail(position) {
        const { east, south, height } = this.trail.at(position);
        const place = this.mountain.place(east, south, height);
        place.y += LIFT;
        return place;
    }

    // Work out the two distances to look from: near shows the trail, far shows the whole mountain
    measure() {
        const { mountain } = this;
        const before = this.far;
        const corners = [];
        for (const east of [0, mountain.width]) {
            for (const south of [0, mountain.depth]) {
                const top = mountain.place(east, south);
                corners.push(top, top.clone().setY(mountain.foot));
            }
        }
        this.far = this.fit([...corners, this.placeOnTrail(this.trail.top)], mountain.middle, 0.84);

        const places = Array.from({ length: 41 }, (_, i) => this.placeOnTrail(i / 40));
        this.trailMiddle = new THREE.Box3().setFromPoints(places).getCenter(new THREE.Vector3());
        this.near = Math.min(this.far * 0.92, Math.max(2.5, this.fit(places, this.trailMiddle, 0.62)));

        // Keep the same framing when the window changes size
        if (before && !this.hiking) {
            if (this.goal.distance) this.goal.distance = this.wide ? this.far : this.near;
            else this.distance *= this.far / before;
        }
    }

    // The least distance at which all the places are inside the given share of the view
    fit(places, target, share) {
        const camera = this.camera.clone(), seen = new THREE.Vector3();
        this.slide(camera, this.room / 2);
        const top = 1 - 2 * (this.room + LABEL / this.height); // a label has to fit under the menu
        const inside = (distance) => {
            this.aim(camera, target, this.mountain.bearing, this.mountain.angle, distance);
            return places.every((place) => {
                seen.copy(place).project(camera);
                return seen.z < 1 && Math.abs(seen.x) < share && Math.abs(seen.y + this.room) < share * (1 - this.room) && seen.y < top;
            });
        };
        let low = 1, high = 150;
        for (let i = 0; i < 20; i++) {
            const middle = (low + high) / 2;
            if (inside(middle)) high = middle;
            else low = middle;
        }
        return high;
    }

    slide(camera, shift) {
        camera.setViewOffset(this.width, this.height, 0, -shift * this.height, this.width, this.height);
        camera.updateProjectionMatrix();
    }

    aim(camera, target, bearing, angle, distance) {
        const flat = Math.cos(angle) * distance;
        camera.position.set(target.x + Math.sin(bearing) * flat, target.y + Math.sin(angle) * distance, target.z - Math.cos(bearing) * flat);
        const ground = this.mountain.groundUnder(camera.position);
        camera.position.y = Math.max(camera.position.y, ground + 0.12);
        camera.lookAt(target);
        camera.updateMatrixWorld();
        camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    }

    // What to look at when not hiking: slides from the trail to the whole mountain as you zoom out
    focus() {
        const share = clamp((this.distance - this.near) / (this.far - this.near), 0, 1);
        return this.trailMiddle.clone().lerp(this.mountain.middle, share);
    }

    // The bearing to stand at so that the camera looks along the trail
    behind() {
        const a = this.placeOnTrail(clamp(this.position - 0.03, 0, 1));
        const b = this.placeOnTrail(clamp(this.position + 0.16, 0, 1));
        return Math.atan2(a.x - b.x, b.z - a.z);
    }

    // Things the page can ask for

    moveTo(position) {
        this.position = clamp(position, 0, 1);
        this.stale = true;
    }

    play(yes) {
        if (yes && this.position >= 0.999) this.moveTo(0);
        this.playing = yes;
    }

    setHiking(yes) {
        this.hiking = yes;
        this.turned = 0;
        this.returning = !yes;
        this.resize(); // the menu is smaller while hiking
        this.goal = yes
            ? { angle: HIKE_ANGLE, distance: HIKE_DISTANCE }
            : { angle: this.mountain.angle, distance: this.near, bearing: this.mountain.bearing };
        this.bySteepness.value = yes ? 1 : 0;
        this.casing.value.set(yes ? '#18231f' : '#ffffff');
        this.stale = true;
    }

    setWide(yes) {
        this.goal.distance = yes ? this.far : this.near;
    }

    zoom(factor) {
        delete this.goal.distance;
        this.distance = clamp(this.distance * factor, 1.2, this.far * 1.5);
        this.stale = true;
    }

    turn(sideways, upward = 0) {
        delete this.goal.bearing;
        delete this.goal.angle;
        if (this.hiking) this.turned += sideways;
        else this.bearing += sideways;
        this.angle = clamp(this.angle + upward, 0.12, 1.5);
        this.stale = true;
    }

    reset() {
        this.goal = {};
        this.turned = 0;
        this.returning = false;
        this.angle = this.hiking ? HIKE_ANGLE : this.mountain.angle;
        this.distance = this.hiking ? HIKE_DISTANCE : this.near;
        this.bearing = this.hiking ? this.behind() : this.mountain.bearing;
        this.target.copy(this.hiking ? this.placeOnTrail(this.position) : this.focus());
        this.stale = true;
    }

    listen() {
        const { canvas } = this, fingers = new Map();
        let spread = 0;
        const apart = () => {
            const [a, b] = [...fingers.values()];
            return Math.hypot(a.x - b.x, a.y - b.y);
        };
        canvas.addEventListener('pointerdown', (event) => {
            if (!this.mountain) return;
            canvas.setPointerCapture(event.pointerId);
            fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
            spread = fingers.size === 2 ? apart() : 0;
        });
        canvas.addEventListener('pointermove', (event) => {
            const last = fingers.get(event.pointerId);
            if (!last) return;
            fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
            if (fingers.size === 1) {
                this.turn((event.clientX - last.x) * 0.006, (event.clientY - last.y) * 0.005);
            } else if (fingers.size === 2) {
                const now = apart();
                if (spread && now) this.zoom(spread / now);
                spread = now;
            }
        });
        const lift = (event) => {
            fingers.delete(event.pointerId);
            spread = 0;
        };
        canvas.addEventListener('pointerup', lift);
        canvas.addEventListener('pointercancel', lift);
        canvas.addEventListener('wheel', (event) => {
            event.preventDefault();
            if (!this.mountain) return;
            const pixels = event.deltaMode === 1 ? event.deltaY * 33 : event.deltaY; // Firefox counts in lines
            this.zoom(Math.exp(clamp(pixels, -300, 300) * 0.0012));
        }, { passive: false });
        canvas.addEventListener('keydown', (event) => {
            const step = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, 0.06], ArrowDown: [0, -0.06] }[event.key];
            if (!step || !this.mountain) return;
            event.preventDefault();
            this.turn(...step);
        });
    }

    tick(now) {
        requestAnimationFrame((next) => this.tick(next));
        const seconds = Math.min(0.1, (now - (this.lastTick || now)) / 1000);
        this.lastTick = now;
        if (!this.mountain) return;

        if (this.playing) {
            this.moveTo(this.position + seconds / (this.trail.length * KM * SECONDS_PER_KM));
            this.on.move(this.position);
            if (this.position >= 1) {
                this.playing = false;
                this.on.end();
            }
        }
        this.glide(seconds);
        if (this.stale) this.draw();
    }

    // Move everything that is on its way a bit closer to where it should be
    glide(seconds) {
        const slow = calm.matches ? 1 : 1 - Math.exp(-seconds * 2.6);
        const quick = calm.matches ? 1 : 1 - Math.exp(-seconds * 3);

        for (const name of Object.keys(this.goal)) {
            const left = name === 'bearing' ? turnBetween(this.bearing, this.goal.bearing) : this.goal[name] - this[name];
            const done = Math.abs(left) < 0.003;
            this[name] += done ? left : left * slow;
            if (done) delete this.goal[name];
            this.stale = true;
        }

        const shift = this.room / 2 - this.shift;
        if (shift) {
            this.shift = Math.abs(shift) < 0.0005 ? this.room / 2 : this.shift + shift * slow;
            this.stale = true;
        }

        // Haze gives depth up close on the trail, and clears as you zoom out to see the mountain
        const haze = this.hiking ? clamp(1 - (this.distance - HIKE_DISTANCE) / 5, 0, 1) : 0;
        if (this.haze.value !== haze) {
            const left = haze - this.haze.value;
            this.haze.value = Math.abs(left) < 0.01 ? haze : this.haze.value + left * slow;
            this.stale = true;
        }

        if (this.hiking) {
            const place = this.placeOnTrail(this.position);
            const turn = turnBetween(this.bearing, this.behind() + this.turned);
            if (Math.abs(turn) > 0.002 || this.target.distanceTo(place) > 0.002) {
                this.target.lerp(place, quick);
                this.bearing += turn * quick * 0.6;
                this.stale = true;
            }
        } else if (this.returning) {
            const focus = this.focus();
            this.target.lerp(focus, slow);
            if (this.target.distanceTo(focus) < 0.004) this.returning = false;
            this.stale = true;
        } else {
            this.target.copy(this.focus());
        }

        const wide = !this.hiking && this.distance > (this.near + this.far) / 2;
        if (wide !== this.wide) {
            this.wide = wide;
            this.on.wide(wide);
        }
    }

    draw() {
        this.stale = false;
        this.walked.value = this.position;
        this.hazeStart.value = this.distance + 0.4; // always behind the hiker
        this.slide(this.camera, this.shift);
        this.aim(this.camera, this.target, this.bearing, this.angle, this.distance);
        this.renderer.render(this.world, this.camera);
        this.on.drawn(this);
    }

    // Where a spot on the trail is on screen, in pixels; null when it is behind the camera
    onScreen(position) {
        const seen = this.placeOnTrail(position).project(this.camera);
        if (seen.z > 1) return null;
        return { x: (seen.x + 1) / 2 * this.width, y: (1 - seen.y) / 2 * this.height };
    }
}
