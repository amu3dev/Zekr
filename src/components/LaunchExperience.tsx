import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  AppState,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Path, Polygon } from 'react-native-svg';

import { useReducedMotion } from '../hooks/useReducedMotion';
import type { ThemeTokens } from '../theme';
import { BRAND_MESSAGE, FONTS, LAUNCH_TIMINGS } from '../typography';

const SAPPHIRE = '#0B132B';
const GOLD = '#F0CF91';
const GOLD_LIGHT = '#FFE9B9';
const IVORY = '#F7F3E9';
const SLATE_MUTED = '#C6CBE0';

export const FIRST_LAUNCH_DURATION = LAUNCH_TIMINGS.firstLaunchMs;
export const COLD_LAUNCH_DURATION = LAUNCH_TIMINGS.coldLaunchMs;

// Same centered geometry as the native splash-emblem.svg; no JS image decode.
const BEADS = [
  [512, 276], [630, 308], [716, 394], [748, 512],
  [716, 630], [630, 716], [512, 748], [394, 716],
  [308, 630], [276, 512], [308, 394], [394, 308],
] as const;

type Props = {
  ready: boolean;
  isFirstLaunch?: boolean;
  theme?: ThemeTokens;
  onFinish: () => void;
};

/** Home is already prepared. The launch overlay presents Concept B and never traps or counts taps. */
export function LaunchExperience({ ready, isFirstLaunch = false, theme, onFinish }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const [foreground, setForeground] = useState(AppState.currentState === 'active');

  const emblemSize = height < 640 ? 188 : 240;
  const glowSize = Math.round(emblemSize * (88 / 240));
  const glowCoreSize = Math.round(emblemSize * (58 / 240));
  const glowOffset = Math.round((emblemSize - glowSize) / 2);

  const [lockedFirstLaunch, setLockedFirstLaunch] = useState<boolean | null>(null);
  if (ready && lockedFirstLaunch === null) {
    setLockedFirstLaunch(isFirstLaunch);
  }
  const activeFirstLaunch = lockedFirstLaunch ?? isFirstLaunch;
  const duration = activeFirstLaunch ? FIRST_LAUNCH_DURATION : COLD_LAUNCH_DURATION;

  const readyAt = useRef<number | null>(null);
  const started = useRef(false);
  const mounted = useRef(false);
  const completed = useRef(false);
  const pressing = useRef(false);
  const animation = useRef<Animated.CompositeAnimation | null>(null);
  const watchdog = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [opacity] = useState(() => new Animated.Value(1));
  const [themeCrossfade] = useState(() => new Animated.Value(0));
  const [emblemScale] = useState(() => new Animated.Value(1));
  const [glow] = useState(() => new Animated.Value(0));
  const [word] = useState(() => new Animated.Value(0));
  const [divider] = useState(() => new Animated.Value(0));
  const [headline] = useState(() => new Animated.Value(0));
  const [subtext] = useState(() => new Animated.Value(0));
  const [messageExit] = useState(() => new Animated.Value(1));
  const [beads] = useState(() => BEADS.map(() => new Animated.Value(0)));

  const finish = useCallback(() => {
    if (!mounted.current || completed.current) return;
    completed.current = true;
    const running = animation.current;
    animation.current = null;
    if (watchdog.current) clearTimeout(watchdog.current);
    watchdog.current = null;
    try {
      running?.stop();
    } catch {
      /* Dismiss even if the animation driver fails. */
    }
    opacity.setValue(0);
    onFinish();
  }, [onFinish, opacity]);

  const holdForSkip = () => {
    // Keep the same responder alive until finger-up, even if the intro would
    // otherwise finish mid-gesture and expose the home button underneath.
    pressing.current = true;
    if (watchdog.current) clearTimeout(watchdog.current);
    watchdog.current = null;
    try {
      animation.current?.stop();
    } catch {
      /* The press still skips. */
    }
  };

  useEffect(() => {
    mounted.current = true;
    const subscription = AppState.addEventListener('change', (value) => {
      setForeground(value === 'active');
      if (value !== 'active') finish();
    });
    return () => {
      // Cleanup also runs during StrictMode's setup/cleanup/setup check.
      // Only finish marks the intro complete; a new setup can resume it.
      mounted.current = false;
      subscription.remove();
      if (watchdog.current) clearTimeout(watchdog.current);
      watchdog.current = null;
      try {
        animation.current?.stop();
      } catch {
        /* Already unmounted. */
      }
      animation.current = null;
      started.current = false;
    };
  }, [finish]);

  useEffect(() => {
    if (!ready || completed.current || pressing.current) return;
    if (readyAt.current === null) {
      readyAt.current = Date.now();
    }
    // Resume the original deadline after effect cleanup; never extend it.
    if (watchdog.current === null) {
      watchdog.current = setTimeout(
        finish,
        Math.max(0, duration + 150 - (Date.now() - readyAt.current)),
      );
    }
    if (reduced === true) {
      opacity.setValue(0);
      queueMicrotask(finish);
      return;
    }
    // A delayed OS preference does not permanently skip the intro, extend its
    // deadline, or hold the native splash. No motion runs while it is unknown.
    if (reduced === null || !foreground || started.current) return;
    started.current = true;

    const remaining = Math.max(0, duration - (Date.now() - readyAt.current));
    const scale = remaining / duration;
    const timing = (
      value: Animated.Value,
      toValue: number,
      stepDuration: number,
      delay = 0,
      easing = Easing.out(Easing.cubic),
    ) =>
      Animated.timing(value, {
        toValue,
        duration: stepDuration * scale,
        delay: delay * scale,
        easing,
        useNativeDriver: true,
        isInteraction: false,
      });

    try {
      if (remaining <= 180) {
        animation.current = Animated.timing(opacity, {
          toValue: 0,
          duration: remaining,
          useNativeDriver: true,
          isInteraction: false,
        });
      } else if (activeFirstLaunch) {
        animation.current = Animated.parallel([
          timing(glow, 1, 400, 100, Easing.inOut(Easing.quad)),
          ...beads.map((value, index) =>
            timing(value, 1, 140, 60 + index * 28, Easing.out(Easing.cubic)),
          ),
          timing(word, 1, 350, 450, Easing.out(Easing.cubic)),
          timing(divider, 1, 350, 750, Easing.out(Easing.cubic)),
          timing(headline, 1, 420, 750, Easing.inOut(Easing.quad)),
          timing(subtext, 0.85, 380, 950, Easing.out(Easing.quad)),
          timing(emblemScale, 1.28, 400, 2750, Easing.inOut(Easing.quad)),
          timing(messageExit, 0, 280, 2750, Easing.in(Easing.quad)),
          timing(themeCrossfade, 1, 300, 2750, Easing.inOut(Easing.quad)),
          timing(opacity, 0, 380, 2820, Easing.out(Easing.quad)),
        ]);
      } else {
        animation.current = Animated.parallel([
          timing(glow, 1, 240, 50, Easing.inOut(Easing.quad)),
          ...beads.map((value, index) =>
            timing(value, 1, 110, 40 + index * 18, Easing.out(Easing.cubic)),
          ),
          timing(word, 1, 220, 180, Easing.out(Easing.cubic)),
          timing(divider, 1, 240, 280, Easing.out(Easing.cubic)),
          timing(headline, 1, 240, 280, Easing.inOut(Easing.quad)),
          timing(emblemScale, 1.24, 340, 880, Easing.inOut(Easing.quad)),
          timing(messageExit, 0, 220, 880, Easing.in(Easing.quad)),
          timing(themeCrossfade, 1, 260, 880, Easing.inOut(Easing.quad)),
          timing(opacity, 0, 320, 930, Easing.out(Easing.quad)),
        ]);
      }
      animation.current.start(({ finished }) => {
        if (finished) finish();
      });
    } catch {
      // An unavailable emblem sequence can still dissolve into the saved theme.
      try {
        animation.current = Animated.timing(opacity, {
          toValue: 0,
          duration: Math.min(180, remaining),
          useNativeDriver: true,
          isInteraction: false,
        });
        animation.current.start(({ finished }) => {
          if (finished) finish();
        });
      } catch {
        opacity.setValue(0);
        queueMicrotask(finish);
      }
    }
  }, [
    activeFirstLaunch,
    beads,
    divider,
    duration,
    emblemScale,
    finish,
    foreground,
    glow,
    headline,
    messageExit,
    opacity,
    ready,
    reduced,
    subtext,
    themeCrossfade,
    word,
  ]);

  const showCrossfade = Boolean(theme && theme.background !== SAPPHIRE);

  return (
    <Animated.View style={[styles.overlay, { opacity }]}>
      <StatusBar style="light" />
      {showCrossfade && theme ? (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: theme.background, opacity: themeCrossfade },
          ]}
        />
      ) : null}
      <Pressable
        disabled={!ready}
        accessibilityRole="button"
        accessibilityLabel="تخطي المقدمة"
        accessibilityHint="يفتح العداد دون تغيير عدد التسبيحات"
        onPressIn={holdForSkip}
        onPressOut={() => {
          pressing.current = false;
          watchdog.current = setTimeout(finish, 80);
        }}
        onPress={finish}
        style={styles.pressable}
      >
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={styles.artwork}
        >
          <Animated.View
            style={[
              styles.emblemFrame,
              { width: emblemSize, height: emblemSize, transform: [{ scale: emblemScale }] },
            ]}
          >
            <Animated.View
              style={[
                styles.glow,
                {
                  left: glowOffset,
                  top: glowOffset,
                  width: glowSize,
                  height: glowSize,
                  borderRadius: glowSize / 2,
                  opacity: glow,
                },
              ]}
            >
              <View
                style={[
                  styles.glowCore,
                  {
                    width: glowCoreSize,
                    height: glowCoreSize,
                    borderRadius: glowCoreSize / 2,
                  },
                ]}
              />
            </Animated.View>
            <View>
              <Svg width={emblemSize} height={emblemSize} viewBox="0 0 1024 1024">
                <Circle
                  cx="512"
                  cy="512"
                  r="236"
                  fill="none"
                  stroke="#5369AD"
                  strokeWidth="12"
                  opacity="0.82"
                />
                <Path
                  d="M512 276v20M748 512h-20M512 748v-20M276 512h20"
                  stroke={GOLD}
                  strokeWidth="8"
                  strokeLinecap="round"
                  opacity="0.9"
                />
                <G fill={GOLD} stroke={GOLD_LIGHT} strokeWidth="5">
                  {BEADS.map(([x, y], index) => (
                    <Circle key={index} cx={x} cy={y} r="27" />
                  ))}
                </G>
                <G transform="translate(0 88)">
                  <Polygon
                    points="512,298 541,360 601,335 576,396 638,424 576,452 601,513 541,488 512,550 483,488 423,513 448,452 386,424 448,396 423,335 483,360"
                    fill={SAPPHIRE}
                    stroke={GOLD}
                    strokeWidth="10"
                    strokeLinejoin="round"
                  />
                  <Circle
                    cx="512"
                    cy="424"
                    r="24"
                    fill={GOLD}
                    stroke={GOLD_LIGHT}
                    strokeWidth="6"
                  />
                </G>
              </Svg>
            </View>
            {BEADS.map(([x, y], index) => (
              <Animated.View
                key={index}
                style={[
                  styles.bead,
                  {
                    left: (x * emblemSize) / 1024 - 7,
                    top: (y * emblemSize) / 1024 - 7,
                    opacity: beads[index],
                    transform: [
                      {
                        scale: beads[index].interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.85, 1],
                        }),
                      },
                    ],
                  },
                ]}
              />
            ))}
          </Animated.View>

          <Animated.View
            style={[
              styles.wordWrap,
              {
                opacity: Animated.multiply(word, messageExit),
                transform: [
                  {
                    translateY: word.interpolate({
                      inputRange: [0, 1],
                      outputRange: [8, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={styles.title}>ذِكْر</Text>
          </Animated.View>

          <Animated.View
            testID="launch-brand-message"
            style={[styles.messageWrap, { opacity: messageExit }]}
          >
            <Animated.View
              style={[
                styles.dividerRow,
                {
                  opacity: divider,
                  transform: [{ scaleX: divider }],
                },
              ]}
            >
              <View style={styles.dividerLine} />
              <View style={styles.dividerDiamond} />
              <View style={styles.dividerLine} />
            </Animated.View>
            <Animated.Text
              testID="launch-headline"
              style={[
                styles.messageHeadline,
                {
                  opacity: headline,
                  transform: [
                    {
                      translateY: headline.interpolate({
                        inputRange: [0, 1],
                        outputRange: [6, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              {BRAND_MESSAGE.headline}
            </Animated.Text>
            {activeFirstLaunch && (
              <Animated.Text
                testID="launch-subtext"
                style={[styles.messageSubtext, { opacity: subtext }]}
              >
                {BRAND_MESSAGE.subtext}
              </Animated.Text>
            )}
          </Animated.View>
        </View>

        {ready && (
          <View
            pointerEvents="none"
            style={[styles.skip, { bottom: Math.max(20, insets.bottom + 16) }]}
          >
            <Text style={styles.skipText}>تخطي</Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: SAPPHIRE,
    zIndex: 100,
  },
  pressable: {
    flex: 1,
  },
  artwork: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  emblemFrame: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    backgroundColor: 'rgba(240, 207, 145, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowCore: {
    backgroundColor: 'rgba(240, 207, 145, 0.08)',
  },
  bead: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: GOLD_LIGHT,
    borderWidth: 2,
    borderColor: GOLD,
  },
  wordWrap: {
    marginTop: 4,
    alignItems: 'center',
  },
  title: {
    color: IVORY,
    fontFamily: FONTS.dhikrBold,
    fontSize: 44,
    includeFontPadding: true,
    lineHeight: 74,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  messageWrap: {
    marginTop: 14,
    alignItems: 'center',
    maxWidth: 320,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    width: 140,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(240, 207, 145, 0.4)',
  },
  dividerDiamond: {
    width: 6,
    height: 6,
    backgroundColor: GOLD,
    transform: [{ rotate: '45deg' }],
    marginHorizontal: 8,
  },
  messageHeadline: {
    color: IVORY,
    fontFamily: FONTS.dhikrBold,
    fontSize: 19,
    includeFontPadding: true,
    lineHeight: 36,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  messageSubtext: {
    marginTop: 6,
    color: SLATE_MUTED,
    fontFamily: FONTS.uiSemiBold,
    fontSize: 13.5,
    lineHeight: 24,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  skip: {
    position: 'absolute',
    alignSelf: 'center',
    minHeight: 48,
    minWidth: 72,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipText: {
    color: SLATE_MUTED,
    fontFamily: FONTS.uiSemiBold,
    fontSize: 14,
    writingDirection: 'rtl',
  },
});
