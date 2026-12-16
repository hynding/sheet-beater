import type { PieceDefinition } from './score';

/**
 * Beethoven, Piano Sonata No. 14 in C sharp minor, Op. 27 No. 2 ("Moonlight"),
 * first movement, Adagio sostenuto: all 69 bars, every note of both hands,
 * in cut time with the triplets Beethoven wrote.
 *
 * Source and licence. The notes in this file were converted from the Mutopia
 * Project's engraving of the movement (mutopiaproject.org, piece 276), typeset
 * by Stewart Holmes from the Berners edition of 1908 (ed. A. Winterberger),
 * copyright 2007, licensed under the Creative Commons Attribution-ShareAlike
 * 2.5 License: https://creativecommons.org/licenses/by-sa/2.5/
 * This file is an adaptation of that work and is offered under the same
 * licence. Changes: converted to this app's notation; fingerings, slurs,
 * dynamics, pedalling and text left out.
 *
 * Numbers after each bar are bar numbers in the printed score.
 */
export const MOONLIGHT: PieceDefinition = {
  id: 'moonlight',
  title: 'Moonlight Sonata',
  composer: 'Ludwig van Beethoven (1801), Piano Sonata No. 14, first movement',
  description: 'The whole first movement as written: quiet triplets in the right hand, octaves deep in the left, and the melody above them from bar 5.',
  source: 'Notes from the Mutopia Project engraving by Stewart Holmes (piece 276), CC BY-SA 2.5.',
  key: 'E',
  keyLabel: 'C sharp minor, 4 sharps',
  timeSignature: [2, 2],
  cutTime: true,
  tempo: 54,
  treble: [
    'G#3/8t C#4/8t E4/8t G#3/8t C#4/8t E4/8t G#3/8t C#4/8t E4/8t G#3/8t C#4/8t E4/8t', // 1
    'G#3/8t C#4/8t E4/8t G#3/8t C#4/8t E4/8t G#3/8t C#4/8t E4/8t G#3/8t C#4/8t E4/8t', // 2
    'A3/8t C#4/8t E4/8t A3/8t C#4/8t E4/8t A3/8t D4/8t F#4/8t A3/8t D4/8t F#4/8t', // 3
    'G#3/8t B#3/8t F#4/8t G#3/8t C#4/8t E4/8t G#3/8t C#4/8t D#4/8t F#3/8t B#3/8t D#4/8t', // 4
    's/h r/qr G#4/8d G#4/16 & @bass E3/8t G#3/8t C#4/8t @treble G#3/8t C#4/8t E4/8t G#3/8t C#4/8t E4/8t G#3/8t C#4/8t E4/8t', // 5
    'G#4/hd G#4/8d G#4/16 & G#3/8t D#4/8t F#4/8t G#3/8t D#4/8t F#4/8t G#3/8t D#4/8t F#4/8t G#3/8t D#4/8t F#4/8t', // 6
    'G#4/h A4/h & G#3/8t C#4/8t E4/8t G#3/8t C#4/8t E4/8t A3/8t C#4/8t F#4/8t A3/8t C#4/8t F#4/8t', // 7
    'G#4/h F#4/q B4/q & G#3/8t B3/8t E4/8t G#3/8t B3/8t E4/8t A3/8t B3/8t D#4/8t A3/8t B3/8t D#4/8t', // 8
    'E4/q r/qr r/hr & G#3/8t B3/8t E4/8t G#3/8t B3/8t E4/8t G#3/8t B3/8t E4/8t G#3/8t B3/8t E4/8t', // 9
    'r/hr r/qr G4/8d G4/16 & G3/8t B3/8t E4/8t G3/8t B3/8t E4/8t G3/8t B3/8t E4/8t G3/8t B3/8t E4/8t', // 10
    'G4/hd G4/8d G4/16 & G3/8t B3/8t F4/8t G3/8t B3/8t F4/8t G3/8t B3/8t F4/8t G3/8t B3/8t F4/8t', // 11
    'G4/hd F#4/q & G3/8t C4/8t E4/8t G3/8t B3/8t E4/8t G3/8t C#4/8t E4/8t @bass F#3/8t C#4/8t E4/8t', // 12
    'F#4/h G4/q E4/q & @bass F#3/8t B3/8t D4/8t F#3/8t B3/8t D4/8t G3/8t B3/8t C#4/8t E3/8t B3/8t C#4/8t', // 13
    'F#4/h F#4/h & @bass F#3/8t B3/8t D4/8t F#3/8t B3/8t D4/8t F#3/8t A#3/8t C#4/8t F#3/8t A#3/8t C#4/8t', // 14
    'B3/q r/qr r/qr B4/q & B3/8t D4/8t F#4/8t B3/8t D4/8t F#4/8t B3/8t D#4/8t F#4/8t B3/8t D#4/8t F#4/8t', // 15
    'C5/hd A#4/q & B3/8t E4/8t G4/8t B3/8t E4/8t G4/8t B3/8t E4/8t G4/8t B3/8t E4/8t G4/8t', // 16
    'B4/hd B4/q & B3/8t D#4/8t F#4/8t B3/8t D#4/8t F#4/8t B3/8t D#4/8t F#4/8t B3/8t D#4/8t F#4/8t', // 17
    'C5/hd A#4/q & B3/8t E4/8t G4/8t B3/8t E4/8t G4/8t B3/8t E4/8t G4/8t B3/8t E4/8t G4/8t', // 18
    'B4/h B4/h & B3/8t D#4/8t F#4/8t B3/8t D#4/8t F#4/8t B3/8t D4/8t E#4/8t B3/8t D4/8t E#4/8t', // 19
    'B4/h A4/h & B3/8t C#4/8t G#4/8t B3/8t C#4/8t G#4/8t A3/8t C#4/8t F#4/8t A3/8t C#4/8t F#4/8t', // 20
    'G4/h F#4/h & @bass G3/8t B3/8t D4/8t G3/8t B3/8t D4/8t F#3/8t A3/8t D#4/8t F#3/8t A3/8t D#4/8t', // 21
    'C#4/h C#4/q C#4/q & @bass C#3/8t F#3/8t A3/8t C#3/8t F#3/8t A3/8t C#3/8t F#3/8t G#3/8t C#3/8t E#3/8t G#3/8t', // 22
    '@bass F#3/q r/qr r/qr @treble C#5/8d C#5/16 & @bass F#3/8t A3/8t C#4/8t A3/8t C#4/8t @treble F#4/8t C#4/8t F#4/8t A4/8t C#4/8t F#4/8t A4/8t', // 23
    'C#5/hd C#5/8d C#5/16 & C#4/8t G#4/8t B4/8t C#4/8t G#4/8t B4/8t C#4/8t G#4/8t B4/8t C#4/8t G#4/8t B4/8t', // 24
    'C#5/h B#4/q C#5/q & C#4/8t F#4/8t A4/8t C#4/8t F#4/8t A4/8t B#3/8t F#4/8t A4/8t C#4/8t F#4/8t A4/8t', // 25
    'D#5/hd D#5/q & D#4/8t F#4/8t G#4/8t D#4/8t F#4/8t G#4/8t D#4/8t F#4/8t G#4/8t D#4/8t F#4/8t G#4/8t', // 26
    'E5/h D#5/q C#5/q & E4/8t G#4/8t C#5/8t E4/8t G#4/8t C#5/8t D#4/8t F#4/8t A4/8t C#4/8t E4/8t A#4/8t', // 27
    's/q G#4/q A4/q F#4/q & B#4/8t B#3/8t D#4/8t G#4/8t B#3/8t D#4/8t A4/8t B#3/8t D#4/8t F#4/8t B#3/8t D#4/8t', // 28
    's/q G#3/q A3/q F#3/q & r/8tr B#3/8t D#4/8t G#3/8t B#3/8t D#4/8t A3/8t B#3/8t D#4/8t F#3/8t B#3/8t D#4/8t', // 29
    's/q C#5/q E5/q C#5/q & @bass E3/8t @treble E4/8t G#4/8t C#5/8t E4/8t G#4/8t E5/8t E4/8t G#4/8t C#5/8t E4/8t G#4/8t', // 30
    's/q @bass C#4/q E4/q C#4/q & r/8tr @bass E3/8t G#3/8t C#4/8t E3/8t G#3/8t E4/8t E3/8t G#3/8t C#4/8t E3/8t G#3/8t', // 31
    '@bass D#3/8t A3/8t F#3/8t @treble B#3/8t A3/8t D#4/8t B#3/8t F#4/8t D#4/8t A4/8t F#4/8t B#4/8t', // 32
    '@bass E3/8t C#4/8t G#3/8t @treble E4/8t C#4/8t G#4/8t E4/8t C#5/8t G#4/8t E5/8t C#5/8t G#4/8t', // 33
    'C#4/8t F##4/8t E4/8t A#4/8t F##4/8t C#5/8t A#4/8t E5/8t C#5/8t F##5/8t E5/8t A#5/8t', // 34
    'F#4/8t B#4/8t A4/8t D#5/8t B#4/8t F#5/8t D#5/8t A5/8t F#5/8t B#5/8t A5/8t D#6/8t', // 35
    'B#5/8t F#5/8t A5/8t D#5/8t F#5/8t B#4/8t D#5/8t A4/8t B#4/8t F#4/8t A4/8t D#4/8t', // 36
    's/q clef:bass s/q A3/8t D#3/qt C#3/q & F#4/8t B#3/8t D#4/8t A3/8t B#3/8t F#3/8t A3/8t D#3/8t F#3/8t C#3/8t F#3/8t A3/8t', // 37
    'B#2/h D#3/q C#3/q & B#2/8t F#3/8t G#3/8t A3/8t G#3/8t F#3/8t D#3/8t F#3/8t A3/8t C#3/8t F#3/8t A3/8t', // 38
    'B#2/h D3/q C#3/q & B#2/8t F#3/8t G#3/8t A3/8t G#3/8t F#3/8t D3/8t F#3/8t A3/8t C#3/8t F#3/8t A3/8t', // 39
    'B#2/h s/h & B#2/8t F#3/8t G#3/8t A3/8t G#3/8t F#3/8t C#3/8t E3/8t C#4/8t C#3/8t E3/8t C#4/8t', // 40
    'D#3/8t A3/8t C#4/8t D#3/8t A3/8t C#4/8t D#3/8t G#3/8t B#3/8t D#3/8t F#3/8t B#3/8t', // 41
    's/q clef:treble s/q s/q G#4/8d G#4/16 & E3/8t G#3/8t C#4/8t G#3/8t C#4/8t E4/8t G#3/8t C#4/8t E4/8t G#3/8t C#4/8t E4/8t', // 42
    'G#4/hd G#4/8d G#4/16 & G#3/8t D#4/8t F#4/8t G#3/8t D#4/8t F#4/8t G#3/8t D#4/8t F#4/8t G#3/8t D#4/8t F#4/8t', // 43
    'G#4/h A4/h & G#3/8t C#4/8t E4/8t G#3/8t C#4/8t E4/8t A3/8t C#4/8t F#4/8t A3/8t C#4/8t F#4/8t', // 44
    'G#4/h F#4/q B4/q & G#3/8t B3/8t E4/8t G#3/8t B3/8t E4/8t A3/8t B3/8t D#4/8t A3/8t B3/8t D#4/8t', // 45
    'E4/q r/qr r/qr B4/8d B4/16 & G#3/8t B3/8t E4/8t B3/8t E4/8t G#4/8t B3/8t E4/8t G#4/8t B3/8t E4/8t G#4/8t', // 46
    'B4/hd B4/8d B4/16 & B3/8t F#4/8t A4/8t B3/8t F#4/8t A4/8t B3/8t F#4/8t A4/8t B3/8t F#4/8t A4/8t', // 47
    'B4/h B#4/q C#5/q & B3/8t E4/8t G#4/8t B3/8t E4/8t G#4/8t B#3/8t F#4/8t G#4/8t C#4/8t E4/8t G#4/8t', // 48
    'D#5/h E5/h & D#4/8t F#4/8t G#4/8t D#4/8t F#4/8t G#4/8t E4/8t G#4/8t C#5/8t E4/8t G#4/8t C#5/8t', // 49
    'D5/h B#4/h & D4/8t F#4/8t A4/8t D4/8t F#4/8t A4/8t B#3/8t F#4/8t G#4/8t B#3/8t F#4/8t G#4/8t', // 50
    'C#5/hd C#5/q & C#4/8t E4/8t G#4/8t C#4/8t E4/8t G#4/8t C#4/8t E#4/8t G#4/8t C#4/8t E#4/8t G#4/8t', // 51
    'D5/hd B#4/q & C#4/8t F#4/8t A4/8t C#4/8t F#4/8t A4/8t C#4/8t F#4/8t A4/8t C#4/8t F#4/8t A4/8t', // 52
    'C#5/hd C#5/q & C#4/8t E#4/8t G#4/8t C#4/8t E#4/8t G#4/8t C#4/8t E#4/8t G#4/8t C#4/8t E#4/8t G#4/8t', // 53
    'D5/hd B#4/q & C#4/8t F#4/8t A4/8t C#4/8t F#4/8t A4/8t C#4/8t F#4/8t A4/8t C#4/8t F#4/8t A4/8t', // 54
    'C#5/h C#5/h & C#4/8t E#4/8t G#4/8t C#4/8t E#4/8t G#4/8t C#4/8t F#4/8t A4/8t C#4/8t F#4/8t A4/8t', // 55
    'B4/hd B4/q & B3/8t F#4/8t A4/8t B3/8t F#4/8t A4/8t B3/8t F#4/8t A4/8t B3/8t E4/8t G#4/8t', // 56
    'A4/q A4/q G#4/q G#4/q & A3/8t E4/8t G#4/8t A3/8t D#4/8t F#4/8t G#3/8t D#4/8t F#4/8t G#3/8t C#4/8t E4/8t', // 57
    'F#4/h G#4/q A4/q & @bass F#3/8t C#4/8t D#4/8t F#3/8t C#4/8t D#4/8t G#3/8t C#4/8t D#4/8t A3/8t C#4/8t D#4/8t', // 58
    'G#4/h G#4/h & @bass G#3/8t C#4/8t E4/8t G#3/8t C#4/8t E4/8t F#3/8t B#3/8t D#4/8t F#3/8t B#3/8t D#4/8t', // 59
    'C#4/q s/q s/h & @bass E3/8t G#3/8t C#4/8t @treble G#3/8t C#4/8t E4/8t G#3/8t C#4/8t E4/8t G#3/8t C#4/8t E4/8t', // 60
    'G#3/8t D#4/8t F#4/8t G#3/8t D#4/8t F#4/8t G#3/8t D#4/8t F#4/8t G#3/8t D#4/8t F#4/8t', // 61
    'G#3/8t E4/8t C#4/8t G#4/8t E4/8t C#5/8t G#4/8t E5/8t C#5/8t G#5/8t E5/8t C#5/8t', // 62
    's/h clef:bass s/q B#3/q & B#4/8t D#5/8t A4/8t B#4/8t F#4/8t A4/8t D#4/8t F#4/8t A3/8t~ A3/8t G#3/8t F#3/8t', // 63
    '[E3,C#4]/8t clef:treble E4/8t C#4/8t G#4/8t E4/8t C#5/8t G#4/8t E5/8t C#5/8t G#5/8t E5/8t C#5/8t', // 64
    's/h clef:bass s/q B#3/q & B#4/8t D#5/8t A4/8t B#4/8t F#4/8t A4/8t D#4/8t F#4/8t A3/8t~ A3/8t G#3/8t F#3/8t', // 65
    '[E3,C#4]/8t G#3/8t C#4/8t E4/8t C#4/8t G#3/8t r/8tr E3/8t G#3/8t C#4/8t G#3/8t E3/8t', // 66
    's/h r/hr & r/8tr C#3/8t E3/8t G#3/8t E3/8t C#3/8t s/h', // 67
    'r/hr [E3,G#3,C#4]/h', // 68
    '[E3,G#3,C#4]/w', // 69
  ].join(' | '),
  bass: [
    '[C#2,C#3]/w', // 1
    '[B1,B2]/w', // 2
    '[A1,A2]/h [F#1,F#2]/h', // 3
    '[G#1,G#2]/h [G#1,G#2]/h', // 4
    '[C#2,G#2,C#3]/w', // 5
    '[B#1,G#2,B#2]/w', // 6
    '[C#2,C#3]/h [F#1,F#2]/h', // 7
    '[B1,B2]/h [B1,B2]/h', // 8
    '[E2,E3]/w', // 9
    '[E2,E3]/w', // 10
    '[D2,D3]/w', // 11
    '[C2,C3]/q [B1,B2]/q [A#1,A#2]/h', // 12
    '[B1,B2]/h E2/q G2/q', // 13
    'F#2/h [F#1,F#2]/h', // 14
    '[B1,B2]/w~', // 15
    '[B1,B2]/q [E2,E3]/q [G2,G3]/q [E2,E3]/q', // 16
    '[B1,B2]/w~', // 17
    '[B1,B2]/q [E2,E3]/q [G2,G3]/q [E2,E3]/q', // 18
    '[B1,B2]/h [G#1,G#2]/h', // 19
    '[E#1,E#2]/h [F#1,F#2]/h', // 20
    '[B1,B2]/h [B#1,B#2]/h', // 21
    'C#2/h C#2/h', // 22
    '[F#1,C#2,F#2]/w', // 23
    '[E#2,C#3,E#3]/w', // 24
    '[F#2,F#3]/h [D#2,D#3]/q [C#2,C#3]/q', // 25
    '[B#1,G#2,B#2]/hd [B#1,G#2,B#2]/q', // 26
    '[C#2,G#2,C#3]/h [F#1,F#2]/q [F##1,F##2]/q', // 27
    '[G#1,G#2]/w', // 28
    '[G#1,G#2]/w', // 29
    '[G#1,G#2]/w', // 30
    '[G#1,G#2]/w', // 31
    '[G#1,G#2]/w', // 32
    '[G#1,G#2]/w', // 33
    '[G#1,G#2]/w', // 34
    '[G#1,G#2]/w~', // 35
    '[G#1,G#2]/w~', // 36
    '[G#1,G#2]/w', // 37
    '[G#1,G#2]/w', // 38
    '[G#1,G#2]/w', // 39
    '[G#1,G#2]/h [A1,A2]/h', // 40
    '[F#1,F#2]/h [G#1,G#2]/h', // 41
    '[C#2,G#2,C#3]/w', // 42
    '[B#1,G#2,B#2]/w', // 43
    '[C#2,C#3]/h [F#1,F#2]/h', // 44
    '[B1,B2]/h [B1,B2]/h', // 45
    '[E2,E3]/w', // 46
    '[D#2,D#3]/w', // 47
    '[E2,E3]/h [D#2,D#3]/q [C#2,C#3]/q', // 48
    '[B#1,G#2,B#2]/h [C#2,G#2,C#3]/h', // 49
    '[F#1,F#2]/h [G#1,G#2]/h', // 50
    '[C#2,C#3]/w~', // 51
    '[C#2,C#3]/q [F#2,F#3]/q [A2,A3]/q [F#2,F#3]/q', // 52
    '[C#2,C#3]/w~', // 53
    '[C#2,C#3]/q [F#2,F#3]/q [A2,A3]/q [F#2,F#3]/q', // 54
    '[C#2,C#3]/h [F#1,F#2]/h', // 55
    '[D#2,D#3]/hd [E2,E3]/q', // 56
    '[C#2,C#3]/q [D#2,D#3]/q [B#1,B#2]/q [C#2,C#3]/q', // 57
    '[A1,A2]/h [G#1,G#2]/q [F#1,F#2]/q', // 58
    '[G#1,G#2]/h [G#1,G#2]/h', // 59
    'G#2/hd G#2/8d G#2/16 & C#2/w', // 60
    'G#2/hd G#2/8d G#2/16 & B#1/w', // 61
    'G#2/hd G#2/8d G#2/16 & C#2/w', // 62
    'G#2/hd G#2/8d G#2/16 & G#1/w', // 63
    'G#2/hd G#2/8d G#2/16 & C#2/w', // 64
    'G#2/hd G#2/8d G#2/16 & G#1/w', // 65
    'G#2/h C#3/h & C#2/w~', // 66
    'G#2/h G#2/8t C#3/8t G#2/8t E2/8t G#2/8t E2/8t & C#2/w', // 67
    'C#2/h [C#2,G#2,C#3]/h', // 68
    '[C#2,G#2,C#3]/w', // 69
  ].join(' | '),
};
