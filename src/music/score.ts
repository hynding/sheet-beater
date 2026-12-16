import type { Clef, Duration } from './difficulty';
import { DURATION_BEATS, isFlagged, isRest, isTriplet, type ClefChange, type NoteSpec, type Prompt, type PromptEvent, type ScoreLayout, type ScoreVoice } from './generator';
import { keyAccidental, type KeyName } from './keys';
import { diatonicIndex, parseNoteName, spellingFromDiatonic, spellingToMidi, type Accidental } from './notes';

/**
 * A compact text notation for scores:
 *   "C4/q [E4,G4]/8 r/8r | D4/h"  -> bars separated by '|', events by spaces,
 *   a note name or bracketed chord (or r for a rest) followed by /duration.
 * Note names give the sounding pitch (F#4, Bb3, B#3); the written accidental
 * is worked out from the key signature and what came earlier in the bar.
 *
 * Extras for full piano scores:
 *   C5/16~          a tie into the next event of the same voice
 *   a & b           two voices on one staff within a bar (stems up, stems down)
 *   s/8             an invisible rest, to line a second voice up
 *   @bass @treble   draw what follows in this bar on that staff
 *   8va ... loco    what follows in this bar is written an octave lower under an 8va bracket
 *   C4/8t E4/qt     triplets: three eighths (or a quarter and an eighth) in the time of one beat
 *   clef:bass       the hand's staff changes clef here, until the next clef: (it carries over bar lines)
 */
export interface PiecePart {
  treble: string;
  bass: string;
  /** Key signature, when it differs from the piece's. */
  key?: KeyName;
  /** The right hand plays an octave above the written notes ("repeat 8va"). */
  ottava?: boolean;
  /** Repeat signs before the first bar and after the last. */
  repeatStart?: boolean;
  repeatEnd?: boolean;
  /** These bars are a first or second ending. */
  volta?: 1 | 2;
}

export interface PieceDefinition {
  id: string;
  title: string;
  composer: string;
  description: string;
  key: KeyName;
  /** How to name the key when the signature's relative minor is meant, e.g. "C sharp minor". */
  keyLabel?: string;
  timeSignature: [number, number];
  /** Quarter notes per minute. */
  tempo: number;
  /** 2/2 written with the alla breve sign. */
  cutTime?: boolean;
  /** Where the music comes from, and its licence if it has one. */
  source?: string;
  /** A short piece is one pair of hands; a longer one lists its parts in the order they are played. */
  treble?: string;
  bass?: string;
  parts?: PiecePart[];
}

export interface Bar {
  /** Main voice of each hand. */
  treble: PromptEvent[];
  bass: PromptEvent[];
  /** Second voice of a hand, where the music has one. */
  treble2?: PromptEvent[];
  bass2?: PromptEvent[];
  key: KeyName;
  repeatStart?: boolean;
  repeatEnd?: boolean;
  volta?: 1 | 2;
  /** Clefs of a staff through this bar, where they are not simply its own. */
  clefs?: Partial<Record<Clef, ClefChange[]>>;
}

export interface Piece extends Omit<PieceDefinition, 'treble' | 'bass' | 'parts'> {
  bars: Bar[];
  /** Length of one bar in quarter-note beats. */
  barBeats: number;
  /** The first bar that has triplets, or -1: print marks the "3" there and leaves the rest understood. */
  firstTriplets: number;
  /** Where the staves sit in every bar. Nearly all are the same height, so the notes keep their size. */
  layouts: ScoreLayout[];
}

/** Everything that starts at one moment, across both hands. */
export interface Step {
  index: number;
  bar: number;
  /** Quarter-note beats from the start of the bar. */
  beatInBar: number;
  /** Quarter-note beats from the start of the piece. */
  beat: number;
  treble: NoteSpec[];
  bass: NoteSpec[];
  /** Each note struck here with its own length in beats, ties included. */
  notes: Array<{ midi: number; beats: number; hand: Clef }>;
  /** Beats until the next step (or the end of the piece). */
  gap: number;
}

