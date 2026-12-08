// Stage - the illustrated backdrop. Every scene plays in a top-down room drawn on a canvas, with
// its cast and the player's sprite placed for the scene. Nothing here takes input: the story moves
// by clicking through dialogue and picking choice buttons.

const STAGE_W = 20;
const STAGE_H = 12;

// Rooms are laid out in tile units on a 20x12 grid. Nobody is placed inside furniture unless it is
// `solid: false`. A furniture `mark` is where the player stands ([x, y, facing]) when a scene is
// staged at that `id`. `spots` place named characters, `freeSpots` take anyone else; `liveCast`
// rooms add each scene's speakers as they appear.
const STAGE_ROOMS = {
    office: {
        floor: ['#4a4a3c', '#46463a'], wall: '#5c5a48', wallTrim: '#2e2d24', doorX: 10,
        // Everyone but Sarah reaches the office by phone.
        liveCast: false,
        defaultCast: ['Sarah'],
        furniture: [
            { id: 'desk', kind: 'desk', x: 2, y: 2.4, w: 3.6, h: 1.4, color: '#6b5a40', mark: [3.8, 4.4, 'up'] },
            { kind: 'desk', x: 13.5, y: 2.4, w: 3.6, h: 1.4, color: '#6b5a40' },
            { kind: 'board', x: 8, y: 0.25, w: 4, h: 0.7, z: 0 },
            { id: 'speakerphone', kind: 'table', x: 8, y: 5, w: 4, h: 2, color: '#504e42', mark: [7.3, 6.1, 'right'] },
            { kind: 'coffee', x: 17.8, y: 5.4, w: 1.4, h: 1.6, color: '#3a3a34' },
            { kind: 'cabinet', x: 0.6, y: 5, w: 1, h: 3, color: '#6c6e66' },
            { id: 'couch', kind: 'couch', x: 1, y: 9.6, w: 3, h: 1, color: '#5a4038', mark: [2.5, 9.3, 'down'] },
            { kind: 'plant', x: 18.3, y: 9.6, w: 0.9, h: 0.9 }
        ],
        spots: { Sarah: [15.3, 4.6] },
        freeSpots: [],
        extras: []
    },
    bar: {
        floor: ['#3a2a1e', '#36271c'], wall: '#4a3020', wallTrim: '#1e140c', doorX: 3,
        liveCast: true,
        defaultCast: [],
        furniture: [
            { kind: 'counter', x: 2, y: 1.6, w: 12, h: 1.2, color: '#5a3a22' },
            { kind: 'tv', x: 15.5, y: 0.25, w: 2.6, h: 0.7, z: 0 },
            { kind: 'table', x: 16, y: 3.6, w: 2.6, h: 1.3, color: '#4a2e1a' },
            { id: 'booth', kind: 'table', x: 16, y: 7.4, w: 2.6, h: 1.3, color: '#4a2e1a', mark: [14.3, 8, 'right'] },
            { kind: 'table', x: 6, y: 6, w: 1.3, h: 1.3, color: '#4a2e1a' },
            { kind: 'table', x: 10, y: 8, w: 1.3, h: 1.3, color: '#4a2e1a' },
            { kind: 'jukebox', x: 0.7, y: 7.4, w: 1, h: 1.6, color: '#7a3a3a' },
            { kind: 'chair', x: 3, y: 3.2, w: 0.6, h: 0.6, solid: false },
            { kind: 'chair', x: 5.5, y: 3.2, w: 0.6, h: 0.6, solid: false },
            { kind: 'chair', x: 8, y: 3.2, w: 0.6, h: 0.6, solid: false },
            { kind: 'chair', x: 10.5, y: 3.2, w: 0.6, h: 0.6, solid: false }
        ],
        spots: { Elena: [15.4, 8], Marcus: [12, 5.4] },
        freeSpots: [[14.5, 4.6], [12, 9.6]],
        extras: [[8, 1.15, '#d8d0c0'], [3.3, 3.9, '#556070'], [10.8, 3.9, '#605048'], [6.6, 5.4, '#4a5a4a']]
    },
    conference: {
        floor: ['#33363e', '#30333a'], wall: '#454955', wallTrim: '#1c1e24', doorX: 10,
        liveCast: true,
        defaultCast: ['Facilitator', 'Industry Rep', 'Academic', 'Nonprofit Advocate'],
        furniture: [
            { kind: 'table', x: 4, y: 4.2, w: 12, h: 2.8, color: '#3b3f48' },
            { id: 'seat', kind: 'chair', x: 5.2, y: 7.25, w: 0.9, h: 0.7, color: '#8a3040', mark: [5.65, 8.25, 'up'] },
            { kind: 'chair', x: 8, y: 7.25, w: 0.9, h: 0.7, color: '#50545e' },
            { kind: 'chair', x: 11, y: 7.25, w: 0.9, h: 0.7, color: '#50545e' },
            { kind: 'chair', x: 14, y: 7.25, w: 0.9, h: 0.7, color: '#50545e' },
            { kind: 'counter', x: 15.5, y: 9.3, w: 3.5, h: 0.9, color: '#4c4f58' },
            { kind: 'board', x: 2, y: 0.25, w: 3.5, h: 0.7, z: 0 }
        ],
        spots: { Facilitator: [16.9, 5.6], 'Industry Rep': [8.4, 3.6], Academic: [11.4, 3.6],
                 'Nonprofit Advocate': [14.4, 3.6], Staffer: [4.4, 8.3], Marcus: [7, 8.3] },
        freeSpots: [[3, 5.6], [17, 8]],
        extras: [[5.4, 3.6, '#4a4e58'], [6.9, 3.6, '#4a4e58']]
    },
    thinktank: {
        floor: ['#5a564a', '#56524a'], wall: '#6a6656', wallTrim: '#2e2c24', doorX: 3,
        liveCast: true,
        defaultCast: [],
        furniture: [
            { kind: 'shelf', x: 1, y: 0.9, w: 8, h: 0.9, color: '#5a4630' },
            { kind: 'board', x: 13, y: 0.25, w: 4, h: 0.7, z: 0 },
            { id: 'priyadesk', kind: 'desk', x: 11, y: 3.4, w: 4.5, h: 1.4, color: '#6a5a44', mark: [13.2, 5.3, 'up'] },
            { kind: 'paper', x: 3, y: 5.6, w: 1, h: 1, color: '#e8e4d8' },
            { kind: 'paper', x: 6, y: 8.4, w: 1.2, h: 0.8, color: '#e8e4d8', solid: true },
            { kind: 'couch', x: 16.4, y: 8, w: 2.2, h: 1.4, color: '#4a5a58' }
        ],
        spots: { Priya: [10.2, 4.6] },
        freeSpots: [[8, 6.5]],
        extras: []
    },
    capitol: {
        floor: ['#22324a', '#203046'], wall: '#5a3524', wallTrim: '#2a180e', doorX: 10,
        liveCast: true,
        defaultCast: ['Chairman', 'Peters', 'Reese', 'Okafor', 'Boyd', 'Sarah'],
        furniture: [
            { kind: 'dais', x: 2, y: 2, w: 16, h: 1.4, color: '#5a3524' },
            { kind: 'clock', x: 1.2, y: 0.25, w: 1, h: 0.6, z: 0 },
            { kind: 'table', x: 7, y: 4.6, w: 6, h: 0.9, color: '#4a2c1e' },
            { kind: 'table', x: 15.5, y: 4.8, w: 3, h: 0.8, color: '#3a2c22' },
            { id: 'gallery', kind: 'bench', x: 2, y: 7, w: 6.5, h: 0.6, color: '#4a2c1e', mark: [3.9, 8.4, 'right'] },
            { kind: 'bench', x: 11.5, y: 7, w: 6.5, h: 0.6, color: '#4a2c1e' },
            { kind: 'bench', x: 2, y: 9.2, w: 6.5, h: 0.6, color: '#4a2c1e' },
            { kind: 'bench', x: 11.5, y: 9.2, w: 6.5, h: 0.6, color: '#4a2c1e' }
        ],
        spots: { Chairman: [10, 1.5], Peters: [7.5, 1.5], Reese: [5, 1.5], Okafor: [12.5, 1.5],
                 Boyd: [15, 1.5], Sarah: [5, 8.4], Amara: [13.2, 8.4], Kai: [15.2, 8.4],
                 Priya: [16.8, 10.5], Diane: [3, 10.5] },
        freeSpots: [[18.5, 6.2], [1.2, 6.2]],
        extras: [[3, 1.5], [4, 1.5], [6.2, 1.5], [8.8, 1.5], [11.2, 1.5], [13.8, 1.5], [16.2, 1.5], [17.2, 1.5],
                 [3.2, 6.6, '#505058'], [12.4, 6.6, '#505058'], [16.8, 6.6, '#505058']]
    },
    hallway: {
        floor: ['#6e6a62', '#6a665e'], wall: '#8a8478', wallTrim: '#3e3a34', doorX: 10, doorTop: true,
        liveCast: true,
        defaultCast: ['Torres', 'Boyd'],
        furniture: [
            { kind: 'column', x: 4, y: 3.6, w: 0.9, h: 0.9, color: '#b8b0a0' },
            { kind: 'column', x: 8, y: 3.6, w: 0.9, h: 0.9, color: '#b8b0a0' },
            { kind: 'column', x: 12, y: 3.6, w: 0.9, h: 0.9, color: '#b8b0a0' },
            { kind: 'column', x: 16, y: 3.6, w: 0.9, h: 0.9, color: '#b8b0a0' },
            { kind: 'column', x: 4, y: 7.6, w: 0.9, h: 0.9, color: '#b8b0a0' },
            { kind: 'column', x: 8, y: 7.6, w: 0.9, h: 0.9, color: '#b8b0a0' },
            { kind: 'column', x: 12, y: 7.6, w: 0.9, h: 0.9, color: '#b8b0a0' },
            { kind: 'column', x: 16, y: 7.6, w: 0.9, h: 0.9, color: '#b8b0a0' },
            { kind: 'window', x: 19.45, y: 4, w: 0.5, h: 4, z: 0 },
            { id: 'urn', kind: 'counter', x: 0.6, y: 5, w: 1.1, h: 2, color: '#5a4a3a', mark: [1.15, 4.6, 'down'] },
            { kind: 'bench', x: 5.5, y: 10.7, w: 3, h: 0.5, color: '#4a3a2c' },
            { kind: 'bench', x: 11.5, y: 10.7, w: 3, h: 0.5, color: '#4a3a2c' }
        ],
        spots: { Torres: [2.4, 6], Boyd: [18.5, 6], Sarah: [8.45, 5.0], Priya: [6, 6], Elena: [11, 5.6] },
        freeSpots: [[14.5, 5.8]],
        // Movers pace a path in the background; the press pool stands at `reporters`.
        movers: [
            { path: [[2.5, 2.5], [17.5, 2.5]], speed: 1.3, color: '#4a5060' },
            { path: [[17, 9.6], [3, 9.6]], speed: 1.1, color: '#5a4a5a' }
        ],
        reporters: [[14.5, 6.8], [6, 9], [11, 2.1]],
        // With the flag set, Elena is on stage and the press pool stands around her instead.
        interference: { flag: 'elenaRunsInterference', npc: 'Elena', reporters: [[12.2, 5.3], [10, 6.5], [12, 6.7]] },
        extras: []
    },
    apartment: {
        floor: ['#4e3e30', '#4a3b2e'], wall: '#353c4a', wallTrim: '#1a1e26', doorX: 10,
        // Sarah calls from home.
        liveCast: false,
        defaultCast: [],
        furniture: [
            { id: 'bed', kind: 'couch', x: 1, y: 1.4, w: 3.4, h: 2.6, color: '#46566c', mark: [5, 3.4, 'left'] },
            { kind: 'window', x: 7, y: 0.25, w: 3.5, h: 0.7, z: 0 },
            { kind: 'tv', x: 12, y: 0.25, w: 2.4, h: 0.7, z: 0 },
            { kind: 'counter', x: 17.4, y: 1.4, w: 2, h: 3.4, color: '#5c5a52' },
            { kind: 'table', x: 12.6, y: 5, w: 3, h: 1.6, color: '#5a4630' },
            { kind: 'chair', x: 13.6, y: 6.8, w: 0.8, h: 0.7, solid: false, color: '#4a3a28' },
            { kind: 'couch', x: 2, y: 7.4, w: 3.4, h: 1.2, color: '#6a4a3a' },
            { kind: 'shelf', x: 1, y: 10.6, w: 3, h: 0.7, color: '#5a4630' },
            { kind: 'plant', x: 18.3, y: 9.6, w: 0.9, h: 0.9 }
        ],
        spots: {},
        freeSpots: [],
        extras: [],
        // A beat after `scene` opens, the TV goes to breaking news and the phone on the couch shakes
        // under a growing stack of notifications.
        disruption: {
            scene: 'news_break',
            phone: [3.7, 7.75],
            notes: ['Sarah: CALL ME', 'Capitol Gazette: BREAKING - hospital AI agent incident',
                    'Sarah: missed call (3)', 'coalition-list: 23 new messages', 'Webb: comment tonight?']
        }
    },
    mall: {
        floor: ['#18241e', '#16221c'], wall: null, wallTrim: null,
        // Everyone who speaks at the Mall does it by phone.
        liveCast: false,
        defaultCast: [],
        path: { y: 7.4, h: 1.4, color: '#3a3a36' },
        furniture: [
            { id: 'pool', kind: 'water', x: 4, y: 4.4, w: 11, h: 2.2, color: '#1c2d4a', mark: [9.5, 7.1, 'up'] },
            { kind: 'obelisk', x: 17, y: 4.6, w: 1.2, h: 1.6, color: '#c8c4b8' },
            { kind: 'bench', x: 6, y: 9.4, w: 2, h: 0.5, color: '#3a3028' },
            { kind: 'bench', x: 11.5, y: 9.4, w: 2, h: 0.5, color: '#3a3028' },
            { kind: 'tree', x: 1.6, y: 1.6, w: 1, h: 1 }, { kind: 'tree', x: 4.8, y: 1.4, w: 1, h: 1 },
            { kind: 'tree', x: 8, y: 1.6, w: 1, h: 1 }, { kind: 'tree', x: 11.2, y: 1.4, w: 1, h: 1 },
            { kind: 'tree', x: 14.4, y: 1.6, w: 1, h: 1 }, { kind: 'tree', x: 17.6, y: 1.4, w: 1, h: 1 },
            { kind: 'tree', x: 3, y: 10.6, w: 1, h: 1 }, { kind: 'tree', x: 16.5, y: 10.4, w: 1, h: 1 }
        ],
        spots: {},
        freeSpots: [],
        extras: []
    }
};


