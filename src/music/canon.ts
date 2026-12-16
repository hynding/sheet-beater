import type { PieceDefinition } from './score';

/**
 * Pachelbel, Canon in D ("Canon per 3 Violini e Basso"): all 57 bars, in the
 * original key. The right hand has Violin I (stems up) and Violin II (stems
 * down), which plays the same music two bars later; the left hand has the
 * ground bass. Every note of those three parts is here as written. Left out:
 * Violin III, which follows another two bars behind, and the chords a
 * keyboard player would add above the bass.
 *
 * Source and licence. The notes in this file were converted from the Mutopia
 * Project's engraving (mutopiaproject.org, piece 2047), typeset by Michael
 * Fischer v. Mollard from the copy at IMSLP, licensed under the Creative
 * Commons Attribution 4.0 International License:
 * https://creativecommons.org/licenses/by/4.0/
 * Changes: two of the three violin parts and the bass set on two staves and
 * converted to this app's notation.
 *
 * Numbers after each bar are bar numbers in the printed score.
 */
export const CANON: PieceDefinition = {
  id: 'canon',
  title: 'Canon in D',
  composer: 'Johann Pachelbel (c. 1680)',
  description: 'The whole canon in its original key: Violin I and Violin II, two bars apart, over the eight-note bass that repeats 28 times.',
  source: 'Notes from the Mutopia Project engraving by Michael Fischer v. Mollard (piece 2047), CC BY 4.0.',
  key: 'D',
  timeSignature: [4, 4],
  tempo: 56,
  treble: [
    'r/wr', // 1
    'r/wr', // 2
    'F#5/q E5/q D5/q C#5/q', // 3
    'B4/q A4/q B4/q C#5/q', // 4
    'D5/q C#5/q B4/q A4/q', // 5
    'G4/q F#4/q G4/q E4/q', // 6
    'D4/8 F#4/8 A4/8 G4/8 F#4/8 D4/8 F#4/8 E4/8', // 7
    'D4/8 B3/8 D4/8 A4/8 G4/8 B4/8 A4/8 G4/8', // 8
    'F#4/8 D4/8 E4/8 C#5/8 D5/8 F#5/8 A5/8 A4/8', // 9
    'B4/8 G4/8 A4/8 F#4/8 D4/8 D5/8 D5/8d C#5/16', // 10
    'D5/16 C#5/16 D5/16 D4/16 C#4/16 A4/16 E4/16 F#4/16 D4/16 D5/16 C#5/16 B4/16 C#5/16 F#5/16 A5/16 B5/16', // 11
    'G5/16 F#5/16 E5/16 G5/16 F#5/16 E5/16 D5/16 C#5/16 B4/16 A4/16 G4/16 F#4/16 E4/16 G4/16 F#4/16 E4/16', // 12
    'D4/16 E4/16 F#4/16 G4/16 A4/16 E4/16 A4/16 G4/16 F#4/16 B4/16 A4/16 G4/16 A4/16 G4/16 F#4/16 E4/16', // 13
    'D4/16 B3/16 B4/16 C#5/16 D5/16 C#5/16 B4/16 A4/16 G4/16 F#4/16 E4/16 B4/16 A4/16 B4/16 A4/16 G4/16', // 14
    'F#4/8 F#5/8 E5/q r/8r D5/8 F#5/q', // 15
    'B5/q A5/q B5/q C#6/q', // 16
    'D6/8 D5/8 C#5/q r/8r B4/8 D5/q', // 17
    'D5/qd D5/8 D5/8 G5/8 E5/8 A5/8', // 18
    'A5/16 F#5/32 G5/32 A5/16 F#5/32 G5/32 A5/32 A4/32 B4/32 C#5/32 D5/32 E5/32 F#5/32 G5/32 F#5/16 D5/32 E5/32 F#5/16 F#4/32 G4/32 A4/32 B4/32 A4/32 G4/32 A4/32 F#4/32 G4/32 A4/32', // 19
    'G4/16 B4/32 A4/32 G4/16 F#4/32 E4/32 F#4/32 E4/32 D4/32 E4/32 F#4/32 G4/32 A4/32 B4/32 G4/16 B4/32 A4/32 B4/16 C#5/32 D5/32 A4/32 B4/32 C#5/32 D5/32 E5/32 F#5/32 G5/32 A5/32', // 20
    'F#5/16 D5/32 E5/32 F#5/16 E5/32 D5/32 E5/32 C#5/32 D5/32 E5/32 F#5/32 E5/32 D5/32 C#5/32 D5/16 B4/32 C#5/32 D5/16 D4/32 E4/32 F#4/32 G4/32 F#4/32 E4/32 F#4/32 D5/32 C#5/32 D5/32', // 21
    'B4/16 D5/32 C#5/32 B4/16 A4/32 G4/32 A4/32 G4/32 F#4/32 G4/32 A4/32 B4/32 C#5/32 D5/32 B4/16 D5/32 C#5/32 D5/16 C#5/32 B4/32 C#5/32 D5/32 E5/32 D5/32 C#5/32 D5/32 B4/32 C#5/32', // 22
    'D5/8 r/8r C#5/8 r/8r B4/8 r/8r D5/8 r/8r', // 23
    'D4/8 r/8r D4/8 r/8r D4/8 r/8r E4/8 r/8r', // 24
    'r/8r A4/8 r/8r A4/8 r/8r F#4/8 r/8r A4/8', // 25
    'r/8r G4/8 r/8r F#4/8 r/8r G4/8 r/8r E5/8', // 26
    'F#5/16 F#4/16 G4/16 F#4/16 E4/16 E5/16 F#5/16 E5/16 D5/16 F#4/16 D4/16 B4/16 A4/16 A3/16 G3/16 A3/16', // 27
    'B3/16 B4/16 C#5/16 B4/16 A4/16 A3/16 G3/16 A3/16 B3/16 B4/16 A4/16 B4/16 C#5/16 C#4/16 B3/16 C#4/16', // 28
    'D4/16 D5/16 E5/16 D5/16 C#5/16 C#4/16 D4/16 C#4/16 B3/16 B4/16 A4/16 B4/16 C#5/16 C#4/16 F#4/16 E4/16', // 29
    'D4/16 D5/16 E5/16 G5/16 F#5/16 F#4/16 A4/16 F#5/16 D5/16 G5/16 F#5/16 G5/16 E5/16 A4/16 G4/16 A4/16', // 30
    'F#4/16 A4/16 A4/16 A4/16 A4/16 A4/16 A4/16 A4/16 F#4/16 F#4/16 F#4/16 F#4/16 F#4/16 F#4/16 A4/16 A4/16', // 31
    'G4/16 G4/16 G4/16 D5/16 D5/16 D5/16 D5/16 D5/16 D5/16 D5/16 B4/16 B4/16 A4/16 A4/16 E5/16 C#5/16', // 32
    'A4/16 F#5/16 F#5/16 F#5/16 E5/16 E5/16 E5/16 E5/16 D5/16 D5/16 D5/16 D5/16 A5/16 A5/16 A5/16 A5/16', // 33
    'B5/16 B5/16 B5/16 B5/16 A5/16 A5/16 A5/16 A5/16 B5/16 B5/16 B5/16 B5/16 C#6/16 C#5/16 C#5/16 C#5/16', // 34
    'D5/16 D4/32 E4/32 F#4/16 D4/16 C#4/16 C#5/32 D5/32 E5/16 C#5/16 B4/16 B3/32 C#4/32 D4/16 B3/16 C#4/16 A4/32 G4/32 F#4/16 E4/16', // 35
    'D4/16 G4/32 F#4/32 E4/16 G4/16 F#4/16 D4/32 E4/32 F#4/16 A4/16 G4/16 B4/32 A4/32 G4/16 F#4/16 E4/16 A4/32 G4/32 F#4/16 E4/16', // 36
    'F#4/16 D5/32 C#5/32 D5/16 F#4/16 A4/16 A4/32 B4/32 C#5/16 A4/16 F#4/16 D5/32 E5/32 F#5/16 D5/16 F#5/16 F#5/32 E5/32 D5/16 C#5/16', // 37
    'B4/16 B4/32 A4/32 B4/16 C#5/16 D5/16 F#5/32 E5/32 D5/16 F#5/16 G5/16 D5/32 C#5/32 B4/16 B4/16 A4/16 E4/16 A4/16 A4/16', // 38
    'A4/qd A4/8 D4/qd A4/8', // 39
    'G4/q A4/q G4/8 D4/8 D4/8d C#4/16', // 40
    'D4/8 D5/8 C#5/q B4/q A4/q', // 41
    'D4/8d E4/16 F#4/q B4/q E4/8d E4/16', // 42
    'F#4/8d F#5/16 F#5/16 G5/16 F#5/16 E5/16 D5/8d D5/16 D5/16 E5/16 D5/16 C#5/16', // 43
    'B4/q D5/q D5/16 C5/16 B4/16 C5/16 A4/8d A4/16', // 44
    'A4/8d A5/16 A5/16 B5/16 A5/16 G5/16 F#5/8d F#5/16 F#5/16 G5/16 F#5/16 E5/16', // 45
    'D5/16 C5/16 B4/16 C5/16 A4/8d A4/16 G4/8 D5/8 C#5/8d C#5/16', // 46
    'D5/8 D5/q C#5/q B4/q A4/8~', // 47
    'A4/8 G4/q F#4/8~ F#4/8d E4/16 E4/q', // 48
    'F#4/8 F#5/q E5/8 D5/8 D6/q C6/8', // 49
    'B5/q D6/8 A5/8 B5/q A5/q', // 50
    'A5/q A4/8d G4/16 F#4/q F#5/8d E5/16', // 51
    'D5/qd D5/8 D5/q C#5/q', // 52
    'D5/8 D4/8 C#4/8 C#5/8 B4/8 B3/8 A3/8 A4/8', // 53
    'G4/8 G5/8 F#5/8 F#4/8 E4/8 B4/8 E4/8 E5/8', // 54
    'F#5/8 F#4/8 E4/8 E5/8 D5/8 D4/8 C#4/8 C#5/8', // 55
    'B4/8 B5/8 A5/8 A4/8 G4/8d E5/16 A4/8 A4/8', // 56
    'A4/q r/qr r/hr', // 57
  ].join(' | '),
  bass: [
    'D3/q A2/q B2/q F#2/q', // 1
    'G2/q D2/q G2/q A2/q', // 2
    'D3/q A2/q B2/q F#2/q', // 3
    'G2/q D2/q G2/q A2/q', // 4
    'D3/q A2/q B2/q F#2/q', // 5
    'G2/q D2/q G2/q A2/q', // 6
    'D3/q A2/q B2/q F#2/q', // 7
    'G2/q D2/q G2/q A2/q', // 8
    'D3/q A2/q B2/q F#2/q', // 9
    'G2/q D2/q G2/q A2/q', // 10
    'D3/q A2/q B2/q F#2/q', // 11
    'G2/q D2/q G2/q A2/q', // 12
    'D3/q A2/q B2/q F#2/q', // 13
    'G2/q D2/q G2/q A2/q', // 14
    'D3/q A2/q B2/q F#2/q', // 15
    'G2/q D2/q G2/q A2/q', // 16
    'D3/q A2/q B2/q F#2/q', // 17
    'G2/q D2/q G2/q A2/q', // 18
    'D3/q A2/q B2/q F#2/q', // 19
    'G2/q D2/q G2/q A2/q', // 20
    'D3/q A2/q B2/q F#2/q', // 21
    'G2/q D2/q G2/q A2/q', // 22
    'D3/q A2/q B2/q F#2/q', // 23
    'G2/q D2/q G2/q A2/q', // 24
    'D3/q A2/q B2/q F#2/q', // 25
    'G2/q D2/q G2/q A2/q', // 26
    'D3/q A2/q B2/q F#2/q', // 27
    'G2/q D2/q G2/q A2/q', // 28
    'D3/q A2/q B2/q F#2/q', // 29
    'G2/q D2/q G2/q A2/q', // 30
    'D3/q A2/q B2/q F#2/q', // 31
    'G2/q D2/q G2/q A2/q', // 32
    'D3/q A2/q B2/q F#2/q', // 33
    'G2/q D2/q G2/q A2/q', // 34
    'D3/q A2/q B2/q F#2/q', // 35
    'G2/q D2/q G2/q A2/q', // 36
    'D3/q A2/q B2/q F#2/q', // 37
    'G2/q D2/q G2/q A2/q', // 38
    'D3/q A2/q B2/q F#2/q', // 39
    'G2/q D2/q G2/q A2/q', // 40
    'D3/q A2/q B2/q F#2/q', // 41
    'G2/q D2/q G2/q A2/q', // 42
    'D3/q A2/q B2/q F#2/q', // 43
    'G2/q D2/q G2/q A2/q', // 44
    'D3/q A2/q B2/q F#2/q', // 45
    'G2/q D2/q G2/q A2/q', // 46
    'D3/q A2/q B2/q F#2/q', // 47
    'G2/q D2/q G2/q A2/q', // 48
    'D3/q A2/q B2/q F#2/q', // 49
    'G2/q D2/q G2/q A2/q', // 50
    'D3/q A2/q B2/q F#2/q', // 51
    'G2/q D2/q G2/q A2/q', // 52
    'D3/q A2/q B2/q F#2/q', // 53
    'G2/q D2/q G2/q A2/q', // 54
    'D3/q A2/q B2/q F#2/q', // 55
    'G2/q D2/q G2/q A2/q', // 56
    'D3/q r/qr r/hr', // 57
  ].join(' | '),
};
