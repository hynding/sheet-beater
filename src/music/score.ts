import type { Clef, Duration } from './difficulty';
import { DURATION_BEATS, isRest, type NoteSpec, type Prompt, type PromptEvent, type ScoreLayout, type ScoreVoice } from './generator';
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
}

export interface Piece extends Omit<PieceDefinition, 'treble' | 'bass' | 'parts'> {
  bars: Bar[];
  /** Length of one bar in quarter-note beats. */
  barBeats: number;
  layout: ScoreLayout;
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
const SPACER: Partial<Record<string, Duration>> = { h: 'hr', q: 'qr', '8': '8r', '16': '16r' };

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

function parseEvents(text: string, hand: Clef, key: KeyName, bar: string): PromptEvent[] {
  const state = new Map<number, Accidental>();
  let beat = 0;
  let staff: Clef = hand;
  let ottava = false;
  const events: PromptEvent[] = [];
  for (const token of text.trim().split(/\s+/)) {
    if (token === '@treble' || token === '@bass') {
      staff = token.slice(1) as Clef;
      continue;
    }
    if (token === '8va' || token === 'loco') {
      ottava = token === '8va';
      continue;
    }
    const m = /^(\[[^\]]+\]|[A-Ga-g][#bn]?-?\d|r|s)\/(\w+)(~?)$/.exec(token);
    if (!m) throw new Error(`Bad token "${token}" in bar "${bar}"`);
    const spacer = m[1] === 's';
    const duration = (spacer ? SPACER[m[2]] : m[2]) as Duration;
    if (!duration || !(duration in DURATION_BEATS)) throw new Error(`Bad duration "${m[2]}" in "${token}"`);
    const rest = m[1] === 'r' || spacer;
    if (rest && !isRest(duration)) throw new Error(`Rest "${token}" needs an r duration`);
    if (rest && m[3]) throw new Error(`A rest cannot be tied: "${token}"`);
    const names = rest ? [] : m[1].startsWith('[') ? m[1].slice(1, -1).split(',') : [m[1]];
    const notes = names.map((name) => noteFromName(name.trim(), key, state));
    const event: PromptEvent = { notes, duration, beat, rest };
    if (m[3]) event.tie = true;
    if (spacer) event.hidden = true;
    if (!spacer && staff !== hand) event.staff = staff;
    if (!rest && ottava) event.ottava = true;
    events.push(event);
    beat += DURATION_BEATS[duration];
  }
  return events;
}

function parseHand(text: string, hand: Clef, key: KeyName): Array<{ main: PromptEvent[]; second?: PromptEvent[] }> {
  return text
    .split('|')
    .map((bar) => bar.trim())
    .filter((bar) => bar.length > 0)
    .map((bar) => {
      const voices = bar.split('&');
      if (voices.length > 2) throw new Error(`More than two voices in bar "${bar}"`);
      const main = parseEvents(voices[0], hand, key, bar);
      return voices.length === 2 ? { main, second: parseEvents(voices[1], hand, key, bar) } : { main };
    });
}

function noteFromName(name: string, key: KeyName, state: Map<number, Accidental>): NoteSpec {
  const { index, accidental } = parseNoteName(name.replace(/^([a-g])/, (c) => c.toUpperCase()));
  const spelling = spellingFromDiatonic(index);
  const sounding: Accidental = accidental === 'n' ? '' : accidental;
  const inForce = state.get(index) ?? keyAccidental(key, spelling.letter);
  const written: Accidental = sounding === inForce ? '' : sounding === '' ? 'n' : sounding;
  state.set(index, sounding);
  return { ...spelling, accidental: written, midi: spellingToMidi({ ...spelling, accidental: sounding }), index };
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
      bars.push(bar);
    });
  }
  resolveTies(bars);
  const { treble: _t, bass: _b, parts: _p, ...rest } = def;
  void _t;
  void _b;
  void _p;
  return { ...rest, bars, barBeats, layout: scoreLayout(bars) };
}

const STAFF_EDGES: Record<Clef, { top: number; bottom: number }> = {
  treble: { top: diatonicIndex('F', 5), bottom: diatonicIndex('E', 4) },
  bass: { top: diatonicIndex('A', 3), bottom: diatonicIndex('G', 2) },
};
/** Staff spaces from a note head to the far end of its stem, and to the edge of a head with no stem that way. */
const STEM_SPACES = 4;
const HEAD_SPACES = 1;
const DEFAULT_LAYOUT: ScoreLayout = { above: 5, gap: 7, below: 5 };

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

/**
 * How much room the staves need so that the highest and lowest notes of the
 * whole piece fit, stems included. Fixed per piece so the staves do not jump
 * about from bar to bar.
 */
function scoreLayout(bars: Bar[]): ScoreLayout {
  const layout = { ...DEFAULT_LAYOUT };
  for (const bar of bars) {
    const voices = barVoices(bar);
    const stems = stemPlan(voices);
    const need = { above: 0, trebleBelow: 0, bassAbove: 0, below: 0 };
    voices.forEach((v, vi) => {
      v.events.forEach((e, ei) => {
        if (e.rest) return;
        const staff = e.staff ?? v.hand;
        const { top, bottom } = STAFF_EDGES[staff];
        for (const n of e.notes) {
          const index = n.index - (e.ottava ? 7 : 0);
          const up = (index - top) / 2 + (stems[vi][ei] === 'up' ? STEM_SPACES : HEAD_SPACES);
          const down = (bottom - index) / 2 + (stems[vi][ei] === 'down' ? STEM_SPACES : HEAD_SPACES);
          if (staff === 'treble') {
            need.above = Math.max(need.above, up);
            need.trebleBelow = Math.max(need.trebleBelow, down);
          } else {
            need.bassAbove = Math.max(need.bassAbove, up);
            need.below = Math.max(need.below, down);
          }
        }
      });
    });
    layout.above = Math.max(layout.above, need.above + 0.5);
    layout.gap = Math.max(layout.gap, need.trebleBelow + need.bassAbove + 0.5);
    layout.below = Math.max(layout.below, need.below + 0.5);
  }
  return layout;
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
      layout: piece.layout,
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
