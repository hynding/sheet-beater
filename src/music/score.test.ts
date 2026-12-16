import { describe, expect, it } from 'vitest';
import { DURATION_BEATS } from './generator';
import { PIECES } from './pieces';
import { barPrompt, barVoices, buildTimeline, parsePiece, pieceRange, splitStep, stemPlan, stepIndexAt, totalBeats, type PieceDefinition } from './score';

const def = (patch: Partial<PieceDefinition>): PieceDefinition => ({
  id: 't',
  title: 'Test',
  composer: 'x',
  description: '',
  key: 'C',
  timeSignature: [4, 4],
  tempo: 60,
  treble: 'C4/w',
  bass: 'r/wr',
  ...patch,
});

describe('score notation', () => {
  it('parses notes, chords, rests and bars', () => {
    const piece = parsePiece(def({ treble: 'C4/q [E4,G4]/8 r/8r D4/h | F#4/w', bass: 'C3/w | r/wr' }));
    expect(piece.bars).toHaveLength(2);
    const b0 = piece.bars[0].treble;
    expect(b0.map((e) => e.beat)).toEqual([0, 1, 1.5, 2]);
    expect(b0[1].notes.map((n) => n.midi)).toEqual([64, 67]);
    expect(b0[2].rest).toBe(true);
    expect(piece.bars[1].treble[0]).toMatchObject({ notes: [{ letter: 'F', accidental: '#', midi: 66 }] });
  });

  it('writes accidentals relative to the key and carries them through the bar', () => {
    const piece = parsePiece(def({ key: 'G', treble: 'F#4/q F#4/q F4/q F4/q | F#4/w', bass: 'r/wr | r/wr' }));
    const acc = piece.bars[0].treble.map((e) => e.notes[0].accidental);
    expect(acc).toEqual(['', '', 'n', '']); // F# is in the key; the natural cancels it and holds
    expect(piece.bars[0].treble.map((e) => e.notes[0].midi)).toEqual([66, 66, 65, 65]);
    expect(piece.bars[1].treble[0].notes[0].accidental).toBe(''); // bar line resets
  });

  it('rejects bars of the wrong length and mismatched hands', () => {
    expect(() => parsePiece(def({ treble: 'C4/h' }))).toThrow(/expected 4/);
    expect(() => parsePiece(def({ treble: 'C4/w | C4/w' }))).toThrow(/bars/);
    expect(() => parsePiece(def({ treble: 'C4/x' }))).toThrow(/Bad/);
  });

  it('builds a merged timeline with gaps', () => {
    const piece = parsePiece(def({ treble: 'C4/h D4/h', bass: 'C3/q r/qr G3/h' }));
    const steps = buildTimeline(piece);
    expect(steps.map((s) => s.beat)).toEqual([0, 2]);
    expect(steps[0].treble.map((n) => n.midi)).toEqual([60]);
    expect(steps[0].bass.map((n) => n.midi)).toEqual([48]);
    expect(steps[0].notes.find((n) => n.midi === 48)?.beats).toBe(1);
    expect(steps[1].bass.map((n) => n.midi)).toEqual([55]);
    expect(steps.map((s) => s.gap)).toEqual([2, 2]);
    expect(totalBeats(piece)).toBe(4);
  });
});

