
import { useState, useRef, useCallback } from 'react';
import useLocalStorage from './useLocalStorage.js';

export default function useAdaptiveUX() {
  const [logs, setLogs] = useLocalStorage(
    'ala-wein:friction', []
  );

  const [contrast, setContrast] = useState(false);
  const failures = useRef(0);

  // Real-time friction log
  const log = useCallback((type, task, response) => {
    setLogs(old => [
      ...old,
      {
        type,
        task,
        response,
        time: new Date().toISOString()
      }
    ].slice(-100));
  }, [setLogs]);

  // Detect unsuccessful searches
  function recordSearch(matches) {
    if (matches.length) {
      failures.current = 0;
      return;
    }

    failures.current += 1;

    log(
      'No results',
      'Search',
      'Alternative recommendations displayed'
    );

    // Automatic accessibility adaptation
    if (failures.current === 3) {
      setContrast(true);

      log(
        'Accessibility',
        'Search',
        'High contrast enabled'
      );
    }
  }

  return {
    logs,
    setLogs,
    contrast,
    setContrast,
    log,
    recordSearch
  };
}
