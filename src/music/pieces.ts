import { parsePiece, type Piece, type PieceDefinition, type PiecePart } from './score';

/**
 * Public-domain pieces for the player piano.
 *
 * The Entertainer is the complete piece as Joplin published it in 1902: every
 * note of both hands, with its ties, repeats and first and second endings.
 * The notes follow the Mutopia Project's public-domain engraving of the first
 * edition (mutopiaproject.org, piece 263). Not carried over: slurs, accents
 * and dynamics. Numbers after each bar are bar numbers in the printed score.
 *
 * The other two are short excerpts in simplified arrangements written for
 * this app.
 */

type Hands = { treble: string; bass: string };
function part(bars: { treble: string[]; bass: string[] }): Hands {
  return { treble: bars.treble.join(' | '), bass: bars.bass.join(' | ') };
}

// --- The Entertainer ---------------------------------------------------------
// Introduction: bars 1-4. First strain: 5-19, endings 20 and 21. Second
// strain: 22-36, endings 37 and 38. First strain again: 39-54. Trio in F:
// 55-69, endings 70 and 71. Four bars back to C: 72-75. Last strain: 76-90,
// endings 91 and 92.

const INTRO = part({
  treble: [
    'D6/16 E6/16 C6/16 A5/16~ A5/16 B5/16 G5/8', // 1
    'D5/16 E5/16 C5/16 A4/16~ A4/16 B4/16 G4/8', // 2
    'D4/16 E4/16 C4/16 @bass A3/16~ A3/16 B3/16 A3/16 Ab3/16', // 3
    '@bass G3/8 r/8r @treble [G4,B4,D5,G5]/8 D4/16 D#4/16', // 4
  ],
  bass: [
    '@treble D5/16 E5/16 C5/16 A4/16~ A4/16 B4/16 G4/8', // 1
    'D4/16 E4/16 C4/16 A3/16~ A3/16 B3/16 G3/8', // 2
    'D3/16 E3/16 C3/16 A2/16~ A2/16 B2/16 A2/16 Ab2/16', // 3
    'G2/8 r/8r [G1,G2]/8 [G3,B3]/8', // 4
  ],
});
const A = part({
  treble: [
    'E4/16 C5/8 E4/16 C5/8 E4/16 C5/16~', // 5
    'C5/q~ C5/16 [C5,E5,C6]/16 [D5,F5,D6]/16 [D#5,F#5,D#6]/16', // 6
    '[E5,G5,E6]/16 [C5,E5,C6]/16 [D5,F5,D6]/16 [E5,G5,E6]/16~ [E5,G5,E6]/16 [B4,D5,B5]/16 [D5,F5,D6]/8', // 7
    '[C5,E5,C6]/q~ [C5,E5,C6]/8 D4/16 D#4/16', // 8
    'E4/16 C5/8 E4/16 C5/8 E4/16 C5/16~', // 9
    'C5/q~ C5/8 [A4,C5,A5]/16 [G4,C5,G5]/16', // 10
    '[F#4,C5,F#5]/16 [A4,A5]/16 [C5,C6]/16 [E5,E6]/16~ [E5,E6]/16 [D5,D6]/16 [C5,C6]/16 [A4,A5]/16', // 11
    '[D5,F5,D6]/q~ [D5,F5,D6]/8 D4/16 D#4/16', // 12
    'E4/16 C5/8 E4/16 C5/8 E4/16 C5/16~', // 13
    'C5/q~ C5/16 [C5,E5,C6]/16 [D5,F5,D6]/16 [D#5,F#5,D#6]/16', // 14
    '[E5,G5,E6]/16 [C5,E5,C6]/16 [D5,F5,D6]/16 [E5,G5,E6]/16~ [E5,G5,E6]/16 [B4,D5,B5]/16 [D5,F5,D6]/8', // 15
    '[C5,E5,C6]/q~ [C5,E5,C6]/8 [C5,C6]/16 [D5,D6]/16', // 16
    '[E5,E6]/16 [C5,C6]/16 [D5,D6]/16 [E5,E6]/16~ [E5,E6]/16 [C5,C6]/16 [D5,D6]/16 [C5,C6]/16', // 17
    '[E5,E6]/16 [C5,C6]/16 [D5,D6]/16 [E5,E6]/16~ [E5,E6]/16 [C5,C6]/16 [D5,D6]/16 [C5,C6]/16', // 18
    '[E5,G5,E6]/16 [C5,E5,C6]/16 [D5,F5,D6]/16 [E5,G5,E6]/16~ [E5,G5,E6]/16 [B4,D5,B5]/16 [D5,F5,D6]/8', // 19
  ],
  bass: [
    'C3/8 [E3,G3,C4]/8 [G2,G3]/8 [G3,Bb3,C4]/8', // 5
    '[F2,F3]/8 [A3,C4]/8 [E2,E3]/8 [G3,C4]/8', // 6
    'G2/8 [E3,G3,C4]/8 G2/8 [F3,G3,B3]/8', // 7
    'C3/8 [E3,G3,C4]/8 [E3,G3,C4]/8 [G3,B3]/8', // 8
    'C3/8 [E3,G3,C4]/8 [G2,G3]/8 [G3,Bb3,C4]/8', // 9
    '[F2,F3]/8 [A3,C4]/8 [E2,E3]/8 [Eb2,Eb3]/8', // 10
    '[D2,D3]/8 [D3,F#3,A3,C4]/8 D3/8 [F#3,A3,C4]/8', // 11
    '[G3,B3]/8 [G2,G3]/8 [A2,A3]/8 [B2,B3]/8', // 12
    'C3/8 [E3,G3,C4]/8 [G2,G3]/8 [G3,Bb3,C4]/8', // 13
    '[F2,F3]/8 [A3,C4]/8 [E2,E3]/8 [G3,C4]/8', // 14
    'G2/8 [E3,G3,C4]/8 G2/8 [F3,G3,B3]/8', // 15
    'C3/8 [E3,G3,C4]/8 [G3,C4,E4]/8 r/8r', // 16
    '[C3,C4]/8 [G3,C4,E4]/8 [Bb2,Bb3]/8 [G3,C4,E4]/8', // 17
    '[A2,A3]/8 [A3,C4,F4]/8 [Ab2,Ab3]/8 [Ab3,C4,F4]/8', // 18
    '[G2,G3]/8 [G3,C4,E4]/8 G2/8 [G3,B3]/8', // 19
  ],
});
const A_END1 = part({
  treble: [
    '[C5,E5,C6]/q~ [C5,E5,C6]/8 D4/16 D#4/16', // 20
  ],
  bass: [
    '[C3,G3,C4]/8 [G2,G3]/8 [A2,A3]/8 [B2,B3]/8', // 20
  ],
});
const A_END2 = part({
  treble: [
    '[C5,E5,C6]/q~ [C5,E5,C6]/16 [E4,C5,E5]/16 [F4,D5,F5]/16 [F#4,D#5,F#5]/16', // 21
  ],
  bass: [
    '[C3,G3,C4]/8 [G2,G3]/8 [C2,C3]/8 r/8r', // 21
  ],
});
const B = part({
  treble: [
    '[G4,E5,G5]/8 [A4,E5,A5]/16 [G4,E5,G5]/16~ [G4,E5,G5]/16 [E4,C5,E5]/16 [F4,D5,F5]/16 [F#4,D#5,F#5]/16', // 22
    '[G4,E5,G5]/8 [A4,E5,A5]/16 [G4,E5,G5]/16~ [G4,E5,G5]/16 E5/16 C5/16 G4/16', // 23
    'A4/16 B4/16 C5/16 D5/16 E5/16 D5/16 C5/16 D5/16', // 24
    'G4/16 E5/16 F5/16 G5/16 A5/16 G5/16 E5/16 F5/16', // 25
    '[G4,E5,G5]/8 [A4,E5,A5]/16 [G4,E5,G5]/16~ [G4,E5,G5]/16 [E4,C5,E5]/16 [F4,D5,F5]/16 [F#4,D#5,F#5]/16', // 26
    '[G4,E5,G5]/8 [A4,E5,A5]/16 [G4,E5,G5]/16~ [G4,E5,G5]/16 G5/16 A5/16 A#5/16', // 27
    '[D5,G5,B5]/16 [D5,G5,B5]/8 [C5,F#5,B5]/16~ [C5,F#5,B5]/16 A5/16 [C5,F#5]/16 D5/16', // 28
    '[B4,G5]/q~ [B4,G5]/16 [E4,C5,E5]/16 [F4,D5,F5]/16 [F#4,D#5,F#5]/16', // 29
    '[G4,E5,G5]/8 [A4,E5,A5]/16 [G4,E5,G5]/16~ [G4,E5,G5]/16 [E4,C5,E5]/16 [F4,D5,F5]/16 [F#4,D#5,F#5]/16', // 30
    '[G4,E5,G5]/8 [A4,E5,A5]/16 [G4,E5,G5]/16~ [G4,E5,G5]/16 E5/16 C5/16 G4/16', // 31
    'A4/16 B4/16 C5/16 D5/16 E5/16 D5/16 C5/16 D5/16', // 32
    'C5/q~ C5/16 G4/16 F#4/16 G4/16', // 33
    'C5/8 A4/16 C5/16~ C5/16 A4/16 C5/16 A4/16', // 34
    'G4/16 C5/16 E5/16 G5/16~ G5/16 E5/16 C5/16 G4/16', // 35
    '[F#4,A4]/8 [F#4,C5]/8 [F4,E5]/16 [F4,D5]/8 [E4,C5]/16~', // 36
  ],
  bass: [
    '[C2,C3]/8 [G3,C4,E4]/8 G2/8 [G3,C4,E4]/8', // 22
    'C3/8 [G3,C4,E4]/8 G2/8 [G3,C4,E4]/8', // 23
    'F2/8 [A3,C4,F4]/8 F3/8 [Ab3,C4,F4]/8', // 24
    'E3/8 [G3,C4,E4]/8 G2/8 [G3,C4,E4]/8', // 25
    'C3/8 [G3,C4,E4]/8 G2/8 [G3,C4,E4]/8', // 26
    'C3/8 [G3,C4,E4]/8 E3/8 Eb3/8', // 27
    'D3/8 [G3,B3,D4]/8 D3/8 [A3,C4,D4]/8', // 28
    '[G3,B3,D4]/8 [F2,F3]/8 [E2,E3]/8 [D2,D3]/8', // 29
    '[C2,C3]/8 [G3,C4,E4]/8 G2/8 [G3,C4,E4]/8', // 30
    'C3/8 [G3,C4,E4]/8 G2/8 [G3,C4,E4]/8', // 31
    'F2/8 [A3,C4,F4]/8 F3/8 [Ab3,C4,F4]/8', // 32
    'E3/8 [G3,C4,E4]/8 C3/8 [Bb3,C4,E4]/8', // 33
    '[F3,A3,C4,F4]/8 [F3,A3,C4,F4]/8 [F#3,A3,C4,D#4]/8 [F#3,A3,C4,D#4]/8', // 34
    '[G3,C4,E4]/8 [G3,C4,E4]/8 [G3,C4,E4]/8 [G3,C4,E4]/8', // 35
    '[D3,C4]/8 [D3,A3]/8 [G3,B3]/8 [G3,B3]/8', // 36
  ],
});
const B_END1 = part({
  treble: [
    '[E4,C5]/q~ [E4,C5]/16 8va [E5,C6,E6]/16 [F5,D6,F6]/16 [F#5,D#6,F#6]/16', // 37
  ],
  bass: [
    '[C3,C4]/8 [G2,G3]/8 [E2,E3]/8 [D2,D3]/8', // 37
  ],
});
const B_END2 = part({
  treble: [
    '[E4,C5]/q~ [E4,C5]/8 D4/16 D#4/16', // 38
  ],
  bass: [
    '[C3,C4]/8 [G2,G3]/8 [C2,C3]/8 r/8r', // 38
  ],
});
const A_REPRISE = part({
  treble: [
    'E4/16 C5/8 E4/16 C5/8 E4/16 C5/16~', // 39
    'C5/q~ C5/16 [C5,E5,C6]/16 [D5,F5,D6]/16 [D#5,F#5,D#6]/16', // 40
    '[E5,G5,E6]/16 [C5,E5,C6]/16 [D5,F5,D6]/16 [E5,G5,E6]/16~ [E5,G5,E6]/16 [B4,D5,B5]/16 [D5,F5,D6]/8', // 41
    '[C5,E5,C6]/q~ [C5,E5,C6]/8 D4/16 D#4/16', // 42
    'E4/16 C5/8 E4/16 C5/8 E4/16 C5/16~', // 43
    'C5/q~ C5/8 [A4,C5,A5]/16 [G4,C5,G5]/16', // 44
    '[F#4,C5,F#5]/16 [A4,A5]/16 [C5,C6]/16 [E5,E6]/16~ [E5,E6]/16 [D5,D6]/16 [C5,C6]/16 [A4,A5]/16', // 45
    '[D5,F5,D6]/q~ [D5,F5,D6]/8 D4/16 D#4/16', // 46
    'E4/16 C5/8 E4/16 C5/8 E4/16 C5/16~', // 47
    'C5/q~ C5/16 [C5,E5,C6]/16 [D5,F5,D6]/16 [D#5,F#5,D#6]/16', // 48
    '[E5,G5,E6]/16 [C5,E5,C6]/16 [D5,F5,D6]/16 [E5,G5,E6]/16~ [E5,G5,E6]/16 [B4,D5,B5]/16 [D5,F5,D6]/8', // 49
    '[C5,E5,C6]/q~ [C5,E5,C6]/8 [C5,C6]/16 [D5,D6]/16', // 50
    '[E5,E6]/16 [C5,C6]/16 [D5,D6]/16 [E5,E6]/16~ [E5,E6]/16 [C5,C6]/16 [D5,D6]/16 [C5,C6]/16', // 51
    '[E5,E6]/16 [C5,C6]/16 [D5,D6]/16 [E5,E6]/16~ [E5,E6]/16 [C5,C6]/16 [D5,D6]/16 [C5,C6]/16', // 52
    '[E5,G5,E6]/16 [C5,E5,C6]/16 [D5,F5,D6]/16 [E5,G5,E6]/16~ [E5,G5,E6]/16 [B4,D5,B5]/16 [D5,F5,D6]/8', // 53
    '[C5,E5,C6]/q [C5,E5,C6]/8 r/8r', // 54
  ],
  bass: [
    'C3/8 [E3,G3,C4]/8 [G2,G3]/8 [G3,Bb3,C4]/8', // 39
    '[F2,F3]/8 [A3,C4]/8 [E2,E3]/8 [G3,C4]/8', // 40
    'G2/8 [E3,G3,C4]/8 G2/8 [F3,G3,B3]/8', // 41
    'C3/8 [E3,G3,C4]/8 [E3,G3,C4]/8 [G3,B3]/8', // 42
    'C3/8 [E3,G3,C4]/8 [G2,G3]/8 [G3,Bb3,C4]/8', // 43
    '[F2,F3]/8 [A3,C4]/8 [E2,E3]/8 [Eb2,Eb3]/8', // 44
    '[D2,D3]/8 [D3,F#3,A3,C4]/8 D3/8 [F#3,A3,C4]/8', // 45
    '[G3,B3]/8 [G2,G3]/8 [A2,A3]/8 [B2,B3]/8', // 46
    'C3/8 [E3,G3,C4]/8 [G2,G3]/8 [G3,Bb3,C4]/8', // 47
    '[F2,F3]/8 [A3,C4]/8 [E2,E3]/8 [G3,C4]/8', // 48
    'G2/8 [E3,G3,C4]/8 G2/8 [F3,G3,B3]/8', // 49
    'C3/8 [E3,G3,C4]/8 [G3,C4,E4]/8 r/8r', // 50
    '[C3,C4]/8 [G3,C4,E4]/8 [Bb2,Bb3]/8 [G3,C4,E4]/8', // 51
    '[A2,A3]/8 [A3,C4,F4]/8 [Ab2,Ab3]/8 [Ab3,C4,F4]/8', // 52
    '[G2,G3]/8 [G3,C4,E4]/8 G2/8 [G3,B3]/8', // 53
    '[C3,G3,C4]/8 [G2,G3]/8 [C2,C3]/8 r/8r', // 54
  ],
});
const C = part({
  treble: [
    '[F5,A5]/16 G#5/16 [F5,A5]/8~ [F5,A5]/8 [F5,A5,C6]/8', // 55
    '[F5,Bb5,D6]/h & r/8r Bb4/16 A4/16 Bb4/16 C5/16 D5/8', // 56
    '[D5,F5]/16 E5/16 [D5,F5]/8~ [D5,F5]/8 [D5,F5,A5]/8', // 57
    '[D5,G5,Bb5]/q~ [D5,G5,Bb5]/8d G5/16 & r/8r G4/16 F#4/16 G4/16 A4/16 Bb4/8', // 58
    'D5/8 G5/16 D5/16~ D5/16 G5/16 D5/8', // 59
    'C5/q F5/q', // 60
    'E5/16 G#5/16 B5/16 E6/16~ E6/16 D6/16 B5/16 C6/16', // 61
    'A5/q Bb5/q', // 62
    '[F5,A5]/16 G#5/16 [F5,A5]/8~ [F5,A5]/8 [F5,A5,C6]/8', // 63
    '[F5,Bb5,D6]/h & r/8r Bb4/16 A4/16 Bb4/16 C5/16 D5/8', // 64
    '[D5,F5]/16 E5/16 [D5,F5]/8~ [D5,F5]/8 [D5,F5,A5]/8', // 65
    '[D5,G5,Bb5]/q~ [D5,G5,Bb5]/8d G5/16 & r/8r G4/16 F#4/16 G4/16 A4/16 Bb4/8', // 66
    'D5/8 G5/16 D5/16~ D5/16 G5/16 D5/8', // 67
    'C5/q [G#4,B4,F5]/8d F5/16', // 68
    '[A4,C5,A5]/16 [C5,C6]/8 G5/16~ G5/16 C5/16 D5/16 E5/16 & s/8 s/16 Bb4/16~ Bb4/8 Bb4/8', // 69
  ],
  bass: [
    'F2/8 [A3,C4,F4]/8 C3/8 [A3,C4,F4]/8', // 55
    'Bb2/8 [Bb3,D4,F4]/8 F3/8 [Bb3,D4,F4]/8', // 56
    'D2/8 [A3,D4,F4]/8 A2/8 [A3,D4,F4]/8', // 57
    'G2/8 [Bb3,D4]/8 D3/8 [Bb3,D4]/8', // 58
    '[Bb2,Bb3]/8 [Bb3,D4]/8 [G2,G3]/8 [G#2,G#3]/8', // 59
    '[A2,A3]/8 [A3,C4,F4]/8 D3/8 [A3,D4,F4]/8', // 60
    'E3/8 [B3,D4,E4]/8 G#3/8 [B3,D4,E4]/8', // 61
    '[A3,C4,E4]/q [G3,C4,E4]/q & s/q G3/8 C3/8', // 62
    'F2/8 [A3,C4,F4]/8 C3/8 [A3,C4,F4]/8', // 63
    'Bb2/8 [Bb3,D4,F4]/8 F3/8 [Bb3,D4,F4]/8', // 64
    'D2/8 [A3,D4,F4]/8 A2/8 [A3,D4,F4]/8', // 65
    'G2/8 [Bb3,D4]/8 D3/8 [Bb3,D4]/8', // 66
    '[Bb2,Bb3]/8 [Bb3,D4]/8 [G2,G3]/8 [G#2,G#3]/8', // 67
    '[A2,A3]/16 [F2,F3]/16 [E2,E3]/16 [D2,D3]/16 [Db2,Db3]/q', // 68
    '[C2,C3]/8 [A3,C4,F4]/8 [C3,C4]/8 [C2,C3]/8', // 69
  ],
});
const C_END1 = part({
  treble: [
    '[A4,F5]/8 B4/16 C5/16 D5/16 E5/16 F5/16 G5/16', // 70
  ],
  bass: [
    '[F2,F3]/8 r/8r r/qr', // 70
  ],
});
const C_END2 = part({
  treble: [
    '[A4,F5]/8 r/8r [F5,A5,C6,F6]/8 r/8r', // 71
  ],
  bass: [
    '[F2,F3]/8 r/8r [F1,F2]/8 r/8r', // 71
  ],
});
const BRIDGE = part({
  treble: [
    'C5/8 A4/16 C5/16~ C5/16 A4/16 C5/16 A4/16', // 72
    'G4/16 C5/16 E5/16 G5/16~ G5/16 E5/16 C5/16 G4/16', // 73
    '[F#4,A4]/8 [F#4,C5]/8 [F4,E5]/16 [F4,D5]/8 [E4,C5]/16~', // 74
    '[E4,C5]/q [C5,E5,G5,C6]/8 r/8r', // 75
  ],
  bass: [
    '[F3,A3,C4,F4]/8 [F3,A3,C4,F4]/8 [F#3,A3,C4,D#4]/8 [F#3,A3,C4,D#4]/8', // 72
    '[G3,C4,E4]/8 [G3,C4,E4]/8 [G3,C4,E4]/8 [G3,C4,E4]/8', // 73
    '[D3,C4]/8 [D3,A3]/8 [G3,B3]/8 [G3,B3]/8', // 74
    '[C3,C4]/q [C2,C3]/8 r/8r', // 75
  ],
});
const D = part({
  treble: [
    '[D4,F4]/8 [C#4,E4]/16 [D4,F4]/16~ [D4,F4]/16 [C#4,E4]/16 [D4,F4]/8', // 76
    'r/16r A4/16 [F4,D5]/16 A4/16 C5/16 D5/16 C5/16 A4/16', // 77
    '[E4,G4]/8 [D#4,F#4]/16 [E4,G4]/16~ [E4,G4]/16 [D#4,F#4]/16 [E4,G4]/8', // 78
    'r/16r C5/16 [G4,E5]/16 C5/16 D5/16 E5/16 D5/16 C5/16', // 79
    '[B4,D5]/8 [A#4,C#5]/16 [B4,D5]/16~ [B4,D5]/16 [A#4,C#5]/16 [B4,D5]/8', // 80
    'r/16r F5/16 [B4,A5]/16 F5/16 G5/16 A5/16 G5/16 F5/16', // 81
    '[C5,C6]/16 [C5,C6]/16 [C5,C6]/q [C5,A5]/8', // 82
    '[C5,G5]/8 [E4,G4]/16 [E4,G4]/16 [E4,G4]/8 [E4,G4]/8', // 83
    '[D4,F4]/8 [C#4,E4]/16 [D4,F4]/16~ [D4,F4]/16 [C#4,E4]/16 [D4,F4]/8', // 84
    'r/16r A4/16 [F4,D5]/16 A4/16 C5/16 D5/16 C5/16 A4/16', // 85
    '[E4,G4]/8 [D#4,F#4]/16 [E4,G4]/16~ [E4,G4]/16 [D#4,F#4]/16 [E4,G4]/8', // 86
    'r/16r C5/16 [G4,E5]/16 C5/16 D5/16 E5/16 D5/16 C5/16', // 87
    'A4/16 G#4/16 A4/16 [A4,G5]/16~ [A4,G5]/16 [A4,F5]/8 [A4,C5]/16', // 88
    '[G4,E5]/16 D#5/16 E5/16 A5/16~ A5/16 C6/16 G5/16 E5/16', // 89
    '[F#4,C5]/8 [F#4,C5]/8 [F4,B4,E5]/16 [F4,B4,D5]/8 [E4,G4,C5]/16~', // 90
  ],
  bass: [
    'F2/8 [F3,A3]/8 A2/8 [F3,A3]/8', // 76
    'F2/8 [F3,A3]/8 A2/8 [F3,A3]/8', // 77
    'C3/8 [E3,G3,C4]/8 G2/8 [E3,G3,C4]/8', // 78
    'C3/8 [E3,G3,C4]/8 G2/8 [E3,G3,C4]/8', // 79
    'G2/8 [F3,G3,B3]/8 B2/8 [F3,G3,B3]/8', // 80
    'G2/8 [F3,G3,B3]/8 D3/8 [F3,G3,B3]/8', // 81
    '[D#3,F#3,C4]/8 [D#3,F#3,C4]/q [D#3,F#3,C4]/8', // 82
    '[E3,G3,C4]/8 r/8r r/qr', // 83
    'F2/8 [F3,A3]/8 A2/8 [F3,A3]/8', // 84
    'F2/8 [F3,A3]/8 A2/8 [F3,A3]/8', // 85
    'C3/8 [E3,G3,C4]/8 G2/8 [E3,G3,C4]/8', // 86
    'C3/8 [E3,G3,C4]/8 G2/8 [E3,G3,C4]/8', // 87
    '[F2,F3]/8 [D2,D3]/8 [E2,E3]/8 [F2,F3]/8', // 88
    '[G2,G3]/8 [G3,C4,E4]/8 [F#3,C4,D#4]/8 [G3,C4,E4]/8', // 89
    '[A2,A3]/8 [D2,D3]/8 [G2,G3]/8 [B2,B3]/8', // 90
  ],
});
const D_END1 = part({
  treble: [
    '[E4,G4,C5]/8 [E4,G4]/16 [E4,G4]/16 [E4,G4]/8 [E4,G4]/8', // 91
  ],
  bass: [
    '[C3,C4]/8 r/8r r/qr', // 91
  ],
});
const D_END2 = part({
  treble: [
    '[E4,G4,C5]/q [C5,E5,G5,C6]/8 r/8r', // 92
  ],
  bass: [
    '[C3,C4]/8 [G2,G3]/8 [C2,C3]/8 r/8r', // 92
  ],
});