const BACKGROUND_TO_ROOM = {
    'bg-office': 'office', 'bg-coalition': 'office', 'bg-bar': 'bar', 'bg-conference': 'conference',
    'bg-thinktank': 'thinktank', 'bg-capitol': 'capitol', 'bg-mall': 'mall', 'bg-apartment': 'apartment'
};

// Scenes that play in a room other than their background's: the recess keeps the committee-room
// location string but happens in the hallway.
const SCENE_ROOMS = {
    recess_lobby: 'hallway', whip_boyd_intro: 'hallway', whip_boyd_choice: 'hallway',
    boyd_flipped: 'hallway', boyd_noncommittal: 'hallway', boyd_backfire: 'hallway',
    boyd_skipped: 'hallway'
};

// Where the player stands for a scene: beside a character ('Name') or at a furniture mark
// ('obj:id'). Unlisted scenes stand beside their first speaker on stage, else at the room's first
// furniture mark. A listed scene re-stages the room when its mark differs from the current one.
const SCENE_MARKS = {
    intro: 'obj:desk',
    the_filibuster: 'Elena',
    stakeholder_meeting: 'obj:seat',
    coalition_call_intro: 'obj:speakerphone',
    inbox_triage: 'obj:desk',
    testimony_prep: 'obj:desk',
    think_tank: 'Priya',
    aftermath_priya: 'obj:desk',
    news_break: 'obj:bed',
    news_fast: 'Sarah',
    news_slow: 'Sarah',
    act2_morning: 'Sarah',
    act2_mindscale: 'Sarah',
    elena_burned: 'obj:couch',
    markup_hearing_open: 'Sarah',
    markup_hearing_recess_choice: 'Sarah',
    recess_lobby: 'Torres',
    whip_boyd_intro: 'Sarah',
    whip_boyd_choice: 'Sarah',
    boyd_flipped: 'Boyd',
    boyd_noncommittal: 'Boyd',
    boyd_backfire: 'Boyd',
    boyd_skipped: 'Sarah',
    markup_hearing_vote: 'Sarah',
    climax: 'obj:pool'
};

