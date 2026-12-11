import { useEffect, useState } from 'react';
import { synthEngine } from '../audio/FaustSynthEngine';

export interface MidiStatus {
  supported: boolean;
  connectedDevices: string[];
  lastActivityAt: number;
}

interface UseWebMIDIOptions {
  onCutoffChange: (hz: number) => void;
  onPitchBendChange: (semitones: number) => void;
  onModWheelChange: (amount: number) => void;
}

export function useWebMIDI({
  onCutoffChange,
  onPitchBendChange,
  onModWheelChange,
}: UseWebMIDIOptions): MidiStatus {
  const [supported] = useState<boolean>(() => typeof navigator !== 'undefined' && 'requestMIDIAccess' in navigator);
  const [connectedDevices, setConnectedDevices] = useState<string[]>([]);
  const [lastActivityAt, setLastActivityAt] = useState<number>(0);

  useEffect(() => {
    if (!supported) return;

    let midiAccess: MIDIAccess | null = null;
    let cancelled = false;

    const handleMessage = (event: MIDIMessageEvent) => {
      const data = event.data;
      if (!data || data.length < 2) return;
      const status = data[0] & 0xf0;
      // Ignore real-time clock / active sensing so activity LED reflects played notes/CCs
      if (data[0] >= 0xf8) return;
      const d1 = data[1];
      const d2 = data.length > 2 ? data[2] : 0;

      setLastActivityAt(Date.now());

      if (status === 0x90 && d2 > 0) {
        // Continuous velocity (0..1) + high velocity (>= 100) triggers 303-style Accent boost
        const velocity = d2 / 127;
        const accent = d2 >= 100 ? (d2 - 96) / 31 : 0;
        void synthEngine.noteOn(d1, accent, undefined, velocity);
      } else if (status === 0x80 || (status === 0x90 && d2 === 0)) {
        synthEngine.noteOff(d1);
      } else if (status === 0xe0) {
        const raw = (d2 << 7) | d1;
        const semitones = ((raw - 8192) / 8192) * 2.0;
        synthEngine.setPitchBend(semitones);
        onPitchBendChange(semitones);
      } else if (status === 0xb0) {
        if (d1 === 1) {
          const mod = d2 / 127;
          synthEngine.setModWheel(mod);
          onModWheelChange(mod);
        } else if (d1 === 74) {
          const hz = 20 * Math.pow(1000, d2 / 127);
          onCutoffChange(Math.round(hz));
        }
      }
    };

    const syncInputs = () => {
      if (!midiAccess || cancelled) return;
      const names: string[] = [];
      midiAccess.inputs.forEach((input) => {
        if (input.state === 'connected') {
          names.push(input.name || 'USB MIDI');
          input.onmidimessage = handleMessage;
          if (input.connection !== 'open') {
            void input.open();
          }
        }
      });
      setConnectedDevices(names);
    };

    navigator
      .requestMIDIAccess({ sysex: false })
      .then((access) => {
        if (cancelled) return;
        midiAccess = access;
        syncInputs();
        access.onstatechange = syncInputs;
      })
      .catch(() => {
        // Silently ignore if permission denied or unavailable
      });

    return () => {
      cancelled = true;
      if (midiAccess) {
        midiAccess.onstatechange = null;
        midiAccess.inputs.forEach((input) => {
          input.onmidimessage = null;
        });
      }
    };
  }, [supported, onCutoffChange, onPitchBendChange, onModWheelChange]);

  return { supported, connectedDevices, lastActivityAt };
}
