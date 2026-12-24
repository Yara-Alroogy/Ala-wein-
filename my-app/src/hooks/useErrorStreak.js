import { useCallback, useRef, useState } from 'react';

/**
 * useErrorStreak — Error sensor for forms.
 *
 * Counts CONSECUTIVE failed attempts (validation errors or rejected sign-ins).
 * When the streak reaches `limit` it flips `tripped` to true and calls `onTrip` once,
 * so the screen can offer help and reduce its options. A success resets the streak.
 *
 * @param {number} limit   consecutive errors that count as frustration
 * @param {(count:number)=>void} [onTrip]  called once when the limit is reached
 */
export default function useErrorStreak(limit, onTrip) {
  const count = useRef(0);
  const [tripped, setTripped] = useState(false);

  const recordError = useCallback(() => {
    count.current += 1;
    if (count.current === limit) {
      setTripped(true);
      onTrip?.(count.current);
    }
  }, [limit, onTrip]);

  const recordSuccess = useCallback(() => {
    count.current = 0;
    setTripped(false);
  }, []);

  return { tripped, recordError, recordSuccess };
}