const OFFSTAGE_SPEAKERS = ['Narrator', 'You', 'Phone'];

const DISPLAY_NAMES = {
    Okafor: 'Rep. Okafor', Boyd: 'Rep. Boyd', Reese: 'Rep. Reese', Peters: 'Rep. Peters', Chen: 'Rep. Chen',
    Torres: 'Rep. Torres'
};

const NAME_COLORS = { Torres: '#7880a0' };

const CAST_COLORS = {
    'speaker-sarah': '#c49de0', 'speaker-elena': '#f0a830', 'speaker-priya': '#40c4b0',
    'speaker-amara': '#e07080', 'speaker-kai': '#60a8e0', 'speaker-diane': '#70c070',
    'speaker-marcus': '#d8a838', 'speaker-boyd': '#d05050', 'speaker-okafor': '#9a86f0',
    'speaker-official': '#7880a0', 'speaker-minor': '#70705f', 'speaker-character': '#e94560'
};

function getRoomKey(scene) {
    return SCENE_ROOMS[scene.id] || BACKGROUND_TO_ROOM[scene.background] || 'office';
}

function sceneSpeakersOnStage(scene) {
    const names = [];
    for (const line of scene.dialogue || []) {
        const s = line.speaker;
        if (!s || OFFSTAGE_SPEAKERS.includes(s) || s.startsWith('Voice') || names.includes(s)) continue;
        names.push(s);
    }
    return names;
}

