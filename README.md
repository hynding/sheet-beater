# Sheet Beater

Learn to read sheet music by playing it. A note appears on the staff, you play it on the piano keyboard at the bottom of the screen, and the app tells you straight away whether you were right. Sessions end with a results screen that shows accuracy, speed, streaks and the notes that need more work.

Runs in any modern browser (desktop or mobile, designed for landscape) and ships as native Android and iOS apps through Capacitor, ready to sign and submit to Google Play and the App Store.

## Features

**Learn**: a guided path of 8 units and 37 lessons, each introducing one idea with a short teaching card (and a preview staff with named notes) before the exercise. Lessons earn up to three stars (accuracy for the first, speed or timing precision for the rest) and each star unlocks the next lesson. Progress is saved on the device.

1. The treble clef: landmarks, lines, spaces, the whole staff, ledger lines
2. The bass clef: the same journey
3. The grand staff: both clefs, middle C from both sides, notes written on either staff
4. Reading phrases: several notes at a time, reading by step and skip
5. Sharps and flats, including accidentals that last for the bar
6. Key signatures from one to four sharps or flats, naturals that cancel them
7. Chords: intervals, triads, inversions, in keys
8. Rhythm: a metronome counts in and a cursor crosses the bar; quarter, half, whole and eighth notes, rests, 3/4 time

**Adaptive practice**: the app remembers how well each staff position is read (accuracy and speed, stored on the device). Single-note sessions lean toward the positions you miss, a missed note or chord comes back a few prompts later in the same session, and once there are at least three weak notes the Learn tab offers a "weak spots" session made only of them.

**Progress**: a fourth tab with the current and best daily streak, total practice time, overall accuracy, lessons and stars, a 14-day activity chart and a map of accuracy for every staff position practiced (with a table view). Everything is stored on the device and can be erased from the same tab.

**Rhythm timing**: rhythm exercises judge each note against what the player hears, not what was scheduled. The app subtracts the audio output delay the browser reports, or a personal value from a twelve-click tap-along calibration (Free practice options, rhythm lesson cards and the results screen all link to it). Strictness is selectable (relaxed, normal, strict), a press is matched to the nearest note so a late note is scored as late rather than as early for the next one, and a first note played right on the downbeat is never dropped.

**Microphone input (experimental)**: with the 🎤 button on, the app listens for notes played on an acoustic piano and treats them as key presses in lessons, free practice and play-along. Pitch is detected on the device with the YIN method and nothing is recorded or sent anywhere. It hears one note at a time, so chords have to be rolled and heavy pedal confuses it. While the microphone is on the app stays silent apart from the metronome, whose clicks are tuned between semitones so they are never mistaken for a note. The browser version needs HTTPS and a one-time permission; the native projects declare the microphone permission (Android `RECORD_AUDIO`, iOS `NSMicrophoneUsageDescription`), which the store listings' privacy sections must mention. The note tracker is built around how real pianos behave: the level gate follows the room, a held note's beating is not mistaken for a new strike, a strike is credited to the note that follows it, and a brief flip to an overtone is ignored.

It is verified against recordings of two real grands (a Steinway from the University of Iowa Musical Instrument Samples and the Salamander Yamaha C5), run through the app's own detection code and, assembled into melodies, through the browser's microphone path into the running app. At normal dynamics every single note from C2 to C7 is heard exactly once, at 48 and 44.1 kHz and through a phone-style band-limited simulation; held notes, repeats after a damper gap, steps, thirds and octave leaps score 98% across 831 cases. Known limits: very soft playing far from the microphone can fall under the gate, a key struck again with the pedal down is caught about 19 times in 20, and with loud background noise (the piano less than about 20 dB above it) first notes are missed, low ones especially. It has not yet been tried on a physical phone in a room.

