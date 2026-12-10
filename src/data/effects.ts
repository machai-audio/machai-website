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
};