// Pure: can a sprite stand at (x, y) — inside the walls and clear of solid furniture?
function isOpenFloor(room, x, y) {
    if (x - 0.28 < 0.5 || x + 0.28 > STAGE_W - 0.5 || y - 0.2 < 1 || y + 0.2 > STAGE_H - 0.5) return false;
    return !room.furniture.some(f => f.solid !== false &&
        x + 0.28 > f.x && x - 0.28 < f.x + f.w && y + 0.2 > f.y && y - 0.2 < f.y + f.h);
}

// Pure: where each cast member stands, { name: [x, y] }. Named spots first, then free spots in
// cast order; anyone left over stays off stage. Appending to the cast never moves the others.
function placeCast(room, cast) {
    const free = [...room.freeSpots];
    const placed = {};
    for (const name of cast) {
        const pos = room.spots[name] || free.shift();
        if (pos) placed[name] = pos;
    }
    return placed;
}

// Pure: how a scene is staged. `priorCast` is who is already on stage when the room and location
// carry over. Returns { roomKey, cast, mark, player: [x, y, facing], interference, disrupt }.
function getStagePlan(sceneId, scene, flags = {}, priorCast = []) {
    const roomKey = getRoomKey(scene);
    const room = STAGE_ROOMS[roomKey];
    const cast = [...priorCast];
    const add = (name) => { if (!cast.includes(name)) cast.push(name); };
    room.defaultCast.forEach(add);
    if (room.liveCast) sceneSpeakersOnStage(scene).forEach(add);
    const interference = !!(room.interference && flags[room.interference.flag]);
    if (interference) add(room.interference.npc);

    let mark = SCENE_MARKS[sceneId];
    if (!mark) {
        const spots = placeCast(room, cast);
        mark = sceneSpeakersOnStage(scene).find(s => spots[s]) || 'obj:' + room.furniture.find(f => f.mark).id;
    }

    let player;
    if (mark.startsWith('obj:')) {
        player = room.furniture.find(f => f.id === mark.slice(4)).mark;
    } else {
        // Beside the character, facing them: on their left unless something is in the way.
        add(mark);
        const spots = placeCast(room, cast);
        const [x, y] = spots[mark];
        const clear = (px) => isOpenFloor(room, px, y) &&
            !Object.values(spots).some(([ox, oy]) => Math.hypot(ox - px, oy - y) < 0.9);
        player = clear(x - 1.1) ? [x - 1.1, y, 'right'] : [x + 1.1, y, 'left'];
    }

    const disrupt = !!(room.disruption && room.disruption.scene === sceneId);
    return { roomKey, cast, mark, player, interference, disrupt };
}

function hashString(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return Math.abs(h);
}

const SKIN_TONES = ['#f1c9a5', '#e0ac85', '#c68863', '#9c6a48', '#704a32', '#f5d6bc'];
const HAIR_COLORS = ['#2a1e16', '#5a3a20', '#141414', '#8a6a3a', '#b0b0a8', '#6a2a1a'];

class Stage {
    constructor() {
        this.canvas = document.getElementById('stage-canvas');
        this.ctx = this.canvas.getContext('2d');

        this.roomKey = null;
        this.location = null;
        this.mark = null;      // where the player stands, as a SCENE_MARKS string
        this.room = null;
        this.cast = [];        // named characters on stage, in arrival order
        this.npcs = [];
        this.player = null;
        this.disruption = null;  // { t0 } once the room's disruption is scheduled
        this.time = 0;
        this.lastFrame = 0;
        this.rafId = null;

        window.addEventListener('resize', () => this.resize());
        this.resize();
    }

    resize() {
        const dpr = window.devicePixelRatio || 1;
        const w = window.innerWidth, h = window.innerHeight;
        this.canvas.width = w * dpr;
        this.canvas.height = h * dpr;
        this.canvas.style.width = w + 'px';
        this.canvas.style.height = h + 'px';
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.viewW = w;
        this.viewH = h;
    }

