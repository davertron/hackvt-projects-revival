// A trail's numbers: where you are along it, how steep it is, and its elevation profile.
// Points are [east, south, height] in meters from the north-west corner of the mountain's
// terrain, evenly spaced along the trail. Positions along the trail run from 0 to 1.

export const FEET = 3.28084;
const MILE = 1609.34;

// Steepness bands, used for the trail line, the profile and the legend
export const BANDS = [
    { below: 0.1, color: '#4fb4e6', label: 'Under 10%' },
    { below: 0.2, color: '#f6d32d', label: '10 to 20%' },
    { below: 0.3, color: '#f7901e', label: '20 to 30%' },
    { below: Infinity, color: '#e0281f', label: 'Over 30%' },
];

const bandOf = (grade) => BANDS.findIndex((band) => Math.abs(grade) < band.below);
const mix = (a, b, t) => a + (b - a) * t;

export class Trail {
    constructor(data) {
        Object.assign(this, data);
        const heights = this.points.map((point) => point[2]);
        const last = heights.length - 1;
        const step = this.length / last;

        this.climbed = [0]; // meters climbed on the way to each point
        for (let i = 1; i <= last; i++) {
            this.climbed[i] = this.climbed[i - 1] + Math.max(0, heights[i] - heights[i - 1]);
        }

        // Steepness over about 120 m, so single GPS points don't matter
        const reach = Math.max(1, Math.round(60 / step));
        this.grades = heights.map((_, i) => {
            const from = Math.max(0, i - reach);
            const to = Math.min(last, i + reach);
            return (heights[to] - heights[from]) / ((to - from) * step);
        });
        this.bands = this.grades.map(bandOf);

        this.lowest = Math.min(...heights);
        this.highest = Math.max(...heights);
        this.top = heights.indexOf(this.highest) / last;
        this.climb = this.climbed[last];
    }

    at(position) {
        const place = Math.min(Math.max(position, 0), 1) * (this.points.length - 1);
        const i = Math.min(Math.floor(place), this.points.length - 2);
        const t = place - i;
        const [east, south, height] = this.points[i].map((value, axis) => mix(value, this.points[i + 1][axis], t));
        return {
            east, south, height,
            walked: position * this.length,
            climbLeft: this.climb - mix(this.climbed[i], this.climbed[i + 1], t),
            grade: mix(this.grades[i], this.grades[i + 1], t),
        };
    }

    get miles() {
        return this.length / MILE;
    }

    // The usual rule of thumb: 30 minutes a mile, plus 30 minutes per 1,000 ft of climbing
    get minutes() {
        return Math.round((this.miles * 30 + this.climb * FEET / 1000 * 30) / 5) * 5;
    }

    // SVG paths in a 1000 by 100 box: the whole outline, and one shape per stretch of equal steepness
    profile() {
        const last = this.points.length - 1;
        // A nearly flat trail should look nearly flat
        const range = Math.max(this.highest - this.lowest, 100);
        const spot = (i) => `${(i / last * 1000).toFixed(1)} ${(96 - (this.points[i][2] - this.lowest) / range * 92).toFixed(1)}`;
        const run = (from, to) => Array.from({ length: to - from + 1 }, (_, k) => spot(from + k)).join('L');
        const shape = (from, to) => `M${(from / last * 1000).toFixed(1)} 100L${run(from, to)}L${(to / last * 1000).toFixed(1)} 100Z`;

        const stretches = [];
        let start = 0;
        for (let i = 1; i <= last; i++) {
            if (i === last || this.bands[i] !== this.bands[start]) {
                stretches.push({ path: shape(start, i), color: BANDS[this.bands[start]].color });
                start = i;
            }
        }
        return { line: 'M' + run(0, last), area: shape(0, last), stretches };
    }
}
