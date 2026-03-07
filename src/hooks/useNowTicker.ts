import { useEffect, useRef, useState } from 'react';

const TICK_MS = 10_000;

export const useNowTicker = (): number => {
  const [now, setNow] = useState(() => Date.now());
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    const tick = () => {
      setNow(() => Date.now());
    };

    // eslint-disable-next-line compat/compat
    intervalRef.current = window.setInterval(tick, TICK_MS);

    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
      }
    };
  }, []);

  return now;
};