    sameSet(scene) {
        return getRoomKey(scene) === this.roomKey && scene.location === this.location;
    }

    // A new room or location re-stages, and so does a scene listed at a different mark.
    needsRestage(scene) {
        if (!this.sameSet(scene)) return true;
        const mark = SCENE_MARKS[scene.id];
        return !!mark && mark !== this.mark;
    }

    // Build the room for a scene; within the same room and location, whoever is on stage stays.
    // Returns how long (ms) the dialogue should wait for the room's opening beat.
    setScene(scene, flags = {}) {
        const plan = getStagePlan(scene.id, scene, flags, this.sameSet(scene) ? this.cast : []);
        this.roomKey = plan.roomKey;
        this.location = scene.location;
        this.mark = plan.mark;
        this.room = STAGE_ROOMS[plan.roomKey];
        this.cast = plan.cast;
        this.setTimeOfDay(scene.location || '');

        this.npcs = Object.entries(placeCast(this.room, this.cast)).map(([name, pos]) => this.makeNpc(name, pos));
        this.room.extras.forEach(([x, y, color]) => {
            this.npcs.push(this.makePerson(`extra-${x}-${y}`, x, y, color || '#5a5c66', null));
        });
        (this.room.movers || []).forEach((m, i) => {
            const npc = this.makePerson(`mover-${i}`, m.path[0][0], m.path[0][1], m.color, null);
            Object.assign(npc, { path: m.path, leg: 1, speed: m.speed, moving: true });
            this.npcs.push(npc);
        });
        const guard = this.room.interference;
        (this.room.reporters || []).forEach(([x, y], i) => {
            const [rx, ry] = plan.interference ? guard.reporters[i] : [x, y];
            const npc = this.makePerson(`reporter-${i}`, rx, ry, '#a08a50', null);
            npc.reporter = true;
            if (plan.interference) npc.facing = rx > this.room.spots[guard.npc][0] ? 'left' : 'right';
            this.npcs.push(npc);
        });

        const [px, py, facing] = plan.player;
        this.player = this.makePerson('You', px, py, '#6cb4e0', null);
        this.player.facing = facing;
        this.player.skin = '#e8b890';
        this.player.hair = '#3a2818';
        const partner = this.npcs.find(n => n.name === plan.mark);
        if (partner) partner.facing = facing === 'right' ? 'left' : 'right';

        this.disruption = plan.disrupt ? { t0: this.time + 1 } : null;
        this.canvas.classList.add('visible');
        this.startLoop();
        return plan.disrupt ? 2000 : 0;
    }

    // Same staging, new scene: bring in any newly arrived speakers.
    syncCast(scene) {
        if (!this.room || !this.room.liveCast) return;
        for (const name of sceneSpeakersOnStage(scene)) {
            if (this.cast.includes(name)) continue;
            this.cast.push(name);
            const pos = placeCast(this.room, this.cast)[name];
            if (pos) this.npcs.push(this.makeNpc(name, pos));
        }
    }

    makeNpc(name, [x, y]) {
        const color = NAME_COLORS[name] || CAST_COLORS[getSpeakerClass(name)] || '#e94560';
        const npc = this.makePerson(name, x, y, color, DISPLAY_NAMES[name] || name);
        npc.facing = y < 3 ? 'down' : 'left';
        return npc;
    }

    makePerson(name, x, y, body, label) {
        const h = hashString(name);
        return {
            name, x, y, body, label,
            skin: SKIN_TONES[h % SKIN_TONES.length],
            hair: HAIR_COLORS[(h >> 3) % HAIR_COLORS.length],
            facing: 'down', phase: 0, moving: false
        };
    }

    setTimeOfDay(location) {
        if (/Night|11:47 PM/.test(location)) this.timeOfDay = 'night';
        else if (/Evening/.test(location)) this.timeOfDay = 'dusk';
        else if (/Early Morning/.test(location)) this.timeOfDay = 'dawn';
        else this.timeOfDay = 'day';
    }

    disrupted() {
        return !!this.disruption && this.time >= this.disruption.t0;
    }

    hide() {
        this.roomKey = null;
        this.location = null;
        this.mark = null;
        this.cast = [];
        this.canvas.classList.remove('visible');
        if (this.rafId) cancelAnimationFrame(this.rafId);
        this.rafId = null;
    }

    fadeOut() {
        this.canvas.classList.remove('visible');
    }

    startLoop() {
        if (this.rafId) return;
        this.lastFrame = performance.now();
        const tick = (now) => {
            const dt = Math.min((now - this.lastFrame) / 1000, 0.05);
            this.lastFrame = now;
            this.time += dt;
            this.updateMovers(dt);
            this.render();
            this.rafId = requestAnimationFrame(tick);
        };
        this.rafId = requestAnimationFrame(tick);
    }

    // Background figures pace their path end to end.
    updateMovers(dt) {
        for (const n of this.npcs) {
            if (!n.path) continue;
            const [tx, ty] = n.path[n.leg];
            const dx = tx - n.x, dy = ty - n.y, dist = Math.hypot(dx, dy);
            if (dist < 0.05) {
                n.leg = (n.leg + 1) % n.path.length;
                continue;
            }
            const len = Math.min(n.speed * dt, dist);
            n.x += (dx / dist) * len;
            n.y += (dy / dist) * len;
            n.phase += dt * 9;
            n.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        }
    }