**Free play**: an open piano with sound, MIDI and computer-keyboard input, plus a player piano with three pieces written out in full. The Entertainer (Scott Joplin) is the complete rag as first published in 1902, all 152 bars with the repeats played out: both hands note for note, with the ties, octave chords, first and second endings, the second strain's "repeat 8va" and the trio's change to F. Its notes follow the [Mutopia Project's public-domain engraving](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=263) of the first edition and were checked against that edition's 2,621 key strikes; slurs, accents and dynamics are not shown. The first movement of the Moonlight Sonata (Beethoven) is complete too: all 69 bars in cut time, with the triplets, the melody as a second voice above them, the left hand's octaves and the passages where the upper staff changes to the bass clef; its 1,144 key strikes and their lengths were checked against the engraving it was converted from. Canon in D (Pachelbel) is in its original key, all 57 bars: the first violin's part, thirty-second notes included, over the bass that repeats 28 times; the second and third violins, which play the same music two and four bars later, and the keyboard player's chords are left out. A bar with many notes is drawn a little smaller so that they stay apart. Where each score comes from is listed under [Music credits](#music-credits). Several keys can be pressed together, on a touch screen, a MIDI keyboard or the computer keyboard, and a chord in play-along counts whether its notes land together or one after another. *Listen* plays the piece with the keys lit up and the score following along with a cursor; *Play along* waits for you to play each note of the hand you choose (right, left or both) while the app plays the rest. The next bar is always shown beside the current one for reading ahead, a seek bar jumps to any bar while stopped or playing, and tempo and looping are adjustable. Pieces are written in a compact text notation in `src/music/pieces.ts`, `moonlight.ts` and `canon.ts` (notes, chords, ties, triplets, a second voice per staff, notes that cross to the other staff, clef changes, 8va, repeats and key changes), so adding one is a matter of typing out the bars.

**Free practice**: five presets plus a fully custom mix of exercise type (single notes, phrases, chords, rhythm), staff, ledger lines, accidentals, key signatures, chord shapes, tempo, time signature, note values, session length and a per-note timer.

- Treble, bass or grand staff, rendered with [VexFlow](https://www.vexflow.com/).
- On-screen piano that scales to the screen. Key width follows the note range of the session; the keyboard height is a start-screen setting (small, medium, large). If keys would get too small to tap, the keyboard keeps a minimum key size and scrolls sideways.
- Four ways to play: tap the on-screen keys, use the computer keyboard (`A`–`K` white keys, `W E T Y U` black keys, `Z`/`X` shift octave), plug in a MIDI keyboard (Web MIDI, Chrome and Edge), or play a real piano near the microphone.
- Built-in synth so every key you press is heard; after a mistake the correct note is played and highlighted.
- Key names on the piano: always, never, or only on keys you have missed.
- Results screen with accuracy, response times (or on-the-beat precision for rhythm), best streak, weakest notes, every miss, stars earned and a one-tap "next lesson" or "try the next level".
- Installable PWA with a landscape manifest; settings persist between visits.

## Music credits

The three pieces are in the public domain. The notes were converted from engravings published by the [Mutopia Project](https://www.mutopiaproject.org/), and two of those engravings carry Creative Commons licences that apply to the files made from them:

| Piece | File | Engraving | Licence of the engraving |
| --- | --- | --- | --- |
| The Entertainer | `src/music/pieces.ts` | [Mutopia piece 263](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=263), from the 1902 first edition | Public domain |
| Moonlight Sonata, first movement | `src/music/moonlight.ts` | [Mutopia piece 276](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=276), typeset by Stewart Holmes from the Berners edition of 1908 | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) |
| Canon in D | `src/music/canon.ts` | [Mutopia piece 2047](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=2047), typeset by Michael Fischer v. Mollard from the copy at IMSLP | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

What was changed: the notes were converted to this app's notation; fingerings, slurs, dynamics and text were left out; of the Canon, only the first violin and the bass were kept. `src/music/moonlight.ts` is an adaptation of a share-alike work and is offered under the same licence, CC BY-SA 2.5. The app shows each credit on the piece's card.

## Loading and bundle

The start screen ships in a small startup bundle (about 96 kB gzipped). The engraving library and its music font (about 390 kB gzipped) live in a separate `notation` chunk that is fetched in the background once the start screen has painted, and on demand if a notation screen is opened first. The service worker precaches both, so repeat visits and the installed app load from cache. On a simulated slow phone connection the start screen became usable in about a third of the time it took before the split.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173, also reachable on your LAN for phone testing
npm test           # unit tests (vitest)
npm run typecheck
npm run build      # production build in dist/
npm run preview    # serve the production build
```

## Mobile apps (App Store and Google Play)

The web build is the app. [Capacitor](https://capacitorjs.com/) wraps it in a native shell, and the `android/` and `ios/` projects are committed so they can be built, signed and uploaded like any other native app. Both are locked to landscape (Android manifest and iOS `Info.plist`), and the icons and splash screens are generated from the source images in `assets/`.

```bash
npm run cap:sync       # build the web app and copy it into android/ and ios/
npm run cap:android    # same, then open Android Studio
npm run cap:ios        # same, then open Xcode (macOS only)
npm run cap:assets     # regenerate icons and splash screens after editing assets/
```

Every time the web code changes, run `npm run cap:sync` before building the native apps.

### Before the first store upload

1. **Choose the final app id.** It is `com.sheetbeater.app` today and cannot be changed after publishing. Update it in `capacitor.config.json`, in `android/app/build.gradle` (`applicationId` and `namespace`), move `android/app/src/main/java/com/sheetbeater/app/MainActivity.java` to match the new package, and set the Bundle Identifier in Xcode (`ios/App/App.xcodeproj`).
2. **Versions.** Android: `versionCode` (must increase on every upload) and `versionName` in `android/app/build.gradle`. iOS: Marketing Version and Build in Xcode's target settings.
3. **Developer accounts.** Google Play Console (one-time registration fee) and the Apple Developer Program (yearly fee). iOS builds need a Mac with Xcode.

### Android: release build for Google Play

1. Create an upload keystore once and keep it safe; losing it means you cannot update the app:
   ```bash
   keytool -genkey -v -keystore upload-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
   ```
2. Point Gradle at it without committing secrets. Create `android/keystore.properties` (git-ignored):
   ```
   storeFile=/absolute/path/to/upload-keystore.jks
   storePassword=...
   keyAlias=upload
   keyPassword=...
   ```
   and add a `signingConfigs.release` block in `android/app/build.gradle` that reads those values, or configure signing in Android Studio under Build > Generate Signed Bundle.
3. Build the bundle: `cd android && ./gradlew bundleRelease`. The `.aab` lands in `android/app/build/outputs/bundle/release/`.
4. In Play Console create the app, complete the store listing, content rating and data safety forms (this app collects no data and makes no network requests after install), then upload the bundle to an internal testing track first and promote it to production.

### iOS: release build for the App Store

1. `npm run cap:ios` opens the project in Xcode. The iOS project uses Swift Package Manager, so no CocoaPods install is needed.
2. In the App target: set the Team, Bundle Identifier, Marketing Version and Build. Signing can stay on "Automatically manage signing".
3. Product > Archive, then Distribute App > App Store Connect. Alternatively run `npx cap build ios` with signing details in `capacitor.config.json`.
4. In App Store Connect create the app record, fill in the listing, privacy details (no data collected) and screenshots in landscape, attach the build and submit for review. TestFlight lets you test the same build on devices first.

### What differs from the browser version

- Web MIDI is not available inside the native WebView, so MIDI keyboards only work in Chrome and Edge on desktop. A native MIDI plugin would be needed for mobile MIDI support. Microphone input is the way to use a real instrument on phones and tablets.
- The service worker is only registered in the browser; the native shell ships its own copy of the web build.
- The Android app hides the status and navigation bars so the staff and keyboard get the whole screen; a swipe from the edge shows them briefly. Android shows its own one-time "Viewing full screen" tip the first time.
- `.github/workflows/mobile.yml` builds a debug APK on Ubuntu and an unsigned simulator build on macOS for every push, so both native projects are checked continuously. Release signing is deliberately left out of CI.
- `.github/workflows/device-checks.yml` runs the app where it ships, on GitHub's hosted machines, and uploads screenshots as artifacts:
  - **Safari's and Firefox's engines** run the smoke checks in `e2e/checks.cjs`: the start screen, notation with the music font, a whole lesson answered correctly, layout, a rhythm lesson on the audio clock, the player piano and play along, and the microphone switch.
  - **The Android app** is installed in an emulator and the same checks run inside its web view, including the system microphone dialog.
  - **The iOS app** is launched in a simulator and driven by touch with [Maestro](https://maestro.mobile.dev) from `e2e/ios/flow.yaml`. The flow turns the simulator to landscape first: a simulator starts upright, where a landscape-only app draws sideways and taps aimed at landscape positions miss.

  To run the browser checks locally: `npm run build && npx vite preview --port 4173`, then `node e2e/browser.cjs chromium http://localhost:4173/ phone` with Playwright installed. Emulators have no real microphone or speaker, so sound quality, real microphone levels and Bluetooth delay still need a device in hand.

## Project layout

```
src/
  music/        pitch helpers, key signatures, session config and presets, prompt generator,
                score notation and the player-piano pieces (unit tested)
  curriculum/   lesson content and progress/stars/unlocking (unit tested)
  state/        input judging (timing, chords), session summaries, per-note mastery and retry scheduling (unit tested)
  audio/        Web Audio synth, metronome clicks, the player-piano scheduler and pitch detection (unit tested)
  input/        Web MIDI, computer-keyboard and microphone hooks
  components/   Staff (VexFlow) and Piano
  screens/      Start (Learn path, Free practice, Free play), Lesson intro, Practice, Free play and Results screens
e2e/           device checks: shared smoke checks, browser and Android runners, the iOS touch flow
android/        Capacitor Android project (open in Android Studio)
ios/            Capacitor iOS project (open in Xcode, macOS only)
assets/         source images for app icons and splash screens
```
