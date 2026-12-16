import { Accidental, BarlineType, Beam, ClefNote, Dot, Formatter, GhostNote, type Note, type RenderContext, type Stave, StaveNote, StaveTie, Stem, TextBracket, type Tickable, Tuplet, Voice } from 'vexflow/bravura';
import type { Clef } from '../music/difficulty';
import { isFlagged, isTriplet, writtenDuration, type PromptEvent, type PromptScore, type ScoreLayout } from '../music/generator';
import { stemPlan } from '../music/score';

const SPACE = 10; // logical pixels between two staff lines
const STAFF_SPACES = 4;
/** The engraving library keeps this many spaces free above the top line of a stave. */
const HEADROOM = 4;

/** Where the two staves sit, in logical pixels, for the room a score asks for. */
export function scoreGeometry(layout: ScoreLayout): { trebleY: number; bassY: number; height: number } {
  const trebleY = (layout.above - HEADROOM) * SPACE;
  const bassY = trebleY + (STAFF_SPACES + layout.gap) * SPACE;
  return { trebleY, bassY, height: bassY + (HEADROOM + STAFF_SPACES + layout.below) * SPACE };
}

/** Repeat signs and the final bar line. Call before the staves are drawn. */
export function decorateScoreStaves(score: PromptScore, staves: Record<Clef, Stave>): void {
  for (const stave of [staves.treble, staves.bass]) {
    if (score.repeatStart) stave.setBegBarType(BarlineType.REPEAT_BEGIN);
    if (score.repeatEnd) stave.setEndBarType(BarlineType.REPEAT_END);
    else if (score.final) stave.setEndBarType(BarlineType.END);
  }
  // Line the two staves up so that notes sounding together sit above one another.
  const start = Math.max(staves.treble.getNoteStartX(), staves.bass.getNoteStartX());
  staves.treble.setNoteStartX(start);
  staves.bass.setNoteStartX(start);
}

/** The bracket over a first or second ending, at the height the layout found for it. Call after the staves are drawn. */
export function drawVolta(ctx: RenderContext, score: PromptScore, stave: Stave, color: string): void {
  if (!score.volta) return;
  const left = stave.getX() + (score.repeatStart ? 0 : 1);
  const right = stave.getX() + stave.getWidth();
  const y = stave.getYForLine(0) - (score.layout.volta ?? 3) * SPACE;
  const hook = 1.5 * SPACE;
  ctx.save();
  ctx.setFillStyle(color);
  ctx.fillRect(left, y, right - left, 1);
  ctx.fillRect(left, y, 1, hook);
  // A second ending is left open on the right, as in print.
  if (score.volta === 1) ctx.fillRect(right - 1, y, 1, hook);
  ctx.setFont('Academico, serif', 9, 'bold');
  ctx.fillText(`${score.volta}.`, left + 5, y + 12);
  ctx.restore();
}

interface Drawn {
  event: PromptEvent;
  staff: Clef;
  note: StaveNote | null;
  /** Note heads from low to high, as the library numbers them. */
  midis: number[];
}

const REST_LINE: Record<Clef, { alone: string; upper: string; lower: string }> = {
  treble: { alone: 'b/4', upper: 'f/5', lower: 'e/4' },
  bass: { alone: 'd/3', upper: 'a/3', lower: 'g/2' },
};

/** Width each moment of a bar needs for its notes to stand clear of each other, and what a sign in front of a note adds. */
const COLUMN_WIDTH = 14;
const ACCIDENTAL_WIDTH = 9;
const CLEF_CHANGE_WIDTH = 22;

/** The least room, after the clef and signatures, in which a bar's notes can be read. */
export function scoreNoteRoom(score: PromptScore): number {
  const moments = new Set<number>();
  let accidentals = 0;
  for (const voice of score.voices) {
    for (const event of voice.events) {
      if (event.hidden) continue;
      moments.add(event.beat);
      accidentals += event.notes.filter((n) => n.accidental).length;
    }
  }
  const clefChanges = Object.values(score.clefs ?? {}).reduce((n, changes) => n + changes.filter((c) => c.beat > 0).length, 0);
  return moments.size * COLUMN_WIDTH + accidentals * ACCIDENTAL_WIDTH + clefChanges * CLEF_CHANGE_WIDTH;
}

/** Space the formatter leaves free after the last note of a bar. */
export const SCORE_END_ROOM = 30;

/**
 * Draws every voice of one bar across the two staves and returns where each
 * moment of the bar sits horizontally, for the playhead.
 */