describe('full-score notation', () => {
  it('strikes a tied note once and holds it for the whole tie', () => {
    const piece = parsePiece(def({ treble: 'C4/q~ C4/q D4/h', bass: 'r/wr' }));
    const steps = buildTimeline(piece);
    expect(steps.map((s) => s.beat)).toEqual([0, 2]);
    expect(steps[0].notes).toEqual([{ midi: 60, beats: 2, hand: 'treble' }]);
    expect(piece.bars[0].treble[1].held).toEqual([60]);
  });

  it('carries a tie over the bar line', () => {
    const piece = parsePiece(def({ treble: 'C4/w~ | C4/h D4/h', bass: 'r/wr | r/wr' }));
    expect(piece.bars[1].treble[0].held).toEqual([60]);
    const steps = buildTimeline(piece);
    expect(steps.map((s) => s.beat)).toEqual([0, 6]);
    expect(steps[0].notes[0].beats).toBe(6);
  });

  it('ties only the notes two chords share', () => {
    const piece = parsePiece(def({ treble: '[C4,E4]/h~ [C4,G4]/h', bass: 'r/wr' }));
    const steps = buildTimeline(piece);
    expect(steps[0].notes).toEqual([
      { midi: 60, beats: 4, hand: 'treble' },
      { midi: 64, beats: 2, hand: 'treble' },
    ]);
    expect(steps[1].treble.map((n) => n.midi)).toEqual([67]); // only the G is struck
    expect(splitStep(steps[1], 'right').want).toEqual([67]);
  });

  it('reads a second voice, lined up with invisible rests', () => {
    const piece = parsePiece(def({ treble: '[E4,G4]/w & s/h C4/q C4/q', bass: 'r/wr' }));
    const bar = piece.bars[0];
    expect(bar.treble2?.map((e) => [e.beat, e.hidden ?? false])).toEqual([[0, true], [2, false], [3, false]]);
    expect(barVoices(bar).map((v) => v.hand)).toEqual(['treble', 'treble', 'bass']);
    expect(buildTimeline(piece).map((s) => s.treble.map((n) => n.midi))).toEqual([[64, 67], [60], [60]]);
    // Where both voices are on the staff the first is stemmed up and the second down.
    expect(stemPlan(barVoices(bar)).slice(0, 2)).toEqual([['up'], [null, 'down', 'down']]);
  });

  it('strikes a key once when two voices of a hand write it together', () => {
    const piece = parsePiece(def({ treble: 'C4/h D4/h & C4/w', bass: 'r/wr' }));
    expect(buildTimeline(piece)[0].notes).toEqual([{ midi: 60, beats: 4, hand: 'treble' }]);
  });

  it('moves notes to the other staff and writes 8va passages an octave low', () => {
    const piece = parsePiece(def({ treble: '@bass C3/h @treble 8va C6/q loco C5/q', bass: 'r/wr' }));
    const [low, high, plain] = piece.bars[0].treble;
    expect(low.staff).toBe('bass');
    expect(high.staff).toBeUndefined();
    expect(high.ottava).toBe(true);
    expect(high.notes[0].midi).toBe(84); // sounds where it is named
    expect(plain.ottava).toBeUndefined();
  });

  it('plays parts in order with their own key, repeats, endings and octave', () => {
    const piece = parsePiece(
      def({
        treble: undefined,
        bass: undefined,
        parts: [
          { treble: 'C4/w | D4/w', bass: 'r/wr | r/wr', repeatStart: true },
          { treble: 'E4/w', bass: 'r/wr', volta: 1, repeatEnd: true },
          { treble: 'C4/w | D4/w', bass: 'C3/w | r/wr', repeatStart: true, ottava: true },
          { treble: 'Bb4/w', bass: 'r/wr', volta: 2, key: 'F' },
        ],
      }),
    );
    expect(piece.bars).toHaveLength(6);
    expect(piece.bars.map((b) => b.treble[0].notes[0].midi)).toEqual([60, 62, 64, 72, 74, 70]);
    expect(piece.bars[3].treble[0].ottava).toBe(true);
    expect(piece.bars[3].bass[0].notes[0].midi).toBe(48); // the left hand stays where it is
    expect(piece.bars.map((b) => [b.repeatStart ?? false, b.repeatEnd ?? false, b.volta ?? 0])).toEqual([
      [true, false, 0], [false, false, 0], [false, true, 1], [true, false, 0], [false, false, 0], [false, false, 2],
    ]);
    expect(piece.bars[5].key).toBe('F');
    expect(piece.bars[5].treble[0].notes[0].accidental).toBe(''); // B flat is in the key of F
    expect(barPrompt(piece, 5)).toMatchObject({ key: 'F', score: { volta: 2, final: true } });
  });

  it('rejects a tied rest, a third voice and a short second voice', () => {
    expect(() => parsePiece(def({ treble: 'r/wr~' }))).toThrow(/Bad|tied/);
    expect(() => parsePiece(def({ treble: 'C4/w & E4/w & G4/w' }))).toThrow(/two voices/);
    expect(() => parsePiece(def({ treble: 'C4/w & E4/h' }))).toThrow(/treble2 bar 1/);
  });

  it('gives a bar only the room around the staves that its notes need', () => {
    expect(parsePiece(def({})).layouts).toEqual([{ above: 2.5, gap: 5, below: 2 }]);
    // Three ledger lines above the staff: the head, and room to breathe.
    expect(parsePiece(def({ treble: 'E6/w' })).layouts[0].above).toBe(4.5);
    // A stem pointing up from the same note reaches further than the head alone.
    const stemmed = parsePiece(def({ treble: 'E6/h E6/h & C5/w' }));
    expect(stemmed.layouts[0].above).toBe(7);
    // Low treble notes stemmed down and high bass notes stemmed up push the staves apart.
    expect(parsePiece(def({ treble: 'C5/h C5/h', bass: 'E3/h E3/h' })).layouts[0].gap).toBe(5);
    expect(parsePiece(def({ treble: 'E5/w & A3/h A3/h', bass: 'E4/h E4/h' })).layouts[0].gap).toBeGreaterThan(8);
  });

  it('keeps the staves in one place while the bars can share it', () => {
    const piece = parsePiece(def({ treble: 'C5/w | E6/w | C5/w | C5/w', bass: 'C3/w | C3/w | C1/w | C3/w' }));
    // One bar is high, another low: all four still sit at the same position and height.
    expect(new Set(piece.layouts.map((l) => `${l.above}/${l.gap}/${l.below}`)).size).toBe(1);
    expect(piece.layouts[0]).toEqual({ above: 4.5, gap: 5, below: 7 });
  });

  it('puts ending and 8va brackets clear of the notes under them', () => {
    const piece = parsePiece(
      def({
        treble: undefined,
        bass: undefined,
        parts: [
          { treble: 'C5/w | E6/w', bass: 'r/wr | r/wr', volta: 1 },
          { treble: 'C5/w', bass: 'r/wr', volta: 2 },
          { treble: 'C5/w', bass: 'r/wr', ottava: true },
          { treble: 'C5/w', bass: 'r/wr' },
        ],
      }),
    );
    const [first, high, second, raised, plain] = piece.layouts;
    // The first ending is lifted over its highest bar, and keeps that height for both of its bars.
    expect(first.volta).toBe(4.5);
    expect(high.volta).toBe(4.5);
    expect(second.volta).toBe(3);
    expect(first.above).toBeGreaterThanOrEqual(5);
    expect(raised.ottava).toBeDefined();
    expect(plain.volta ?? plain.ottava).toBeUndefined();
  });
});

