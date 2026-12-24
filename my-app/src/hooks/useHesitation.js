import { useCallback, useEffect, useRef, useState } from 'react';

// ===== Sensor thresholds (all in one place so they are easy to explain and tune) =====
export const HESITATION_MS = 15000;   // no interaction for 15 s  => hesitation
export const ADJUST_LIMIT = 5;        // 5 separate adjustments ...
export const ADJUST_WINDOW_MS = 20000; // ... inside 20 s            => indecision
const GESTURE_GAP_MS = 500;           // changes closer than this belong to one gesture (e.g. a drag)

/**
 * useHesitation — Context-aware sensor for one screen.
 *
 * It listens to what the user does (activity + repeated adjustments) and decides
 * when the interface should help. It does NOT touch the DOM itself: it only returns
 * `guidance` (boolean) and two functions the screen calls from its event handlers.
 *
 * Two sensors:
 *  1. Dwell-time / hesitation sensor: setTimeout re-armed on every pointer or key event.
 *     If it expires, the user has been idle for HESITATION_MS.
 *  2. Repeated-adjustment sensor: counts distinct change gestures inside a sliding window.
 *
 * @param {(type:string, task:string, response:string)=>void} onFriction  friction-log writer
 * @param {string} task  name of the screen/task being observed (written to the log)
 * @returns {{guidance:boolean, noteActivity:()=>void, noteAdjustment:()=>void}}
 */
export default function useHesitation(onFriction, task) {
  const [guidance, setGuidance] = useState(false);

  const idleTimer = useRef(null);
  const stamps = useRef([]);          // timestamps of recent adjustment gestures
  const lastChange = useRef(0);       // time of the previous change event
  const loggedTypes = useRef(new Set());
  const logRef = useRef(onFriction);

  // Always call the latest logger without re-creating the callbacks below
  useEffect(() => {
    logRef.current = onFriction;
  });

  // Show help once, and write one friction-log entry per sensor type
  const trigger = useCallback(
    (type, response) => {
      setGuidance(true);
      if (!loggedTypes.current.has(type)) {
        loggedTypes.current.add(type);
        logRef.current?.(type, task, response);
      }
    },
    [task]
  );

  // Sensor 1: (re)start the idle timer. Called on mount and on every pointer/key event.
  const noteActivity = useCallback(() => {
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(
      () => trigger('Hesitation', 'Guidance, simplified fields and highlighted search button shown'),
      HESITATION_MS
    );
  }, [trigger]);

  useEffect(() => {
    noteActivity();
    return () => clearTimeout(idleTimer.current); // cleanup: no timer survives unmounting
  }, [noteActivity]);

  // Sensor 2: call from every onChange of a control
  const noteAdjustment = useCallback(() => {
    noteActivity();
    const now = Date.now();

    if (now - lastChange.current > GESTURE_GAP_MS) {
      stamps.current = [...stamps.current.filter((t) => now - t < ADJUST_WINDOW_MS), now];

      if (stamps.current.length >= ADJUST_LIMIT) {
        trigger('Repeated slider adjustments', 'Filter guidance and simplified fields shown');
        stamps.current = [];
      }
    }
    lastChange.current = now;
  }, [noteActivity, trigger]);

  return { guidance, noteActivity, noteAdjustment };
}
