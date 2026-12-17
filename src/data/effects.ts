// What each plugin's page says: every plugin but Synth, which has a page of its own. The name,
// colours, summary, screenshot and downloads come from plugins.ts and the releases.

export interface Effect {
  /** For search results and link previews. */
  description: string;
  /** "What's in it": each paragraph opens with a bold phrase. */
  features: { lead: string; text: string }[];
  /** Where it is in Logic, and anything to set up there. */
  logic: string;
  /** The free libraries made for it. */
  libraries: string[];
  /** In place of the line about the sound browser, for a plugin without one. */
  browser?: string;
  /** More screenshots, under the first: another page of the plugin, say. */
  shots?: { src: string; size: [number, number]; alt: string }[];
}

export const effects: Record<string, Effect> = {
  phaser: {
    description: 'Phaser by Machai, a free phaser for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'The response graph', text: 'draws the notches as they are now, and how far the LFO sweeps them, so you see what you hear.' },
      { lead: 'Two to twelve stages', text: 'with centre, depth, feedback (positive or negative) and stereo spread, from a gentle four-stage swirl to a deep jet sweep.' },
      { lead: 'The LFO', text: 'runs free in Hz or in time with your song, in six shapes from sine to sample-and-hold, with the right channel up to half a cycle behind the left.' },
      { lead: 'Mix and output', text: 'with meters, so you can blend it in under a part rather than over it.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › Phaser in a channel’s Audio FX slot. If it isn’t listed, rescan it in Logic Pro › Settings › Plug-in Manager.',
    libraries: ['Classic Phasers by Machai', 'Rhythmic Phasers by Machai'],
  },
  sidechain: {
    description: 'Sidechain by Machai, a free sidechain and ducking effect for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'Draw the duck', text: 'by dragging its points on the graph, or start from seven ready-made shapes, from a soft pump to a hard gate.' },
      { lead: 'Three ways to set it off:', text: 'in time with your song, from 1/16 triplets to two bars with dotted lengths in between; on each MIDI note; or on each hit in a sidechain input, above a threshold you set.' },
      { lead: 'The envelope', text: 'has depth (up to full silence), attack, hold, release and curve, plus a mix to keep some of the dry signal.' },
      { lead: 'Meters', text: 'show the input, how much it is turning down right now, and the output.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › Sidechain in a channel’s Audio FX slot. To duck under a kick, choose the kick’s track in the Side Chain menu at the top of the plugin window and set the trigger to Audio.',
    libraries: ['Pumps by Machai', 'Ducking by Machai'],
  },
  eq: {
    description: 'EQ by Machai, a free six-band EQ with a spectrum analyzer for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'Six bands', text: 'each a bell, low or high shelf, low or high cut (12, 24 or 48 dB per octave) or notch, each switched on and off with its dot.' },
      { lead: 'Shape it on the curve:', text: 'drag a point to move a band, scroll over it to change its width, and double-click the graph to add one.' },
      { lead: 'The analyzer', text: 'draws what comes in and what goes out behind the curve, so you can see the result of every move.' },
      { lead: 'What you draw is what you hear:', text: 'the curve is the filters’ real response, the one the audio goes through.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › EQ in a channel’s Audio FX slot. If it isn’t listed, rescan it in Logic Pro › Settings › Plug-in Manager.',
    libraries: ['Mixing by Machai', 'Master and Tone by Machai'],
  },
  gate: {
    description: 'Gate by Machai, a free noise gate with sidechain and MIDI keying for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'See where it opens:', text: 'the last few seconds of sound scroll past, with what the gate let through on top, and you drag its open and close lines up and down over them.' },
      { lead: 'Three things to listen to:', text: 'the sound itself, a sidechain input (a kick to open a bass, say), or MIDI notes, which hold it open while they play, for gated, rhythmic parts.' },
      { lead: 'The envelope', text: 'has attack, hold, release and range, how far it closes, from a gentle dip to silence. Lookahead opens it just before each hit, so nothing is cut off.' },
      { lead: 'A key filter', text: 'lets it hear only part of the sound, the kick under a hi-hat spill, say, and Listen plays what it hears. Flip turns it round, to let through only what’s quiet.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › Gate in a channel’s Audio FX slot. To open it from another track, choose that track in the Side Chain menu at the top of the plugin window and set Detect to Sidechain; for MIDI, insert it as a MIDI-controlled effect and send it a track’s notes.',
    libraries: [],
  },
  chorus: {
    description: 'Chorus by Machai, a free multi-voice chorus for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'Place every voice:', text: 'drag each one across the stereo field to pan it, and up or down to set its level. Its trail shows how far the LFO carries it.' },
      { lead: 'Two to six voices', text: 'swept a share of a turn apart, so they never move together: from a gentle doubling to a wide, shimmering ensemble.' },
      { lead: 'Three flavours:', text: 'Classic, Ensemble with the faster shimmer of a string machine, and Dimension’s open, hollow width.' },
      { lead: 'The LFO', text: 'runs free in Hz or in time with your song, in six shapes, with depth, delay, feedback and tone to colour it.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › Chorus in a channel’s Audio FX slot. If it isn’t listed, rescan it in Logic Pro › Settings › Plug-in Manager.',
    libraries: [],
  },
  delay: {
    description: 'Delay by Machai, a free stereo and ping-pong delay for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'Every repeat drawn:', text: 'left above the line and right below, fading as the feedback takes them, so you see the rhythm before you hear it.' },
      { lead: 'Stereo, ping-pong or mono,', text: 'in milliseconds or in time with your song, from 1/32 to a bar with dotted and triplet lengths, each side its own or linked.' },
      { lead: 'Tone the repeats:', text: 'a low and high cut you drag on the curve, a drive that saturates them more on every pass, and wow for a tape’s wobble.' },
      { lead: 'Ducking', text: 'lowers the echoes while you play and brings them up in the gaps, so they fill the space without clouding the part.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › Delay in a channel’s Audio FX slot, or on a bus for a send. Synced times follow Logic’s tempo.',
    libraries: [],
  },
  reverb: {
    description: 'Reverb by Machai, a free algorithmic reverb for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'The decay drawn:', text: 'the early reflections, then the tail as it falls, with the highs’ quicker fade dashed beside it, so you see how long it rings and how dark it gets. After each hit, the real tail is traced over it live.' },
      { lead: 'Four spaces,', text: 'hall, room, plate and chamber, each with its size, decay, pre-delay, diffusion and motion to keep the tail moving.' },
      { lead: 'Tone the tail:', text: 'a low and high cut you drag on the curve, and damping, so the highs die away before the lows, as in a real room.' },
      { lead: 'Freeze', text: 'holds the tail where it is, for as long as you like, and lets nothing new in: a pad from any sound.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › Reverb in a channel’s Audio FX slot, or on a bus for a send with Mix at 100%.',
    libraries: [],
  },
  compressor: {
    description: 'Compressor by Machai, a free compressor with sidechain for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'See what it takes:', text: 'the last few seconds of sound scroll past, what went in, what came out and the gain it took hanging from the top, with the threshold to drag over them.' },
      { lead: 'The curve', text: 'shows the ratio and the soft knee, with a dot where your signal sits on it now. Drag the knee to move the threshold and the top to change the ratio.' },
      { lead: 'Four characters:', text: 'Clean, Glue for a mix bus, Opto’s slow, smooth release, and Punch, which lets the hits through. Peak or RMS, and an automatic release that slows after long stretches.' },
      { lead: 'A sidechain', text: 'with a low cut, so a kick or a bass doesn’t set it off on its own, stereo link, mix for parallel compression, and automatic makeup gain.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › Compressor in a channel’s Audio FX slot. To duck it from another track, choose that track in the Side Chain menu at the top of the plugin window.',
    libraries: [],
  },
  limiter: {
    description: 'Limiter by Machai, a free limiter with loudness metering for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'Nothing passes the ceiling:', text: 'it looks ahead and brings the level down before each peak arrives, so a mix gets loud without clipping. True peak catches the peaks between samples too.' },
      { lead: 'See what it takes off:', text: 'what goes in and what comes out, drawn as a waveform with the ceiling across it and the gain taken from the top.' },
      { lead: 'Loudness for streaming:', text: 'integrated and short-term loudness in LUFS, true peak and range, measured as broadcasters and streaming services do, with the last 30 seconds against −14 LUFS.' },
      { lead: 'Three characters,', text: 'Transparent, Punchy and Loud, with release, lookahead and stereo link to tune it.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › Limiter as the last plugin on the Stereo Out channel. Logic allows for its 10 ms of lookahead on its own.',
    libraries: [],
  },
  flanger: {
    description: 'Flanger by Machai, a free stereo flanger for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'See the comb move:', text: 'the notches the flanger carves are drawn as they are now, sliding up and down as the delay sweeps.' },
      { lead: 'Three modes:', text: 'Classic, Inverted for a hollower sweep, and Vibrato, the delayed sound alone, for a wobble in pitch.' },
      { lead: 'Through zero', text: 'delays the dry sound too, so the sweep passes it and cancels completely: the tape flange of the old studio trick.' },
      { lead: 'The LFO', text: 'runs free in Hz or in time with your song, in six shapes, with the right side up to half a cycle behind the left. Feedback goes through a tone control.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › Flanger in a channel’s Audio FX slot. Synced rates follow Logic’s tempo.',
    libraries: [],
  },
  'trance-gate': {
    description: 'Trance Gate by Machai, a free step gate and stutter effect for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'Draw the pattern:', text: 'click a step to open it, drag it up or down for its level, or start from one of the ready-made patterns. Up to 32 steps, in time with your song.' },
      { lead: 'Repeat any step:', text: 'click the marker above it to cut it into two, three or four, each replaying the start of the step as a stutter.' },
      { lead: 'Shape the repeats:', text: 'fade each one quieter than the last, swing them between left and right, and bend them up or down in pitch for builds and fills.' },
      { lead: 'The shape of each step', text: 'has an attack, a length and a release you drag on the graph, from hard chops to soft pumping, with swing and depth.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › Trance Gate in a channel’s Audio FX slot. The steps follow Logic’s tempo and lock to the bar while it plays.',
    libraries: [],
  },
  arpeggiator: {
    description: 'Arpeggiator by Machai, a free arpeggiator for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'See what it plays:', text: 'a piano roll draws every note the pattern will play from the notes you hold, with a playhead, so you know what you’ll hear before you hear it.' },
      { lead: 'Nine orders', text: 'over one to four octaves: up, down, up and back, from the outside in or the inside out, as you played them, at random, or whole chords at a time.' },
      { lead: 'Draw the steps:', text: 'up to 32, each with its own velocity. Click one to rest it, click its marker to repeat it two, three or four times as a ratchet, ⌥-click to tie it into the next, or shift it an octave up or down.' },
      { lead: 'The feel', text: 'is yours: gate length, swing, how much the step velocities count, how much quieter each repeat is, and a touch of humanize. Hold keeps playing after you let go.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › Arpeggiator in a software instrument channel’s MIDI FX slot. The steps follow Logic’s tempo and lock to the beat while it plays.',
    libraries: [],
  },
  granular: {
    description: 'Granular by Machai, a free granular effect for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'Grains of anything:', text: 'put it on a synth, a vocal, a drum loop or a whole mix. It keeps the last quarter of a second to eight seconds of what comes in, and plays it back as a cloud of short grains, mixed with the dry sound as much as you like.' },
      { lead: 'See the grains:', text: 'the input scrolls in from the right, with every grain playing over it as loud as it is right now, and the stretch they may start from shaded either side of the position. Click or drag on it to reach further back.' },
      { lead: 'Shape the cloud:', text: 'position, spray, size from 5 ms to a second, density from 1 to 200 grains a second or in time with your song, pitch, random detune, stereo spread and how many play backwards, in Hann, triangle, Tukey or rectangle windows with skew.' },
      { lead: 'Freeze and feedback:', text: 'freeze holds what it has, so the grains keep playing while the track moves on. Feedback sends the grains back in for washes and shimmer that keep growing, without running away.' },
      { lead: 'Move it:', text: 'four LFOs and a follower that tracks how loud the input is, in an eight-slot matrix you fill by dragging a source onto a knob, then a filter the grains can go through or skip, and distortion, chorus, delay and reverb.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › Granular in any track’s Audio FX slot, or on a bus to send several tracks to one cloud.',
    libraries: [],
  },
  'drum-machine': {
    description: 'Drum Machine by Machai, a free drum machine and sampler for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'The whole beat on one grid:', text: 'a row for each of the eight pads and a column for each step. Click a step to play it, drag it up or down for its velocity, and repeat any step up to four times under the grid.' },
      { lead: 'Synthesised or sampled:', text: 'each pad is one of ten drum voices (909 and 808 kicks, snare, clap, hats, toms, rim and cowbell) with tune, decay, pitch sweep, click, drive, tone and noise, or a WAV of your own, saved inside the project and the kit.' },
      { lead: 'Four patterns', text: 'of up to 32 steps, which your song can switch between, with swing, and rows that can loop over lengths of their own against the others. The steps follow the song while it plays.' },
      { lead: 'A mixer and effects:', text: 'a fader, pan, mute and solo for each pad, a send to a ping-pong delay into a reverb, and drive and a glue compressor on the master. The hats choke each other.' },
    ],
    logic: 'In Logic, choose AU Instruments › Machai › Drum Machine on a software instrument track. The steps follow Logic’s tempo while it plays; to play the pads from a region instead, use the General MIDI drum notes, C1 for the kick and D1 for the snare.',
    libraries: [],
  },
  drive: {
    description: 'Drive by Machai, a free saturation and distortion effect for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'One setting, drawn three ways:', text: 'the curve, with a dot to drag to drive harder and a white dot where your signal peaks; the waveform before and after; and the harmonics it adds.' },
      { lead: 'Seven shapes:', text: 'tape, tube, clip, diode, fold, fuzz, and a crush of bits and rate, each with a character that changes how it bends, and a bias for warmer, even harmonics.' },
      { lead: 'It answers how you play:', text: 'Bloom drives harder as notes hold, and Sag lowers the headroom when you hit it hard, like an amp running out of power.' },
      { lead: 'Before and after:', text: 'a low and high cut shape what goes in, a tone tilt and an air shelf what comes out. It runs at four times the sample rate so the top end stays clean, and auto gain keeps the level steady as you drive it.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › Drive in a channel’s Audio FX slot. Logic allows for its small delay, 31 samples, on its own.',
    libraries: [],
  },
  analyzer: {
    description: 'Analyzer by Machai, a free spectrum, loudness and stereo analyzer for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'The spectrum', text: 'from 20 Hz to 20 kHz, fast or slow, with peaks that hold and fall, and a tilt of up to 6 dB an octave so a balanced mix reads flat. Hover it to read a frequency and its level.' },
      { lead: 'Against a reference:', text: 'another track on the sidechain, drawn behind yours, or a snapshot of this one that Hold keeps with the project, to compare before and after.' },
      { lead: 'Loudness for streaming:', text: 'momentary, short-term and integrated loudness in LUFS, true peak and range, with the last 30 seconds against a streaming, CD or film target.' },
      { lead: 'The stereo image:', text: 'a vectorscope, the width in each octave, and how alike left and right are, so you see a mix that will fall apart in mono. It changes nothing, so it can go anywhere.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › Analyzer in a channel’s Audio FX slot, or last on the Stereo Out to see the whole mix. To compare with a reference track, choose that track in the Side Chain menu at the top of the plugin window.',
    libraries: [],
  },
  gain: {
    description: 'Gain by Machai, a free gain and stereo utility for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'One big knob', text: 'over ±12, ±24 or ±48 dB, with meters in and out for each side. Shift drags it finely, and scrolling nudges it by half a dB.' },
      { lead: 'Stereo tools:', text: 'width from mono to twice as wide, pan, bass mono below a frequency you choose, phase flip for either side, swap, mono, DC cut and mute.' },
      { lead: 'Match loudness', text: 'listens for five seconds and sets the gain so what comes out is as loud as what went in, after the stereo tools have changed it.' },
      { lead: 'Small enough for every track:', text: 'a compact window, and everything glides, so nothing clicks. It adds no delay.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › Gain in a channel’s Audio FX slot: first to set the level going in, or last to set it going out.',
    libraries: [],
  },
  tuner: {
    description: 'Tuner by Machai, a free guitar, bass and chromatic tuner for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'Read it from across the room:', text: 'the note, big, with how many cents flat or sharp and its frequency, and a needle over ±50 cents. Each string ticks once it has stayed in tune for half a second.' },
      { lead: 'A strobe for fine work:', text: 'four bands drift left when you’re flat and right when you’re sharp, at a speed you choose, and stand still when you’re in tune.' },
      { lead: 'Sixteen tunings', text: 'for guitar (standard, drop D and C, DADGAD, open G, D and E), bass (four and five strings, drop D), ukulele (standard, low G and baritone), violin, viola and cello, or chromatic for any note. A4 from 430 to 450 Hz, and Transpose, ±12 semitones, for an instrument tuned down.' },
      { lead: 'Mute output', text: 'silences the track while you tune a live instrument. Otherwise the sound passes through untouched, with no latency, so it can stay on the channel.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › Tuner first in the Audio FX slots of the track your instrument comes in on, and pick the tuning at the top of the window.',
    libraries: [],
    browser: 'Its tunings open from the top of the window, where the other Machai plugins keep their sounds.',
  },
  vocoder: {
    description: 'Vocoder by Machai, a free vocoder with its own synth for macOS: AU, VST3 and CLAP.',
    features: [
      { lead: 'See every band:', text: '16, 24 or 32 of them, each drawn live with how much voice comes in behind what goes out. Drag the graph sideways to shift the formants up to 12 semitones, from a giant to a chipmunk.' },
      { lead: 'Its own synth', text: 'plays the chord you hold: eight voices that morph from saw to square, with one to seven detuned oscillators each, noise, glide and octave. Or put any track on the sidechain and make that the carrier.' },
      { lead: 'No notes, still singing:', text: 'Robot follows the voice’s own pitch when nothing is held, or set it silent. Latch holds a chord until you play the next.' },
      { lead: 'Shape the voice:', text: 'attack and release for how fast the bands follow it, sibilance to let the S’s and T’s through so the words stay clear, and emphasis for more of the highs. Then formant, width and mix on the way out.' },
    ],
    logic: 'In Logic, make a software instrument track and choose AU MIDI-controlled Effects › Machai › Vocoder in its instrument slot. Choose your vocal track in the Side Chain menu at the top of the plugin window, then play or record the chords on the instrument track; Vocoder’s own synth plays them.',
    libraries: [],
    browser: 'Its sounds open from the browser at the top of the window, the same one every Machai plugin has, with two sets made for it, Classic and Character, there from the first time you open it.',
  },
  tune: {
    description: 'Tune by Machai, free pitch correction for vocals for macOS, live or note by note: AU, VST3 and CLAP.',
    features: [
      { lead: 'Auto corrects live:', text: 'it finds the pitch and how sure it is of it, so breaths and noise pass untouched, and pulls it to the nearest note of your key and scale. Click a key to leave that note out. Or play MIDI notes to be the scale, or the exact note to sing.' },
      { lead: 'Natural to robotic:', text: 'Speed from a gentle pull to the hard, robotic effect at 0 ms, with amount and humanize, so long notes drift a little. Keep some of the singer’s vibrato or add your own, and move the formant on its own so the voice keeps its character.' },
      { lead: 'See what it does:', text: 'what was sung and what comes out are drawn live over the last 4, 8 or 16 seconds, note names up the side.' },
      { lead: 'Manual edits a take:', text: 'record the vocal while the song plays and Tune splits it into notes. Drag them up or down, stretch or split them, and give each its own centre, drift, vibrato, formant and level; the edited take plays back in its place, in time with the song, in mono or stereo. Zoom in to a few notes or out to the whole song. Takes are kept as files, and the edits are saved with the project.' },
    ],
    logic: 'In Logic, choose Audio Units › Machai › Tune in your vocal track’s Audio FX slot. Logic allows for its delay, about 18 ms with Voice on Alto, on its own. For the MIDI Scale and Pitch modes, make a software instrument track, choose AU MIDI-controlled Effects › Machai › Tune in its instrument slot, pick your vocal track in the Side Chain menu at the top of the plugin window, and play the notes on the instrument track.',
    libraries: [],
    shots: [{ src: '/images/plugins/tune/manual.png', size: [2400, 1408], alt: 'Tune’s Manual page: a recorded take split into notes to drag into place' }],
  },
};
