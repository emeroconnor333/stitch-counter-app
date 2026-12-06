import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ResetDialog, TargetDialog } from './src/Dialogs';
import { colors } from './src/theme';
import { usePersistedCounter } from './src/usePersistedCounter';
import { useSounds } from './src/useSounds';

const SWIPE_DISTANCE = 30;
const SWIPE_VELOCITY = 0.3;

function Counter() {
  useKeepAwake();
  const [state, setState, loaded] = usePersistedCounter();
  const { count, target, soundOn } = state;
  const play = useSounds(soundOn);
  const [resetOpen, setResetOpen] = useState(false);
  const [targetOpen, setTargetOpen] = useState(false);

  const slide = useRef(new Animated.Value(0)).current;
  const flash = useRef(new Animated.Value(0)).current;
  const [flashColor, setFlashColor] = useState<string>(colors.skyBlue);

  const animateIn = (from: number) => {
    slide.setValue(from);
    Animated.spring(slide, { toValue: 0, useNativeDriver: true, speed: 30, bounciness: 6 }).start();
  };

  const celebrate = (color: string) => {
    setFlashColor(color);
    flash.setValue(1);
    Animated.timing(flash, { toValue: 0, duration: 700, useNativeDriver: true }).start();
  };

  const increment = () => {
    const next = count + 1;
    setState((s) => ({ ...s, count: s.count + 1 }));
    animateIn(50);
    if (target && next === target) {
      play('goal');
      celebrate(colors.blush);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (next % 100 === 0) {
      play('hundred');
      celebrate(colors.blush);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (next % 10 === 0) {
      play('ten');
      celebrate(colors.skyBlue);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      play('increment');
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const decrement = () => {
    if (count === 0) {
      animateIn(0);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }
    setState((s) => ({ ...s, count: Math.max(0, s.count - 1) }));
    animateIn(-50);
    play('decrement');
    Haptics.selectionAsync();
  };

  // PanResponder is created once, so route gestures through a ref to the latest handlers.
  const handlers = useRef({ increment, decrement });
  handlers.current = { increment, decrement };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 6,
      onPanResponderMove: (_, g) => slide.setValue(Math.max(-60, Math.min(60, g.dy * 0.35))),
      onPanResponderRelease: (_, g) => {
        if (g.dy < -SWIPE_DISTANCE || g.vy < -SWIPE_VELOCITY) handlers.current.increment();
        else if (g.dy > SWIPE_DISTANCE || g.vy > SWIPE_VELOCITY) handlers.current.decrement();
        else Animated.spring(slide, { toValue: 0, useNativeDriver: true }).start();
      },
      onPanResponderTerminate: () => Animated.spring(slide, { toValue: 0, useNativeDriver: true }).start(),
    }),
  ).current;

  const done = target !== null && count >= target;
  const progress = target ? Math.min(1, count / target) : 0;

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: flashColor, opacity: flash.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] }) }]}
      />

      <View style={styles.topBar}>
        <Pressable
          onPress={() => setState((s) => ({ ...s, soundOn: !s.soundOn }))}
          style={({ pressed }) => [styles.pill, !soundOn && styles.pillOff, pressed && styles.pressed]}
          accessibilityRole="switch"
          accessibilityState={{ checked: soundOn }}
          hitSlop={10}
        >
          <Text style={[styles.pillText, !soundOn && styles.pillTextOff]}>{soundOn ? '♪ Sound on' : '♪ Sound off'}</Text>
        </Pressable>
      </View>

      <View style={styles.swipeArea} {...pan.panHandlers} testID="swipe-area">
        <Text style={styles.hint}>▲  swipe up to add</Text>

        <Animated.View style={[styles.countBlock, { transform: [{ translateY: slide }] }]}>
          <Text
            style={[styles.count, done && { color: colors.rose }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            accessibilityLabel={`${count} stitches${target ? ` of ${target}` : ''}`}
            accessibilityRole="adjustable"
          >
            {loaded ? count : ''}
          </Text>
          {target !== null && <Text style={styles.target}>/ {target}</Text>}
        </Animated.View>

        {target !== null && (
          <View style={styles.progressWrap}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress * 100}%` }, done && { backgroundColor: colors.rose }]} />
            </View>
            <Text style={styles.remaining}>{done ? 'All done!' : `${target - count} to go`}</Text>
          </View>
        )}

        <Text style={styles.hint}>▼  swipe down to undo</Text>
      </View>

      <View style={styles.bottomBar}>
        <Pressable
          onPress={() => setTargetOpen(true)}
          style={({ pressed }) => [styles.button, { backgroundColor: colors.blue }, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={[styles.buttonText, { color: colors.cream }]}>{target ? `Total: ${target}` : 'Set total'}</Text>
        </Pressable>
        <Pressable
          onPress={() => setResetOpen(true)}
          style={({ pressed }) => [styles.button, styles.resetButton, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={[styles.buttonText, { color: colors.rose }]}>Reset</Text>
        </Pressable>
      </View>

      <ResetDialog
        visible={resetOpen}
        count={count}
        onCancel={() => setResetOpen(false)}
        onConfirm={() => {
          setState((s) => ({ ...s, count: 0 }));
          setResetOpen(false);
          animateIn(-50);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        }}
      />
      {targetOpen && (
        <TargetDialog
          visible
          target={target}
          onCancel={() => setTargetOpen(false)}
          onSave={(t) => {
            setState((s) => ({ ...s, target: t }));
            setTargetOpen(false);
          }}
        />
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Counter />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  topBar: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 20, paddingTop: 8 },
  pill: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: colors.oat },
  pillOff: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.mist },
  pillText: { fontSize: 14, fontWeight: '600', color: colors.bark },
  pillTextOff: { color: colors.latte },
  swipeArea: { flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 24, userSelect: 'none' },
  hint: { fontSize: 14, letterSpacing: 0.5, color: colors.latte },
  countBlock: { alignItems: 'center', paddingHorizontal: 24, alignSelf: 'stretch' },
  count: {
    fontSize: 168,
    fontWeight: '700',
    color: colors.plum,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  target: { fontSize: 36, fontWeight: '600', color: colors.latte, marginTop: -8, fontVariant: ['tabular-nums'] },
  progressWrap: { alignSelf: 'stretch', alignItems: 'center', paddingHorizontal: 48, gap: 8 },
  progressTrack: { alignSelf: 'stretch', height: 10, borderRadius: 5, backgroundColor: colors.oat, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 5, backgroundColor: colors.skyBlue },
  remaining: { fontSize: 16, fontWeight: '600', color: colors.bark },
  bottomBar: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, paddingBottom: 12 },
  button: { flex: 1, alignItems: 'center', paddingVertical: 16, borderRadius: 18 },
  resetButton: { borderWidth: 2, borderColor: colors.rose },
  buttonText: { fontSize: 17, fontWeight: '700' },
  pressed: { opacity: 0.7 },
});