    render() {
        const ctx = this.ctx;
        const T = Math.floor(Math.min(this.viewW / STAGE_W, this.viewH / STAGE_H));
        const ox = Math.floor((this.viewW - T * STAGE_W) / 2);
        const oy = Math.floor((this.viewH - T * STAGE_H) / 2);

        ctx.fillStyle = '#121410';
        ctx.fillRect(0, 0, this.viewW, this.viewH);
        ctx.save();
        ctx.translate(ox, oy);
        const since = this.disrupted() ? this.time - this.disruption.t0 : -1;
        if (since >= 0 && since < 0.7) ctx.translate((Math.random() - 0.5) * T * 0.3, (Math.random() - 0.5) * T * 0.3);

        this.drawFloor(ctx, T);

        // Depth-sort furniture and people by their bottom edge.
        const drawables = [];
        for (const f of this.room.furniture) {
            const flat = f.z === 0 || f.kind === 'water' || f.kind === 'paper';
            drawables.push({ y: flat ? -1 : f.y + f.h, draw: () => this.drawFurniture(ctx, T, f) });
        }
        for (const n of this.npcs) drawables.push({ y: n.y, draw: () => this.drawPerson(ctx, T, n) });
        drawables.push({ y: this.player.y, draw: () => this.drawPerson(ctx, T, this.player) });
        drawables.sort((a, b) => a.y - b.y).forEach(d => d.draw());

        this.drawTint(ctx, T);
        if (since >= 0) this.drawDisruption(ctx, T, since);
        ctx.restore();
    }

    drawFloor(ctx, T) {
        const r = this.room;
        for (let y = 0; y < STAGE_H; y++) {
            for (let x = 0; x < STAGE_W; x++) {
                ctx.fillStyle = r.floor[(x + y) % 2];
                ctx.fillRect(x * T, y * T, T, T);
            }
        }
        if (r.path) {
            ctx.fillStyle = r.path.color;
            ctx.fillRect(0, r.path.y * T, STAGE_W * T, r.path.h * T);
        }
        if (r.wall) {
            ctx.fillStyle = r.wall;
            ctx.fillRect(0, 0, STAGE_W * T, T);
            ctx.fillStyle = r.wallTrim;
            ctx.fillRect(0, T - T * 0.12, STAGE_W * T, T * 0.12);
            ctx.fillRect(0, 0, T * 0.5, STAGE_H * T);
            ctx.fillRect((STAGE_W - 0.5) * T, 0, T * 0.5, STAGE_H * T);
            ctx.fillRect(0, (STAGE_H - 0.5) * T, STAGE_W * T, T * 0.5);
            ctx.fillStyle = '#6a5038';
            if (r.doorTop) ctx.fillRect((r.doorX - 1) * T, T * 0.15, 2 * T, T * 0.85);
            else ctx.fillRect((r.doorX - 1) * T, (STAGE_H - 0.5) * T, 2 * T, T * 0.5);
        } else {
            // Outdoors: stars along the top edge
            ctx.fillStyle = 'rgba(255,255,240,0.5)';
            for (let i = 0; i < 40; i++) {
                const sx = (hashString('s' + i) % 1000) / 1000 * STAGE_W;
                const sy = (hashString('t' + i) % 1000) / 1000 * 0.9;
                ctx.fillRect(sx * T, sy * T, 2, 2);
            }
        }
    }

    shade(hex, amt) {
        const n = parseInt(hex.slice(1), 16);
        const c = (v) => Math.max(0, Math.min(255, v + amt));
        return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
    }

