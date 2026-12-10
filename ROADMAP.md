# MODEL-D WASM — Product Roadmap

Open-source Minimoog + TB-303 hybrid web synthesizer built with Faust WASM (`AudioWorkletNode`), React 19, and Tailwind CSS.

## Planned Milestones
- [x] **Core Engine & 3D Hardware UI**: Faust 2-osc + sub, 24dB Moog & 303 Diode filters, DS-1/Big Muff fuzz, Accent, WebMIDI, Learn Mode, Community Leaderboards.
- [x] **1. Master Clock (BPM) + Synced Dance/EDM Drum Machine**: Sample-accurate Web Audio 909/808 synthesized drum backing grooves with dropdown rhythm selector and clock-synced playback in a compact rail above the keyboard.
- [x] **2. Editable 16-Step Sequencer & Arpeggiator**: Tactile step grid (Note, Tie/Slide, Accent, Rest, Randomize, Transpose, and live Keyboard/MIDI step-entry) placed in a collapsible rail above the keyboard, locked to Master BPM.
- [ ] **3. 1-Click Social Video & Audio Recorder**: Client-side `MediaRecorder` + Canvas (`9:16` vertical & `16:9`) exporting ready-to-share clips with live scope/filter visuals + deep patch link.
- [ ] **4. Oscillator Hard Sync & Stereo Analog Chorus**: Classic screaming sync leads and wide stereo BBD chorus.
- [ ] **5. Expressive Modulation Upgrades**: Continuous MIDI Velocity → Filter/Amp + LFO Key-Reset + BPM-synced Delay/LFO.
- [ ] **6. Cloud Community Backend**: Migrate `PatchRepository` from `localStorage` to a live REST/Supabase backend with short URLs and patch remix trees.