describe('The Entertainer', () => {
  const piece = PIECES[0];
  const steps = buildTimeline(piece);

  it('is drawn at one size, with staves that rarely move', () => {
    const heights = piece.layouts.map((l) => l.above + l.gap + l.below);
    const usual = [...heights].sort((a, b) => a - b)[Math.floor(heights.length / 2)];
    // A handful of bars with very deep bass notes are taller, and so drawn a little smaller.
    expect(heights.filter((h) => h > usual).length).toBeLessThanOrEqual(Math.floor(piece.bars.length * 0.05));
    expect(heights.every((h) => h >= usual)).toBe(true);
    const moves = piece.layouts.filter((l, i) => i > 0 && (l.above !== piece.layouts[i - 1].above || l.gap !== piece.layouts[i - 1].gap)).length;
    expect(moves).toBeLessThanOrEqual(Math.ceil(piece.bars.length / 12));
    // The repeat an octave up carries its bracket; the endings carry theirs.
    expect(piece.layouts[52].ottava).toBeDefined();
    expect(piece.layouts[51].volta).toBeDefined();
  });
  const midis = (events: { notes: { midi: number }[] }[]) => events.map((e) => e.notes.map((n) => n.midi));

  it('is the whole rag: 152 bars with every repeat played out', () => {
    expect(piece.bars).toHaveLength(152);
    // Every key struck in the 1902 first edition, checked against a reference performance of that score.
    expect(steps.reduce((n, s) => n + s.notes.length, 0)).toBe(2621);
    const range = pieceRange(piece);
    expect([range.low, range.high]).toEqual([29, 95]); // F1 to B6
  });

  it('opens with the introduction in octaves, both hands on the upper staff', () => {
    expect(midis(piece.bars[0].treble)).toEqual([[86], [88], [84], [81], [81], [83], [79]]);
    expect(midis(piece.bars[0].bass)).toEqual([[74], [76], [72], [69], [69], [71], [67]]);
    expect(piece.bars[0].bass.every((e) => e.staff === 'treble')).toBe(true);
    expect(piece.bars[0].treble[3].tie).toBe(true);
  });

  it('has the tune of the first strain: E C E C E C, the last C tied over the bar', () => {
    const bar = piece.bars[4];
    expect(bar.repeatStart).toBe(true);
    expect(midis(piece.bars[3].treble).slice(-2)).toEqual([[62], [63]]); // the D, D sharp pick-up
    expect(midis(bar.treble)).toEqual([[64], [72], [64], [72], [64], [72]]);
    expect(bar.treble.map((e) => e.duration)).toEqual(['16', '8', '16', '8', '16', '16']);
    expect(piece.bars[5].treble[0].held).toEqual([72]);
    expect(midis(bar.bass)).toEqual([[48], [52, 55, 60], [43, 55], [55, 58, 60]]);
  });

  it('plays the second strain an octave higher the second time', () => {
    const first = piece.bars[36];
    const again = piece.bars[52];
    expect(again.treble[0].notes.map((n) => n.midi)).toEqual(first.treble[0].notes.map((n) => n.midi + 12));
    expect(again.treble.every((e) => e.rest || e.ottava)).toBe(true);
    expect(midis(again.bass)).toEqual(midis(first.bass));
    expect([piece.bars[51].volta, piece.bars[51].repeatEnd, piece.bars[67].volta]).toEqual([1, true, 2]);
  });

  it('moves to F for the trio, with its second voice, and comes back to C', () => {
    expect(piece.bars.map((b) => b.key).filter((k, i, all) => k !== all[i - 1])).toEqual(['C', 'F', 'C']);
    expect(piece.bars[84].key).toBe('F');
    expect(piece.bars[85].treble2).toBeDefined();
    expect(piece.bars[116].key).toBe('C');
    expect(piece.bars[151].treble.map((e) => e.rest)).toEqual([false, false, true]);
  });
});

