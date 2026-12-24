import { useState, useRef, useCallback } from 'react';
import useLocalStorage from './useLocalStorage.js';

// 3 searches in a row without any result => automatic high-contrast mode
export const FAILED_SEARCH_LIMIT = 3;

/**
 * useAdaptiveUX — global adaptive state shared by every screen.
 *
 *  - logs / log()   : real-time friction log (kept in localStorage, last 100 entries)
 *  - recordSearch() : search-failure sensor; turns high contrast on after 3 failures in a row
 *  - contrast       : true => App adds the `high-contrast` CSS class to the root element
 *                     (can also be switched manually with setContrast)
 */
export default function useAdaptiveUX() {
  const [logs, setLogs] = useLocalStorage('ala-wein:friction', []);
  const [contrast, setContrast] = useState(false);
  const failures = useRef(0);

  // Real-time friction log
  const log = useCallback(
    (type, task, response) => {
      setLogs((old) =>
        [...old, { type, task, response, time: new Date().toISOString() }].slice(-100)
      );
    },
    [setLogs]
  );

  // Search-failure sensor
  function recordSearch(matches) {
    if (matches.length) {
      failures.current = 0;
      return;
    }

    failures.current += 1;
    log('No results', 'Search', 'Alternative recommendations displayed');

    if (failures.current === FAILED_SEARCH_LIMIT) {
      setContrast(true);
      log('Accessibility', 'Search', 'High contrast enabled');
    }
  }

  return { logs, setLogs, contrast, setContrast, log, recordSearch };
}
