import { useCallback, useEffect, useRef, useState } from 'react';
import { synthEngine } from '../audio/FaustSynthEngine';
import { AuditionNote } from '../types/synth';

export function useAuditionPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const timersRef = useRef<number[]>([]);
  const activeNotesRef = useRef<Set<number>>(new Set());

  const stop = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    activeNotesRef.current.forEach((note) => {
      synthEngine.noteOff(note);
    });
    activeNotesRef.current.clear();
    setIsPlaying(false);
  }, []);

  const play = useCallback(
    async (pattern?: AuditionNote[]) => {
      stop();
      if (!pattern || pattern.length === 0) return;

      await synthEngine.ensureResumed();
      setIsPlaying(true);

      let maxEndMs = 0;

      pattern.forEach((step) => {
        const startTimer = window.setTimeout(() => {
          activeNotesRef.current.add(step.note);
          void synthEngine.noteOn(step.note);
        }, step.delayMs);

        const endMs = step.delayMs + step.durationMs;
        if (endMs > maxEndMs) maxEndMs = endMs;

        const stopTimer = window.setTimeout(() => {
          synthEngine.noteOff(step.note);
          activeNotesRef.current.delete(step.note);
        }, endMs);

        timersRef.current.push(startTimer, stopTimer);
      });

      const finishTimer = window.setTimeout(() => {
        setIsPlaying(false);
        timersRef.current = [];
      }, maxEndMs + 120);

      timersRef.current.push(finishTimer);
    },
    [stop]
  );

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return { isPlaying, play, stop };
}
