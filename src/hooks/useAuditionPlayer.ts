import { useCallback, useEffect, useRef, useState } from 'react';
import { synthEngine } from '../audio/FaustSynthEngine';
import { AuditionNote } from '../types/synth';

export function useAuditionPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [loop, setLoop] = useState(false);
  const [speed, setSpeed] = useState(1.0);

  const timersRef = useRef<number[]>([]);
  const activeNotesRef = useRef<Set<number>>(new Set());
  const loopRef = useRef(loop);
  const speedRef = useRef(speed);
  const patternRef = useRef<AuditionNote[] | undefined>(undefined);
  const isPlayingRef = useRef(false);

  useEffect(() => {
    loopRef.current = loop;
  }, [loop]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    activeNotesRef.current.forEach((note) => {
      synthEngine.noteOff(note);
    });
    activeNotesRef.current.clear();
  }, []);

  const stop = useCallback(() => {
    isPlayingRef.current = false;
    clearTimers();
    setIsPlaying(false);
  }, [clearTimers]);

  const scheduleCycle = useCallback(
    (pattern: AuditionNote[]) => {
      if (!isPlayingRef.current || pattern.length === 0) return;
      const spd = Math.max(0.4, Math.min(2.0, speedRef.current));
      let maxEndMs = 0;

      pattern.forEach((step) => {
        const scaledDelay = Math.round(step.delayMs / spd);
        const scaledDur = Math.max(30, Math.round(step.durationMs / spd));

        const startTimer = window.setTimeout(() => {
          if (!isPlayingRef.current) return;
          activeNotesRef.current.add(step.note);
          void synthEngine.noteOn(step.note);
        }, scaledDelay);

        const endMs = scaledDelay + scaledDur;
        if (endMs > maxEndMs) maxEndMs = endMs;

        const stopTimer = window.setTimeout(() => {
          synthEngine.noteOff(step.note);
          activeNotesRef.current.delete(step.note);
        }, endMs);

        timersRef.current.push(startTimer, stopTimer);
      });

      const finishTimer = window.setTimeout(() => {
        timersRef.current = [];
        if (isPlayingRef.current && loopRef.current && patternRef.current) {
          scheduleCycle(patternRef.current);
        } else {
          isPlayingRef.current = false;
          setIsPlaying(false);
        }
      }, maxEndMs + 40);

      timersRef.current.push(finishTimer);
    },
    []
  );

  const play = useCallback(
    async (pattern?: AuditionNote[]) => {
      clearTimers();
      if (!pattern || pattern.length === 0) {
        isPlayingRef.current = false;
        setIsPlaying(false);
        return;
      }

      patternRef.current = pattern;
      await synthEngine.ensureResumed();
      isPlayingRef.current = true;
      setIsPlaying(true);
      scheduleCycle(pattern);
    },
    [clearTimers, scheduleCycle]
  );

  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return { isPlaying, loop, setLoop, speed, setSpeed, play, stop };
}