export function drawScore(
  ctx: RenderContext,
  score: PromptScore,
  staves: Record<Clef, Stave>,
  options: { timeSignature: [number, number]; colorOf: (voice: number, event: number) => string; restColor: string; inkColor: string },
): Array<{ beat: number; x: number }> {
  const { timeSignature, colorOf, restColor, inkColor } = options;
  const stems = stemPlan(score.voices);
  const groupBeats = timeSignature[1] === 8 ? 1.5 : 1;
  const beams: Beam[] = [];
  const triplets: Tuplet[] = [];
  let tripletMarks = score.tripletMarks ?? 0;

  const drawn: Drawn[][] = score.voices.map((voice, vi) => {
    const items = voice.events.map((event, ei): Drawn & { tickable: Tickable; forced: number | undefined } => {
      if (event.hidden) {
        const ghost = new GhostNote({ duration: writtenDuration(event.duration).replace('r', '') });
        ghost.setStave(staves[voice.hand]);
        return { event, staff: voice.hand, note: null, midis: [], tickable: ghost, forced: undefined };
      }
      const staff = event.staff ?? voice.hand;
      const plan = stems[vi][ei];
      const forced = plan === null ? undefined : plan === 'up' ? Stem.UP : Stem.DOWN;
      const sorted = [...event.notes].sort((a, b) => a.index - b.index);
      const shift = event.ottava ? 1 : 0;
      // The clef in force decides where the heads sit; the staff decides where they are drawn.
      const clef = event.clef ?? staff;
      const rest = REST_LINE[clef];
      const keys = event.rest ? [forced === undefined ? rest.alone : forced === Stem.UP ? rest.upper : rest.lower] : sorted.map((n) => `${n.letter.toLowerCase()}/${n.octave - shift}`);
      const note = new StaveNote({ keys, duration: writtenDuration(event.duration), clef, ...(forced === undefined ? { autoStem: true } : { stemDirection: forced }) });
      sorted.forEach((n, idx) => {
        if (n.accidental) note.addModifier(new Accidental(n.accidental), idx);
      });
      if (event.duration.includes('d')) Dot.buildAndAttach([note], { all: true });
      const color = event.rest ? restColor : colorOf(vi, ei);
      note.setStyle({ fillStyle: color, strokeStyle: color });
      note.setLedgerLineStyle({ fillStyle: color, strokeStyle: color });
      note.setStemStyle({ fillStyle: color, strokeStyle: color });
      note.setStave(staves[staff]);
      return { event, staff, note, midis: sorted.map((n) => n.midi), tickable: note, forced };
    });

    // Beam short notes beat by beat, never across a rest.
    let group: typeof items = [];
    const flush = () => {
      if (group.length > 1) {
        const crossing = group.some((g) => g.staff !== group[0].staff);
        // If part of the group has its stems fixed by another voice, the whole beam goes that way.
        const forced = group.find((g) => g.forced !== undefined)?.forced;
        if (crossing) {
          // A beat that moves from one staff to the other is beamed between the two.
          for (const g of group) g.note!.setStemDirection(g.staff === 'treble' ? Stem.DOWN : Stem.UP);
        } else if (forced !== undefined) for (const g of group) g.note!.setStemDirection(forced);
        beams.push(new Beam(group.map((g) => g.note!), !crossing && forced === undefined));
      }
      group = [];
    };
    for (const item of items) {
      const beamable = item.note !== null && !item.event.rest && isFlagged(item.event.duration);
      const last = group[group.length - 1];
      const clash = last && last.forced !== undefined && item.forced !== undefined && last.forced !== item.forced;
      if (!beamable || (last && ((clash && last.staff === item.staff) || Math.floor(last.event.beat / groupBeats + 1e-9) !== Math.floor(item.event.beat / groupBeats + 1e-9)))) flush();
      if (beamable) group.push(item);
    }
    flush();

    // Triplets: the three notes of a beat (or a quarter and an eighth) take the time of two.
    for (let i = 0; i < items.length; ) {
      let j = i;
      const at = Math.floor(items[i].event.beat + 1e-9);
      while (j < items.length && isTriplet(items[j].event.duration) && Math.floor(items[j].event.beat + 1e-9) === at) j++;
      if (j === i) {
        i++;
        continue;
      }
      const group = items.slice(i, j);
      const tuplet = new Tuplet(group.map((g) => g.tickable as Note), { numNotes: 3, notesOccupied: 2, bracketed: false, ratioed: false });
      if (tripletMarks > 0 && group.every((g) => g.note)) {
        triplets.push(tuplet);
        tripletMarks--;
      }
      i = j;
    }
    return items;
  });

  // A clef change within the bar goes in front of the first note it applies to.
  const tickables: Tickable[][] = drawn.map((items) => items.map((i) => (i as Drawn & { tickable: Tickable }).tickable));
  for (const staff of ['treble', 'bass'] as const) {
    for (const change of (score.clefs?.[staff] ?? []).filter((c) => c.beat > 0)) {
      let found: { voice: number; item: number; beat: number } | null = null;
      drawn.forEach((items, voice) => {
        const item = items.findIndex((i) => i.note && i.staff === staff && i.event.beat >= change.beat - 1e-9);
        if (item >= 0 && (!found || items[item].event.beat < found.beat - 1e-9)) found = { voice, item, beat: items[item].event.beat };
      });
      const target = found as { voice: number; item: number; beat: number } | null;
      if (!target) continue;
      const before = (drawn[target.voice][target.item] as Drawn & { tickable: Tickable }).tickable;
      const mark = new ClefNote(change.clef, 'small');
      mark.setStave(staves[staff]);
      tickables[target.voice].splice(tickables[target.voice].indexOf(before), 0, mark);
    }
  }

  const voices = tickables.map((list) => new Voice({ numBeats: timeSignature[0], beatValue: timeSignature[1] }).setMode(Voice.Mode.SOFT).addTickables(list));
  // Voices that share a staff are spaced together so their heads and accidentals
  // do not collide. A voice that moves between the staves is left on its own.
  const formatter = new Formatter();
  const home = drawn.map((items) => {
    const used = new Set(items.filter((i) => i.note).map((i) => i.staff));
    return used.size === 1 ? [...used][0] : null;
  });
  for (const staff of ['treble', 'bass'] as const) {
    const together = voices.filter((_, i) => home[i] === staff);
    if (together.length) formatter.joinVoices(together);
  }
  voices.forEach((v, i) => {
    if (home[i] === null) formatter.joinVoices([v]);
  });
  const noteStart = staves.treble.getNoteStartX();
  const noteEnd = staves.treble.getNoteEndX();
  formatter.format(voices, noteEnd - noteStart - SCORE_END_ROOM);
  for (const v of voices) v.draw(ctx);
  for (const beam of beams) {
    beam.setStyle({ fillStyle: restColor, strokeStyle: restColor });
    beam.setContext(ctx).draw();
  }

  const ink = { fillStyle: inkColor, strokeStyle: inkColor };
  for (const triplet of triplets) triplet.setStyle(ink).setContext(ctx).draw();
  for (const items of drawn) {
    const notes = items.filter((i) => i.note);
    notes.forEach((item, i) => {
      const all = item.midis.map((_, k) => k);
      // A tie arriving from the bar before.
      if (i === 0 && item.event.held?.length) {
        const idx = all.filter((k) => item.event.held!.includes(item.midis[k]));
        new StaveTie({ firstNote: null, lastNote: item.note, firstIndexes: idx, lastIndexes: idx }).setStyle(ink).setContext(ctx).draw();
      }
      if (!item.event.tie) return;
      const next = notes[i + 1];
      if (!next) {
        // A tie leaving for the next bar.
        new StaveTie({ firstNote: item.note, lastNote: null, firstIndexes: all, lastIndexes: all }).setStyle(ink).setContext(ctx).draw();
        return;
      }
      const firstIndexes = all.filter((k) => next.midis.includes(item.midis[k]));
      const lastIndexes = firstIndexes.map((k) => next.midis.indexOf(item.midis[k]));
      if (firstIndexes.length) new StaveTie({ firstNote: item.note, lastNote: next.note, firstIndexes, lastIndexes }).setStyle(ink).setContext(ctx).draw();
    });

    // One 8va bracket over each run of notes written an octave low.
    let run: StaveNote[] = [];
    const bracket = () => {
      if (run.length) new TextBracket({ start: run[0], stop: run[run.length - 1], text: '8', superscript: 'va', position: 1 }).setLine((score.layout.ottava ?? 3) - 1).setStyle(ink).setContext(ctx).draw();
      run = [];
    };
    for (const item of notes) {
      if (item.event.ottava && item.note) run.push(item.note);
      else bracket();
    }
    bracket();
  }

  const onsets = new Map<number, number>();
  for (const items of drawn) for (const item of items) if (item.note) onsets.set(item.event.beat, Math.min(onsets.get(item.event.beat) ?? Infinity, item.note.getAbsoluteX()));
  const total = (timeSignature[0] * 4) / timeSignature[1];
  return [...[...onsets.entries()].sort((a, b) => a[0] - b[0]).map(([beat, x]) => ({ beat, x })), { beat: total, x: noteEnd }];
}