    drawFurniture(ctx, T, f) {
        const x = f.x * T, y = f.y * T, w = f.w * T, h = f.h * T;
        const color = f.color || '#555555';
        switch (f.kind) {
            case 'board':
                ctx.fillStyle = '#d8d8d0'; ctx.fillRect(x, y, w, h);
                ctx.strokeStyle = '#888'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
                ctx.fillStyle = '#c03040';
                for (let i = 0; i < 3; i++) ctx.fillRect(x + w * 0.1, y + h * (0.2 + i * 0.25), w * (0.5 - i * 0.1), 2);
                return;
            case 'window':
                ctx.fillStyle = '#9ab8d0'; ctx.fillRect(x, y, w, h);
                ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + 2, y + 4, w * 0.3, h - 8);
                return;
            case 'tv':
                ctx.fillStyle = '#111'; ctx.fillRect(x, y, w, h);
                if (this.disrupted()) {
                    ctx.fillStyle = Math.sin(this.time * 9) > 0 ? '#c8202c' : '#8a1018';
                    ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
                    ctx.fillStyle = '#fff'; ctx.fillRect(x + 6, y + h * 0.55, w - 12, 3);
                    ctx.font = `bold ${Math.max(8, Math.floor(T * 0.22))}px "Segoe UI", sans-serif`;
                    ctx.textAlign = 'center'; ctx.fillText('BREAKING', x + w / 2, y + h * 0.45);
                } else {
                    ctx.fillStyle = '#2a4a6a'; ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
                }
                return;
            case 'clock':
                ctx.fillStyle = '#e8e0c8'; ctx.beginPath();
                ctx.arc(x + w / 2, y + h / 2, h / 2, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.beginPath();
                ctx.moveTo(x + w / 2, y + h / 2); ctx.lineTo(x + w / 2, y + h * 0.15);
                ctx.moveTo(x + w / 2, y + h / 2); ctx.lineTo(x + w * 0.7, y + h / 2); ctx.stroke();
                return;
            case 'water': {
                ctx.fillStyle = color; ctx.fillRect(x, y, w, h);
                ctx.strokeStyle = '#8a8a80'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
                ctx.fillStyle = 'rgba(200,220,255,0.18)';
                for (let i = 0; i < 6; i++) {
                    const sx = x + ((i * 0.17 + this.time * 0.03) % 1) * w;
                    ctx.fillRect(sx, y + h * (0.2 + (i % 3) * 0.25), T * 0.6, 2);
                }
                return;
            }
            case 'paper':
                ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + 3, y + 3, w, h);
                ctx.fillStyle = color; ctx.fillRect(x, y, w, h);
                ctx.fillStyle = '#b0aca0'; ctx.fillRect(x + 2, y + h * 0.3, w - 4, 1); ctx.fillRect(x + 2, y + h * 0.6, w - 4, 1);
                return;
            case 'plant':
            case 'tree': {
                const cx = x + w / 2, cy = y + h / 2;
                ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath();
                ctx.ellipse(cx, y + h, w * 0.5, h * 0.2, 0, 0, Math.PI * 2); ctx.fill();
                if (f.kind === 'plant') { ctx.fillStyle = '#7a4a2a'; ctx.fillRect(cx - w * 0.25, cy, w * 0.5, h * 0.5); }
                else { ctx.fillStyle = '#4a3420'; ctx.fillRect(cx - w * 0.1, cy, w * 0.2, h * 0.5); }
                ctx.fillStyle = f.kind === 'plant' ? '#3a6a3a' : '#1e3a24';
                ctx.beginPath(); ctx.arc(cx, cy - h * 0.2, w * (f.kind === 'tree' ? 0.75 : 0.5), 0, Math.PI * 2); ctx.fill();
                return;
            }
            case 'obelisk': {
                ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x - T * 0.2, y + h - 4, w + T * 0.4, 6);
                const top = y - T * 3.4;
                ctx.fillStyle = color; ctx.beginPath();
                ctx.moveTo(x, y + h); ctx.lineTo(x + w * 0.15, top + T * 0.5); ctx.lineTo(x + w / 2, top);
                ctx.lineTo(x + w * 0.85, top + T * 0.5); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
                ctx.fillStyle = 'rgba(255,240,200,0.15)'; ctx.fillRect(x + w * 0.2, top + T * 0.6, w * 0.25, y + h - top - T * 0.6);
                ctx.fillStyle = '#d03030'; ctx.fillRect(x + w * 0.4, top + T * 0.6, 3, 3);
                return;
            }
        }

        // Generic block: front face plus a raised, lighter top face.
        const z = (f.z !== undefined ? f.z : (f.kind === 'column' ? 1.6 : 0.35)) * T;
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x + 2, y + 4, w, h);
        ctx.fillStyle = this.shade(color, -25); ctx.fillRect(x, y + h - z, w, z);
        ctx.fillStyle = color; ctx.fillRect(x, y - z, w, h);
        ctx.fillStyle = this.shade(color, 25); ctx.fillRect(x, y - z, w, 2);

        if (f.kind === 'desk') {
            ctx.fillStyle = '#1a1a1a'; ctx.fillRect(x + w * 0.55, y - z + h * 0.1, w * 0.3, h * 0.35);
            ctx.fillStyle = '#5a8ab0'; ctx.fillRect(x + w * 0.57, y - z + h * 0.13, w * 0.26, h * 0.27);
            ctx.fillStyle = '#ecebe2'; ctx.fillRect(x + w * 0.1, y - z + h * 0.25, w * 0.3, h * 0.4);
        } else if (f.kind === 'shelf') {
            const colors = ['#8a3a30', '#2a4a6a', '#6a6a30', '#3a5a3a', '#7a5a8a'];
            for (let i = 0; i < f.w * 5; i++) {
                ctx.fillStyle = colors[i % colors.length];
                ctx.fillRect(x + i * T / 5 + 1, y - z + 2, T / 5 - 2, h - 4);
            }
        } else if (f.kind === 'coffee') {
            ctx.fillStyle = '#c0c0b8'; ctx.fillRect(x + w * 0.25, y - z + h * 0.15, w * 0.5, h * 0.4);
            ctx.fillStyle = 'rgba(255,255,255,0.25)';
            const puff = (this.time * 0.6) % 1;
            ctx.fillRect(x + w * 0.45, y - z - puff * T * 0.5, 3, 3);
        } else if (f.id === 'speakerphone') {
            ctx.fillStyle = '#1e1e1e'; ctx.beginPath();
            ctx.ellipse(x + w / 2, y - z + h / 2, T * 0.4, T * 0.25, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#40d040'; ctx.fillRect(x + w / 2 - 2, y - z + h / 2 - 2, 4, 4);
        } else if (f.kind === 'dais') {
            ctx.fillStyle = '#e8e0c8';
            for (let i = 0; i < 13; i++) ctx.fillRect(x + (i + 0.3) * w / 13, y - z + h * 0.6, w / 26, h * 0.18);
        } else if (f.kind === 'jukebox') {
            const hue = Math.floor(this.time * 60) % 360;
            ctx.fillStyle = `hsla(${hue},70%,60%,0.6)`; ctx.fillRect(x + w * 0.2, y - z + h * 0.2, w * 0.6, h * 0.3);
        }
    }

    drawPerson(ctx, T, p) {
        const x = p.x * T, y = p.y * T;
        const bob = p.moving ? Math.sin(p.phase) * T * 0.04 : 0;
        const legSwing = p.moving ? Math.sin(p.phase) * T * 0.08 : 0;

        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath(); ctx.ellipse(x, y, T * 0.3, T * 0.12, 0, 0, Math.PI * 2); ctx.fill();

        // Legs
        ctx.fillStyle = '#22242a';
        ctx.fillRect(x - T * 0.15, y - T * 0.28 + legSwing, T * 0.12, T * 0.28 - legSwing);
        ctx.fillRect(x + T * 0.03, y - T * 0.28 - legSwing, T * 0.12, T * 0.28 + legSwing);
        // Body
        ctx.fillStyle = p.body;
        ctx.fillRect(x - T * 0.24, y - T * 0.72 + bob, T * 0.48, T * 0.46);
        ctx.fillStyle = this.shade(p.body.startsWith('#') ? p.body : '#777777', -30);
        ctx.fillRect(x - T * 0.24, y - T * 0.3 + bob, T * 0.48, T * 0.04);
        // Head
        const hy = y - T * 0.9 + bob;
        ctx.fillStyle = p.skin;
        ctx.beginPath(); ctx.arc(x, hy, T * 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = p.hair;
        ctx.beginPath();
        if (p.facing === 'up') ctx.arc(x, hy, T * 0.21, 0, Math.PI * 2);
        else ctx.arc(x, hy - T * 0.05, T * 0.2, Math.PI, Math.PI * 2);
        ctx.fill();
        // Eyes
        if (p.facing !== 'up') {
            ctx.fillStyle = '#111';
            const shift = p.facing === 'left' ? -T * 0.07 : p.facing === 'right' ? T * 0.07 : 0;
            if (p.facing === 'down') {
                ctx.fillRect(x - T * 0.08, hy, 2, 3);
                ctx.fillRect(x + T * 0.06, hy, 2, 3);
            } else {
                ctx.fillRect(x + shift, hy, 2, 3);
            }
        }
        if (p.reporter) {
            ctx.fillStyle = '#f0f0e8';
            ctx.fillRect(x + T * 0.16, y - T * 0.6 + bob, T * 0.16, T * 0.2);
        }
        // Name tag
        if (p.label) {
            ctx.font = `${Math.max(10, Math.floor(T * 0.28))}px "Segoe UI", sans-serif`;
            ctx.textAlign = 'center';
            const tw = ctx.measureText(p.label).width + 8;
            ctx.fillStyle = 'rgba(0,0,0,0.55)';
            ctx.fillRect(x - tw / 2, hy - T * 0.62, tw, T * 0.34);
            ctx.fillStyle = p.body;
            ctx.fillText(p.label, x, hy - T * 0.37);
        }
    }

    // A red flash and the TV's glow, then the phone shaking on the couch under a growing stack of
    // notifications (one every 0.45s).
    drawDisruption(ctx, T, since) {
        const cfg = this.room.disruption || {};
        const flash = since < 1.2 ? 0.45 * (1 - since / 1.2) : 0;
        ctx.fillStyle = `rgba(200,30,40,${Math.max(flash, 0.07 + 0.04 * Math.sin(this.time * 4))})`;
        ctx.fillRect(0, 0, STAGE_W * T, STAGE_H * T);
        const tv = this.room.furniture.find(f => f.kind === 'tv');
        if (tv) {
            const cx = (tv.x + tv.w / 2) * T, cy = (tv.y + tv.h) * T;
            const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, T * 6);
            glow.addColorStop(0, `rgba(220,40,50,${0.22 + 0.1 * Math.sin(this.time * 9)})`);
            glow.addColorStop(1, 'rgba(220,40,50,0)');
            ctx.fillStyle = glow;
            ctx.fillRect(cx - T * 6, cy - T, T * 12, T * 7);
        }
        if (!cfg.phone) return;
        const [px, py] = cfg.phone;
        const jx = Math.sin(this.time * 60) * T * 0.04;
        ctx.fillStyle = '#111'; ctx.fillRect((px - 0.18) * T + jx, (py - 0.28) * T, T * 0.36, T * 0.56);
        ctx.fillStyle = '#e8f0ff'; ctx.fillRect((px - 0.13) * T + jx, (py - 0.22) * T, T * 0.26, T * 0.42);
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
        for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.arc(px * T + jx, py * T, T * (0.38 + 0.06 * Math.sin(this.time * 20)), side > 0 ? -0.6 : Math.PI - 0.6, side > 0 ? 0.6 : Math.PI + 0.6);
            ctx.stroke();
        }
        const shown = Math.min(cfg.notes.length, Math.floor(since / 0.45) + 1);
        ctx.font = `${Math.max(10, Math.floor(T * 0.24))}px "Segoe UI", sans-serif`;
        ctx.textAlign = 'left';
        for (let i = 0; i < shown; i++) {
            const text = cfg.notes[shown - 1 - i];
            const bx = (px - 0.4) * T, by = (py - 1.1 - i * 0.62) * T;
            const bw = ctx.measureText(text).width + T * 0.4;
            ctx.fillStyle = 'rgba(245,245,240,0.93)'; ctx.fillRect(bx, by - T * 0.42, bw, T * 0.5);
            ctx.fillStyle = '#c8202c'; ctx.fillRect(bx, by - T * 0.42, T * 0.08, T * 0.5);
            ctx.fillStyle = '#1a1a1a'; ctx.fillText(text, bx + T * 0.2, by - T * 0.09);
        }
    }

    drawTint(ctx, T) {
        const tints = { night: 'rgba(10,15,40,0.35)', dusk: 'rgba(60,30,20,0.18)', dawn: 'rgba(40,40,70,0.15)' };
        const tint = this.room.wall === null ? null : tints[this.timeOfDay];
        if (!tint) return;
        ctx.fillStyle = tint;
        ctx.fillRect(0, 0, STAGE_W * T, STAGE_H * T);
    }
}