const SLOTS = ['treble', 'treble2', 'bass', 'bass2'] as const;
type Slot = (typeof SLOTS)[number];
const SPACER: Partial<Record<string, Duration>> = { w: 'wr', h: 'hr', q: 'qr', '8': '8r', '16': '16r', '32': '32r', qt: 'qtr', '8t': '8tr' };
/** Positions are kept on a fine grid, so that a triplet and a plain note meant for the same moment get the same number. */
const GRID = 96;
const onGrid = (beat: number) => Math.round(beat * GRID) / GRID;

function handOf(slot: Slot): Clef {
  return slot === 'treble' || slot === 'treble2' ? 'treble' : 'bass';
}

/** The voices of a bar in drawing order: right hand first, main voice before second. */
export function barVoices(bar: Bar): ScoreVoice[] {
  const voices: ScoreVoice[] = [];
  for (const slot of SLOTS) {
    const events = bar[slot];
    if (events) voices.push({ hand: handOf(slot), events });
  }
  return voices;
}

export function barBeatsOf(timeSignature: [number, number]): number {
  return (timeSignature[0] * 4) / timeSignature[1];
}

function parseEvents(text: string, hand: Clef, bar: string): { events: PromptEvent[]; clefs: ClefChange[] } {
  let beat = 0;
  let staff: Clef = hand;
  let ottava = false;
  const events: PromptEvent[] = [];
  const clefs: ClefChange[] = [];
  for (const token of text.trim().split(/\s+/)) {
    if (token === 'clef:treble' || token === 'clef:bass') {
      clefs.push({ beat, clef: token.slice(5) as Clef });
      continue;
    }
    if (token === '@treble' || token === '@bass') {
      staff = token.slice(1) as Clef;
      continue;
    }
    if (token === '8va' || token === 'loco') {
      ottava = token === '8va';
      continue;
    }
    const m = /^(\[[^\]]+\]|[A-Ga-g](?:##|bb|[#bn])?-?\d|r|s)\/(\w+)(~?)$/.exec(token);
    if (!m) throw new Error(`Bad token "${token}" in bar "${bar}"`);
    const spacer = m[1] === 's';
    const duration = (spacer ? SPACER[m[2]] : m[2]) as Duration;
    if (!duration || !(duration in DURATION_BEATS)) throw new Error(`Bad duration "${m[2]}" in "${token}"`);
    const rest = m[1] === 'r' || spacer;
    if (rest && !isRest(duration)) throw new Error(`Rest "${token}" needs an r duration`);
    if (rest && m[3]) throw new Error(`A rest cannot be tied: "${token}"`);
    const names = rest ? [] : m[1].startsWith('[') ? m[1].slice(1, -1).split(',') : [m[1]];
    const notes = names.map((name) => noteFromName(name.trim()));
    const event: PromptEvent = { notes, duration, beat, rest };
    if (m[3]) event.tie = true;
    if (spacer) event.hidden = true;
    if (!spacer && staff !== hand) event.staff = staff;
    if (!rest && ottava) event.ottava = true;
    events.push(event);
    beat = onGrid(beat + DURATION_BEATS[duration]);
  }
  return { events, clefs };
}

function parseHand(text: string, hand: Clef, key: KeyName): Array<{ main: PromptEvent[]; second?: PromptEvent[]; clefs: ClefChange[] }> {
  return text
    .split('|')
    .map((bar) => bar.trim())
    .filter((bar) => bar.length > 0)
    .map((bar) => {
      const voices = bar.split('&');
      if (voices.length > 2) throw new Error(`More than two voices in bar "${bar}"`);
      const main = parseEvents(voices[0], hand, bar);
      const second = voices.length === 2 ? parseEvents(voices[1], hand, bar) : null;
      writeAccidentals(second ? [main.events, second.events] : [main.events], hand, key);
      const clefs = [...main.clefs, ...(second?.clefs ?? [])].sort((a, b) => a.beat - b.beat);
      return second ? { main: main.events, second: second.events, clefs } : { main: main.events, clefs };
    });
}

/** A note as named, carrying the accidental it sounds with until writeAccidentals decides what is printed. */
function noteFromName(name: string): NoteSpec {
  const { index, accidental } = parseNoteName(name.replace(/^([a-g])/, (c) => c.toUpperCase()));
  const spelling = spellingFromDiatonic(index);
  const sounding: Accidental = accidental === 'n' ? '' : accidental;
  return { ...spelling, accidental: sounding, midi: spellingToMidi({ ...spelling, accidental: sounding }), index };
}

/**
 * Works out the accidental printed on each note of one hand's bar. A sign
 * holds for its line or space on that staff to the end of the bar, for both
 * voices, so the second voice does not repeat what the first has just shown.
 */
function writeAccidentals(voices: PromptEvent[][], hand: Clef, key: KeyName): void {
  const state = new Map<string, Accidental>();
  const inOrder = voices.flatMap((events, voice) => events.map((event) => ({ event, voice }))).sort((a, b) => a.event.beat - b.event.beat || a.voice - b.voice);
  for (const { event } of inOrder) {
    const staff = event.staff ?? hand;
    event.notes = event.notes.map((note) => {
      const place = `${staff}:${note.index}`;
      const sounding = note.accidental;
      const inForce = state.get(place) ?? keyAccidental(key, note.letter);
      state.set(place, sounding);
      return { ...note, accidental: sounding === inForce ? '' : sounding === '' ? 'n' : sounding };
    });
  }
}

/** Moves the right hand up an octave and marks it to be written where it was. */
function raiseOctave(events: PromptEvent[]): PromptEvent[] {
  return events.map((e) => (e.rest ? e : { ...e, ottava: true, notes: e.notes.map((n) => ({ ...n, octave: n.octave + 1, midi: n.midi + 12, index: n.index + 7 })) }));
}

/** Marks the pitches that each tie carries into the next event, across bar lines too. */
function resolveTies(bars: Bar[]): void {
  for (const slot of SLOTS) {
    let carried: number[] = [];
    for (const bar of bars) {
      const events = bar[slot];
      if (!events) {
        carried = [];
        continue;
      }
      for (const e of events) {
        if (e.rest) {
          carried = [];
          continue;
        }
        const held = e.notes.map((n) => n.midi).filter((m) => carried.includes(m));
        if (held.length) e.held = held;
        carried = e.tie ? e.notes.map((n) => n.midi) : [];
      }
    }
  }
}

export function parsePiece(def: PieceDefinition): Piece {
  const parts: PiecePart[] = def.parts ?? (def.treble !== undefined && def.bass !== undefined ? [{ treble: def.treble, bass: def.bass }] : []);
  if (parts.length === 0) throw new Error(`${def.title}: no music`);
  const barBeats = barBeatsOf(def.timeSignature);
  const bars: Bar[] = [];
  // The clef each staff is showing; a change stays in force until the next one, across bars and parts.
  const showing: Record<Clef, Clef> = { treble: 'treble', bass: 'bass' };
  for (const part of parts) {
    const key = part.key ?? def.key;
    const treble = parseHand(part.treble, 'treble', key);
    const bass = parseHand(part.bass, 'bass', key);
    if (treble.length !== bass.length) throw new Error(`${def.title}: treble has ${treble.length} bars, bass has ${bass.length}`);
    treble.forEach((t, i) => {
      const number = bars.length + 1;
      const bar: Bar = { treble: t.main, bass: bass[i].main, key };
      if (t.second) bar.treble2 = t.second;
      if (bass[i].second) bar.bass2 = bass[i].second;
      for (const slot of SLOTS) {
        const events = bar[slot];
        if (!events) continue;
        const total = events.reduce((s, e) => s + DURATION_BEATS[e.duration], 0);
        if (Math.abs(total - barBeats) > 1e-9) throw new Error(`${def.title}: ${slot} bar ${number} has ${total} beats, expected ${barBeats}`);
      }
      if (part.ottava) {
        bar.treble = raiseOctave(bar.treble);
        if (bar.treble2) bar.treble2 = raiseOctave(bar.treble2);
      }
      if (part.repeatStart && i === 0) bar.repeatStart = true;
      if (part.repeatEnd && i === treble.length - 1) bar.repeatEnd = true;
      if (part.volta) bar.volta = part.volta;
      for (const [hand, changes] of [['treble', t.clefs], ['bass', bass[i].clefs]] as const) {
        if (showing[hand] === hand && changes.length === 0) continue;
        const through: ClefChange[] = [{ beat: 0, clef: showing[hand] }];
        for (const change of changes) {
          if (change.beat === 0) through[0] = change;
          else through.push(change);
          showing[hand] = change.clef;
        }
        (bar.clefs ??= {})[hand] = through;
      }
      if (bar.clefs) {
        for (const slot of SLOTS) {
          for (const e of bar[slot] ?? []) {
            const staff = e.staff ?? handOf(slot);
            const clef = [...(bar.clefs[staff] ?? [])].reverse().find((c) => c.beat <= e.beat + 1e-9)?.clef ?? staff;
            if (clef !== staff) e.clef = clef;
          }
        }
      }
      bars.push(bar);
    });
  }
  resolveTies(bars);
  const { treble: _t, bass: _b, parts: _p, ...rest } = def;
  void _t;
  void _b;
  void _p;
  const firstTriplets = bars.findIndex((bar) => barVoices(bar).some((v) => v.events.some((e) => isTriplet(e.duration) && !e.hidden)));
  return { ...rest, bars, barBeats, firstTriplets, layouts: scoreLayouts(bars, def.timeSignature, firstTriplets) };
}

const STAFF_EDGES: Record<Clef, { top: number; bottom: number }> = {
  treble: { top: diatonicIndex('F', 5), bottom: diatonicIndex('E', 4) },
  bass: { top: diatonicIndex('A', 3), bottom: diatonicIndex('G', 2) },
};
/** Staff spaces from the middle of a note head to the far end of its stem, and to the edge of a head with no stem that way. */
const STEM_SPACES = 3.5;
/** A beam is thick, may slope, and doubles for sixteenths, so beamed stems reach a little further. */
const BEAM_SPACES = 4;
/** A third beam makes the stems under it that much longer. */
const THIRD_BEAM_SPACES = 0.75;
/** The "3" over a triplet stands this far beyond its beam. */
const TRIPLET_MARK_SPACES = 2;
/** ...and at least this far outside the staff. */
const TRIPLET_MARK_CLEAR = 3.25;
const HEAD_SPACES = 1;
/** The engraver draws "8va" and its dashed line this far above the height it is given: where the ink starts and ends. */
const OTTAVA_INK = { from: 2, to: 3.5 };
/** At most this share of a piece's bars may be drawn smaller than the rest. */
const TALL_BARS = 0.05;
/** The staves should hold one position for about this many bars at a time, on average. */
const CALM_BARS = 12;
type Room = Pick<ScoreLayout, 'above' | 'gap' | 'below'>;
const MARGIN_SPACES = 0.5;
/** The least room kept around the staves: the clefs, the brace and some air. */
const MIN_LAYOUT: ScoreLayout = { above: 2.5, gap: 5, below: 2 };

/**
 * Stem direction for every event of every voice. Where two voices are on the
 * same staff at the same moment, the earlier voice is stemmed up and the later
 * one down; anywhere else the engraver is free to choose (null).
 */
export function stemPlan(voices: ScoreVoice[]): Array<Array<'up' | 'down' | null>> {
  const spans = voices.map((v) => v.events.map((e) => ({ staff: e.staff ?? v.hand, from: e.beat, to: e.beat + DURATION_BEATS[e.duration], drawn: !e.hidden })));
  return spans.map((own, vi) =>
    own.map((span) => {
      if (!span.drawn) return null;
      for (let other = 0; other < spans.length; other++) {
        if (other === vi) continue;
        if (spans[other].some((o) => o.drawn && o.staff === span.staff && o.from < span.to - 1e-9 && o.to > span.from + 1e-9)) return vi < other ? 'up' : 'down';
      }
      return null;
    }),
  );
}

/** How far the ink of one bar reaches beyond the staves, in staff spaces. */
interface Extent {
  above: number;
  trebleBelow: number;
  bassAbove: number;
  below: number;
  /** The same as `above`, for the notes under an 8va bracket only; null where the bar has none. */
  ottavaAbove: number | null;
}

/**
 * Works out which way every stem will point, the way the engraver does (a lone
 * note by its place on the staff, a beamed group by its average), and from
 * that how far the bar reaches above, between and below the staves.
 */
function barExtent(bar: Bar, groupBeats: number, tripletMarks: boolean): Extent {
  const voices = barVoices(bar);
  const plan = stemPlan(voices);
  const extent: Extent = { above: 0, trebleBelow: 0, bassAbove: 0, below: 0, ottavaAbove: null };
  const reach = (staff: Clef, clef: Clef, index: number, up: number, down: number, ottava: boolean) => {
    const { top, bottom } = STAFF_EDGES[clef];
    const above = (index - top) / 2 + up;
    const below = (bottom - index) / 2 + down;
    if (staff === 'treble') {
      extent.above = Math.max(extent.above, above);
      extent.trebleBelow = Math.max(extent.trebleBelow, below);
      if (ottava) extent.ottavaAbove = Math.max(extent.ottavaAbove ?? -Infinity, above);
    } else {
      extent.bassAbove = Math.max(extent.bassAbove, above);
      extent.below = Math.max(extent.below, below);
    }
  };
  type Item = { staff: Clef; clef: Clef; indexes: number[]; forced: 'up' | 'down' | null; ottava: boolean; stemmed: boolean; fine: boolean; triplet: boolean };
  const middle = (g: Item) => (STAFF_EDGES[g.clef].top + STAFF_EDGES[g.clef].bottom) / 2;
  const settle = (group: Item[]) => {
    if (group.length === 0) return;
    const crossing = group.some((g) => g.staff !== group[0].staff);
    const forced = group.find((g) => g.forced)?.forced ?? null;
    // Free stems go up when the notes sit below the middle line on balance, as the engraver decides it.
    const lean = group.reduce((sum, g) => sum + g.indexes.reduce((s, i) => s + i - middle(g), 0), 0);
    const lone = group.length === 1 ? group[0] : null;
    const loneLean = lone ? (lone.indexes[0] + lone.indexes[lone.indexes.length - 1]) / 2 - middle(lone) : 0;
    for (const g of group) {
      const up = crossing ? g.staff === 'bass' : forced ? forced === 'up' : lone ? loneLean < 0 : lean < 0;
      // A beam sits a stem's length beyond the outermost note of its group, so every note under it reaches that far.
      const same = group.filter((o) => o.staff === g.staff && o.clef === g.clef).flatMap((o) => o.indexes);
      const high = Math.max(...same);
      const low = Math.min(...same);
      for (const index of g.indexes) reach(g.staff, g.clef, index, HEAD_SPACES, HEAD_SPACES, g.ottava);
      const stem = (lone ? STEM_SPACES : BEAM_SPACES) + (group.some((o) => o.fine) ? THIRD_BEAM_SPACES : 0) + (tripletMarks && group.some((o) => o.triplet) ? TRIPLET_MARK_SPACES : 0);
      if (g.stemmed) reach(g.staff, g.clef, up ? high : low, up ? stem : HEAD_SPACES, up ? HEAD_SPACES : stem, g.ottava);
      // The "3" never sits inside the staff, however low the beam is.
      if (tripletMarks && g.triplet) {
        const side = g.staff === 'treble' ? (up ? 'above' : 'trebleBelow') : up ? 'bassAbove' : 'below';
        extent[side] = Math.max(extent[side], TRIPLET_MARK_CLEAR);
      }
    }
  };
  voices.forEach((voice, vi) => {
    let group: Item[] = [];
    let groupAt = -1;
    voice.events.forEach((e, ei) => {
      const beamable = !e.rest && !e.hidden && isFlagged(e.duration);
      const at = Math.floor(e.beat / groupBeats + 1e-9);
      if (!beamable || at !== groupAt) {
        settle(group);
        group = [];
        groupAt = at;
      }
      if (e.rest || e.hidden) return;
      const staff = e.staff ?? voice.hand;
      const item: Item = {
        staff,
        clef: e.clef ?? staff,
        indexes: e.notes.map((n) => n.index - (e.ottava ? 7 : 0)).sort((a, b) => a - b),
        forced: plan[vi][ei],
        ottava: !!e.ottava,
        stemmed: !e.duration.startsWith('w'),
        fine: e.duration.startsWith('32'),
        triplet: isTriplet(e.duration),
      };
      if (beamable) group.push(item);
      else settle([item]);
    });
    settle(group);
  });
  return extent;
}

/**
 * Where the staves sit in every bar. Each bar gets the room its own notes,
 * stems and brackets need, and the piece gets one height that nearly every bar
 * fits, so the notes are drawn as large as that allows and keep their size.
 * The staves hold their position for as many bars in a row as can share one,
 * and move only when the music reaches further up or down than it allows.
 */
function scoreLayouts(bars: Bar[], timeSignature: [number, number], firstTriplets: number): ScoreLayout[] {
  const groupBeats = timeSignature[1] === 8 ? 1.5 : 1;
  const extents = bars.map((bar, i) => barExtent(bar, groupBeats, i === firstTriplets));
  // An ending bracket keeps one height for all of its bars.
  const volta: Array<number | undefined> = bars.map(() => undefined);
  for (let i = 0; i < bars.length; ) {
    let j = i;
    while (j < bars.length && bars[j].volta === bars[i].volta) j++;
    if (bars[i].volta) {
      const lift = Math.max(3, ...extents.slice(i, j).map((x) => x.above + MARGIN_SPACES));
      for (let k = i; k < j; k++) volta[k] = lift;
    }
    i = j;
  }
  const needs = extents.map((x, i) => {
    // The bracket clears the notes under it, and the staff itself by a space and a half.
    const ottava = x.ottavaAbove !== null ? Math.max(1.5, x.ottavaAbove + 0.75) - OTTAVA_INK.from : undefined;
    return {
      above: Math.max(MIN_LAYOUT.above, x.above + MARGIN_SPACES, volta[i] !== undefined ? volta[i]! + MARGIN_SPACES : 0, ottava !== undefined ? ottava + OTTAVA_INK.to : 0),
      gap: Math.max(MIN_LAYOUT.gap, x.trebleBelow + x.bassAbove + MARGIN_SPACES),
      below: Math.max(MIN_LAYOUT.below, x.below + MARGIN_SPACES),
      volta: volta[i],
      ottava,
    };
  });
  const height = (r: Room) => r.above + r.gap + r.below;
  // Bars in a row that can share one staff position within a given height.
  const runsWithin = (total: number) => {
    const runs: Array<{ from: number; to: number; room: Room }> = [];
    for (let i = 0; i < needs.length; ) {
      const room: Room = { above: needs[i].above, gap: needs[i].gap, below: needs[i].below };
      let j = i + 1;
      for (; j < needs.length; j++) {
        const wider = { above: Math.max(room.above, needs[j].above), gap: Math.max(room.gap, needs[j].gap), below: Math.max(room.below, needs[j].below) };
        if (height(wider) > total) break;
        Object.assign(room, wider);
      }
      runs.push({ from: i, to: j, room });
      i = j;
    }
    return runs;
  };
  // A very few bars reach much further than the rest (one deep bass note, say). Sizing the whole piece
  // for them would shrink every bar, so those few are drawn a little smaller instead. Beyond that, the
  // height grows until the staves can hold still for a good many bars at a time: staves that hop up
  // and down from bar to bar are harder to follow than slightly smaller notes.
  const heights = needs.map(height).sort((a, b) => b - a);
  const calmEnough = Math.ceil(needs.length / CALM_BARS);
  // The height at which every bar shares one position: there is nothing to gain beyond it.
  const still = Math.max(...needs.map((n) => n.above)) + Math.max(...needs.map((n) => n.gap)) + Math.max(...needs.map((n) => n.below));
  let total = heights[Math.floor(needs.length * TALL_BARS)];
  let runs = runsWithin(total);
  while (runs.length > calmEnough && total < still) {
    total = Math.min(still, total + 0.5);
    runs = runsWithin(total);
  }
  // Each run sits as close as it can to where the one before it sat.
  const layouts: ScoreLayout[] = [];
  let last: { above: number; gap: number } | null = null;
  for (const { from, to, room } of runs) {
    const spare = Math.max(0, total - height(room));
    const above: number = last ? Math.min(Math.max(last.above, room.above), room.above + spare) : room.above + spare / 2;
    const gap: number = last ? Math.min(Math.max(last.above + last.gap - above, room.gap), room.gap + spare - (above - room.above)) : room.gap;
    const below = Math.max(room.below, total - above - gap);
    for (let k = from; k < to; k++) {
      const n = needs[k];
      layouts.push({ above, gap, below, ...(n.volta !== undefined ? { volta: n.volta } : {}), ...(n.ottava !== undefined ? { ottava: n.ottava } : {}) });
    }
    last = { above, gap };
  }
  return layouts;
}

/** The bar as a prompt the Staff component can draw: both hands, every voice. */
export function barPrompt(piece: Piece, bar: number): Prompt {
  const b = piece.bars[bar];
  return {
    id: bar,
    mode: 'rhythm',
    clef: 'treble',
    key: b.key,
    timeSignature: piece.timeSignature,
    events: b.treble,
    score: {
      voices: barVoices(b),
      layout: piece.layouts[bar],
      clefs: b.clefs,
      cutTime: piece.cutTime,
      tripletMarks: bar === piece.firstTriplets ? 1 : 0,
      repeatStart: b.repeatStart,
      repeatEnd: b.repeatEnd,
      volta: b.volta,
      final: bar === piece.bars.length - 1,
    },
  };
}

/**
 * Flattens the piece into steps ordered by onset, merging both hands. A tied
 * note is struck once and lasts through everything it is tied to.
 */
export function buildTimeline(piece: Piece): Step[] {
  const byBeat = new Map<number, Step>();
  for (const slot of SLOTS) {
    const hand = handOf(slot);
    let open = new Map<number, Step['notes'][number]>();
    piece.bars.forEach((bar, barIndex) => {
      const events = bar[slot];
      if (!events) {
        open = new Map();
        return;
      }
      for (const e of events) {
        if (e.rest) {
          open = new Map();
          continue;
        }
        const length = DURATION_BEATS[e.duration];
        const next = new Map<number, Step['notes'][number]>();
        for (const n of e.notes) {
          const carried = open.get(n.midi);
          if (carried) {
            carried.beats += length;
            if (e.tie) next.set(n.midi, carried);
            continue;
          }
          const beat = barIndex * piece.barBeats + e.beat;
          const key = Math.round(beat * 1000);
          const step = byBeat.get(key) ?? { index: 0, bar: barIndex, beatInBar: e.beat, beat, treble: [], bass: [], notes: [], gap: 0 };
          byBeat.set(key, step);
          // The same key written in two voices of one hand is struck once, for the longer of the two.
          let sounding = step.notes.find((s) => s.midi === n.midi && s.hand === hand);
          if (sounding) sounding.beats = Math.max(sounding.beats, length);
          else {
            sounding = { midi: n.midi, beats: length, hand };
            step.notes.push(sounding);
            step[hand].push(n);
          }
          if (e.tie) next.set(n.midi, sounding);
        }
        open = next;
      }
    });
  }
  const steps = [...byBeat.values()].sort((a, b) => a.beat - b.beat);
  const total = piece.bars.length * piece.barBeats;
  steps.forEach((s, i) => {
    s.index = i;
    s.gap = (steps[i + 1]?.beat ?? total) - s.beat;
  });
  return steps;
}

export function totalBeats(piece: Piece): number {
  return piece.bars.length * piece.barBeats;
}

/** Lowest and highest pitch in the piece. */
export function pieceRange(piece: Piece): { low: number; high: number } {
  let low = Infinity;
  let high = -Infinity;
  for (const bar of piece.bars) for (const voice of barVoices(bar)) for (const e of voice.events) for (const n of e.notes) {
    low = Math.min(low, n.midi);
    high = Math.max(high, n.midi);
  }
  return { low, high };
}

export type PlayerHands = 'right' | 'left' | 'both';

/**
 * Splits a step for play-along: the pitches the player must supply, and the
 * hands the app plays itself once they have.
 */
export function splitStep(step: Step, hands: PlayerHands): { want: number[]; auto: Clef[] } {
  const treble = step.treble.map((n) => n.midi);
  const bass = step.bass.map((n) => n.midi);
  if (hands === 'both') return { want: [...new Set([...bass, ...treble])], auto: [] };
  return hands === 'right' ? { want: treble, auto: ['bass'] } : { want: bass, auto: ['treble'] };
}

/** Index of the first step at or after a beat position. */
export function stepIndexAt(steps: Step[], beat: number): number {
  let i = 0;
  while (i < steps.length && steps[i].beat < beat - 1e-9) i++;
  return i;
}
