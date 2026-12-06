import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useCallback, useEffect } from 'react';

export type SoundName = 'increment' | 'decrement' | 'ten' | 'hundred' | 'goal';

export function useSounds(enabled: boolean) {
  const increment = useAudioPlayer(require('../assets/sounds/increment.wav'));
  const decrement = useAudioPlayer(require('../assets/sounds/decrement.wav'));
  const ten = useAudioPlayer(require('../assets/sounds/ten.wav'));
  const hundred = useAudioPlayer(require('../assets/sounds/hundred.wav'));
  const goal = useAudioPlayer(require('../assets/sounds/goal.wav'));

  useEffect(() => {
    // Mix with podcasts/music rather than pausing them.
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(() => {});
  }, []);

  return useCallback(
    (name: SoundName) => {
      if (!enabled) return;
      const player = { increment, decrement, ten, hundred, goal }[name];
      player.seekTo(0);
      player.play();
    },
    [enabled, increment, decrement, ten, hundred, goal],
  );
}