describe('built-in pieces', () => {
  it('parse, fill every bar in both hands and expose a two-part prompt', () => {
    expect(PIECES.map((p) => p.id)).toEqual(['entertainer', 'moonlight', 'canon']);
    for (const piece of PIECES) {
      expect(piece.bars.length).toBeGreaterThanOrEqual(8);
      for (const bar of piece.bars) {
        for (const voice of barVoices(bar)) {
          expect(voice.events.reduce((s, e) => s + DURATION_BEATS[e.duration], 0)).toBeCloseTo(piece.barBeats);
        }
      }
      const prompt = barPrompt(piece, 0);
      expect(prompt.score?.voices.map((v) => v.hand)).toEqual(expect.arrayContaining(['treble', 'bass']));
      const range = pieceRange(piece);
      expect(range.high - range.low).toBeLessThan(72);
      const steps = buildTimeline(piece);
      expect(steps.length).toBeGreaterThan(10);
      expect(steps.reduce((s, st) => s + st.gap, 0)).toBeCloseTo(totalBeats(piece) - steps[0].beat);
    }
  });

  it('spells the Moonlight Sonata in C sharp minor correctly', () => {
    const moonlight = PIECES[1];
    const first = moonlight.bars[0].treble[0].notes[0];
    expect(first.letter).toBe('G');
    expect(first.accidental).toBe(''); // G# comes from the key signature
    expect(first.midi).toBe(56);
    const bSharp = moonlight.bars[3].treble[1].notes[0];
    expect(bSharp).toMatchObject({ letter: 'B', accidental: '#', midi: 60 });
    const dNatural = moonlight.bars[2].treble[7].notes[0];
    expect(dNatural).toMatchObject({ letter: 'D', accidental: 'n', midi: 62 });
  });
});

describe('play-along helpers', () => {
  const piece = parsePiece(def({ treble: 'C4/h [D4,F4]/h | E4/w', bass: 'C3/q G3/q C3/h | r/wr' }));
  const steps = buildTimeline(piece);

  it('splits a step by the hand the player takes', () => {
    expect(steps.map((s) => s.beat)).toEqual([0, 1, 2, 4]);
    expect(splitStep(steps[0], 'right')).toEqual({ want: [60], auto: ['bass'] });
    expect(splitStep(steps[0], 'left')).toEqual({ want: [48], auto: ['treble'] });
    expect(splitStep(steps[0], 'both')).toEqual({ want: [48, 60], auto: [] });
    expect(splitStep(steps[1], 'right').want).toEqual([]); // left-hand-only step plays itself
    expect(splitStep(steps[2], 'right').want).toEqual([62, 65]);
    expect(splitStep(steps[3], 'left').want).toEqual([]);
  });

  it('finds the step to resume from after a seek', () => {
    expect(stepIndexAt(steps, 0)).toBe(0);
    expect(stepIndexAt(steps, 0.5)).toBe(1);
    expect(stepIndexAt(steps, 4)).toBe(3); // start of bar 2
    expect(stepIndexAt(steps, 99)).toBe(4);
  });
});