/**
 * The second strain is marked "Repeat 8va": the right hand plays it an octave
 * higher the second time. The chord that ends that pass is still up there
 * when the second ending begins, so the ending holds it before dropping back.
 */
const B_END2_AFTER_8VA: Hands = {
  treble: '8va [E5,C6]/q~ [E5,C6]/8 loco D4/16 D#4/16',
  bass: B_END2.bass,
};

const ENTERTAINER_PARTS: PiecePart[] = [
  INTRO,
  { ...A, repeatStart: true },
  { ...A_END1, volta: 1, repeatEnd: true },
  { ...A, repeatStart: true },
  { ...A_END2, volta: 2 },
  { ...B, repeatStart: true },
  { ...B_END1, volta: 1, repeatEnd: true },
  { ...B, repeatStart: true, ottava: true },
  { ...B_END2_AFTER_8VA, volta: 2 },
  A_REPRISE,
  { ...C, key: 'F', repeatStart: true },
  { ...C_END1, key: 'F', volta: 1, repeatEnd: true },
  { ...C, key: 'F', repeatStart: true },
  { ...C_END2, key: 'F', volta: 2 },
  BRIDGE,
  { ...D, repeatStart: true },
  { ...D_END1, volta: 1, repeatEnd: true },
  { ...D, repeatStart: true },
  { ...D_END2, volta: 2 },
];

