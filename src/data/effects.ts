// What each effect's page says. The name, colours, summary, screenshot and downloads come
// from plugins.ts and the releases.

export interface Effect {
  /** For search results and link previews. */
  description: string;
  /** "What's in it": each paragraph opens with a bold phrase. */
  features: { lead: string; text: string }[];
  /** Where it is in Logic, and anything to set up there. */
  logic: string;
  /** The free libraries made for it. */
  libraries: string[];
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
};
