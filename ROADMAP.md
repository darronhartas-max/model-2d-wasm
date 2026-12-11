# MODEL 2D WASM — Product Roadmap (By Darron H Lee)

Open-source Minimoog + TB-303 hybrid web synthesizer built with Faust WASM (`AudioWorkletNode`), React 19, and Tailwind CSS.

## Planned Milestones
- [x] **Core Engine & 3D Hardware UI**: Faust 2-osc + sub, 24dB Moog & 303 Diode filters, DS-1/Big Muff fuzz, Accent, WebMIDI, Learn Mode, Community Leaderboards.
- [x] **1. Master Clock (BPM) + Synced Dance/EDM Drum Machine**: Sample-accurate Web Audio 909/808 synthesized drum backing grooves with dropdown rhythm selector and clock-synced playback in a compact rail above the keyboard.
- [x] **2. Editable 16-Step Sequencer & Arpeggiator**: Tactile step grid (Note, Tie/Slide, Accent, Rest, Randomize, Transpose, and live Keyboard/MIDI step-entry) placed in a collapsible rail above the keyboard, locked to Master BPM.
- [x] **3. Dual-Synth (S1 Seq + S2 Lead) & 1-Click Social Video Recorder**: Two independent Faust WASM synths with a `Synth 1 / Synth 2` toggle in FX & Master, plus client-side `MediaRecorder` + Canvas (`9:16` slow-pan Shorts & `16:9` landscape).
  - [x] **3b. Multi-Style Social Video Director (4 Distinct Clip Styles)**: Replace color-only themes with 4 completely different camera/visual productions for `9:16` Shorts & `16:9`:
    1. **Pan & Groove**: Smooth cinematic horizontal pan across the 6 colour-coded rails + live scope & keys.
    2. **Beat-Sync Quick Cuts**: Cuts on every beat/bar between macro close-ups (Filter Curve, Oscillators, Live Keys, Full Scope) with beat zoom-punch.
    3. **3D Hero Dial**: Macro 3D-rendered, knurled, colour-capped Cutoff/Fuzz dial turning live with your actual knob movements + radial LED tick ring.
    4. **Scope & Key Waterfall**: Split-screen macro CRT Oscilloscope + live Piano Keys with rising neon note-trail particles.
- [x] **4. Oscillator Hard Sync & Stereo Analog Chorus**: Classic screaming sync leads (`oscSync` resetting Osc 2 phase to Osc 1) and wide Juno-style stereo BBD chorus (`chorusOn`).
- [ ] **5. Expressive Modulation Upgrades**: Continuous MIDI Velocity → Filter/Amp + LFO Key-Reset + BPM-synced Delay/LFO.
- [x] **6. Cloud Community Backend**: Migrate `PatchRepository` from `localStorage` to a live REST/Node backend on the VPS with short share URLs (`/p/:id`) and patch remix trees.