const DEFINITIONS: PieceDefinition[] = [
  {
    id: 'entertainer',
    title: 'The Entertainer',
    composer: 'Scott Joplin (1902)',
    description: 'The whole rag as first published: introduction, four strains and every repeat. "Not fast", as Joplin marked it.',
    key: 'C',
    timeSignature: [2, 4],
    tempo: 76,
    parts: ENTERTAINER_PARTS,
  },
  {
    id: 'moonlight',
    title: 'Moonlight Sonata',
    composer: 'Ludwig van Beethoven (1801), Piano Sonata No. 14, first movement',
    description: 'The opening bars: a slow wash of broken chords, then the melody enters on a repeated G sharp.',
    key: 'E',
    keyLabel: 'C sharp minor, 4 sharps',
    timeSignature: [12, 8],
    tempo: 52,
    treble: [
      'G#3/8 C#4/8 E4/8 G#3/8 C#4/8 E4/8 G#3/8 C#4/8 E4/8 G#3/8 C#4/8 E4/8',
      'G#3/8 C#4/8 E4/8 G#3/8 C#4/8 E4/8 G#3/8 C#4/8 E4/8 G#3/8 C#4/8 E4/8',
      'A3/8 C#4/8 E4/8 A3/8 C#4/8 E4/8 A3/8 D4/8 F#4/8 A3/8 D4/8 F#4/8',
      'G#3/8 B#3/8 F#4/8 G#3/8 B#3/8 F#4/8 G#3/8 C#4/8 E4/8 G#3/8 C#4/8 D#4/8',
      '[G#3,G#4]/8 C#4/8 E4/8 G#3/8 C#4/8 E4/8 [G#3,G#4]/8 C#4/8 [E4,G#4]/8 [G#3,G#4]/8 C#4/8 E4/8',
      '[G#3,G#4]/8 C#4/8 E4/8 G#3/8 C#4/8 E4/8 G#3/8 C#4/8 E4/8 G#3/8 C#4/8 E4/8',
      '[A3,A4]/8 C#4/8 E4/8 A3/8 C#4/8 E4/8 A3/8 D4/8 F#4/8 A3/8 D4/8 F#4/8',
      '[G#3,G#4]/8 B#3/8 F#4/8 G#3/8 B#3/8 F#4/8 [G#3,G#4]/8 C#4/8 E4/8 G#3/8 C#4/8 D#4/8',
    ].join(' | '),
    bass: [
      '[C#2,C#3]/wd',
      '[B1,B2]/wd',
      '[A1,A2]/hd [F#1,F#2]/hd',
      '[G#1,G#2]/hd [G#1,G#2]/hd',
      '[C#2,C#3]/wd',
      '[C#2,C#3]/wd',
      '[A1,A2]/hd [F#1,F#2]/hd',
      '[G#1,G#2]/hd [G#1,G#2]/hd',
    ].join(' | '),
  },
  {
    id: 'canon',
    title: 'Canon in D',
    composer: 'Johann Pachelbel (c. 1680)',
    description: 'The ground bass repeats every two bars while the melody grows from half notes to quarters to eighths.',
    key: 'D',
    timeSignature: [4, 4],
    tempo: 60,
    treble: [
      'F#5/h E5/h',
      'D5/h C#5/h',
      'B4/h A4/h',
      'B4/h C#5/h',
      'D4/q F#4/q A4/q G4/q',
      'F#4/q D4/q F#4/q E4/q',
      'D4/q B3/q D4/q A4/q',
      'G4/q B4/q A4/q G4/q',
      'F#4/q D4/q E4/q C#5/q',
      'D5/q F#5/q A5/q A4/q',
      'B4/q G4/q A4/q F#4/q',
      'D4/q D5/q D5/q C#5/q',
      'D5/8 C#5/8 D5/8 D4/8 C#4/8 A4/8 E4/8 F#4/8',
      'D4/8 D5/8 C#5/8 B4/8 C#5/8 F#5/8 A5/8 B5/8',
      'G5/8 F#5/8 E5/8 G5/8 F#5/8 E5/8 D5/8 C#5/8',
      'B4/8 A4/8 G4/8 F#4/8 E4/8 G4/8 F#4/8 E4/8',
    ].join(' | '),
    bass: Array.from({ length: 4 }, () => ['[D3,F#3]/h [A2,C#3]/h', '[B2,D3]/h [F#2,A2]/h', '[G2,B2]/h [D2,F#2]/h', '[G2,B2]/h [A2,C#3]/h'].join(' | ')).join(' | '),
  },
];

export const PIECES: Piece[] = DEFINITIONS.map(parsePiece);

export function pieceById(id: string): Piece | undefined {
  return PIECES.find((p) => p.id === id);
}
