import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';

const KEY = 'stitch-counter/state/v1';

export type CounterState = {
  count: number;
  target: number | null;
  soundOn: boolean;
};

const initial: CounterState = { count: 0, target: null, soundOn: true };

/** Counter state that survives the app being closed. */
export function usePersistedCounter() {
  const [state, setState] = useState<CounterState>(initial);
  const [loaded, setLoaded] = useState(false);
  const skipFirstSave = useRef(true);

  useEffect(() => {
    // On the web, ask the browser not to evict saved data under storage pressure.
    if (typeof navigator !== 'undefined') navigator.storage?.persist?.().catch(() => {});
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState({ ...initial, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    if (skipFirstSave.current) {
      skipFirstSave.current = false;
      return;
    }
    AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state, loaded]);

  return [state, setState, loaded] as const;
}
