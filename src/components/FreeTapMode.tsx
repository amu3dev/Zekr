import { useEffect, useMemo, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { getCycleText, toArabicDigits } from '../arabic';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { getMilestoneProgress, type DhikrOption } from '../counter';
import { getBeadCycle } from '../beads';
import { useTheme } from '../theme';
import type { ThemeTokens } from '../theme';
import { FONTS } from '../typography';
import { CloseIcon } from './Icons';
import { CounterRing } from './CounterRing';
import { CountingBackdrop, CountingGeometry } from './CountingBackdrop';
import { DhikrReader } from './DhikrReader';

const VIEWBOX = 320;
const CENTER = VIEWBOX / 2;
const RADIUS = 118;
const STROKE = 7;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type Props = {
  count: number;
  target: number;
  completion: string | null;
  dhikr: DhikrOption;
  effectsEnabled: boolean;
  topInset: number;
  bottomInset: number;
  onTap: () => void;
  onExit: () => void;
  onUndo?: () => void;
};


function getPhraseStyle(phraseLength: number) {
  if (phraseLength > 180) return { fontSize: 15.5, lineHeight: 29 };
  if (phraseLength > 105) return { fontSize: 17.5, lineHeight: 33 };
  if (phraseLength > 65) return { fontSize: 20, lineHeight: 37 };
  return { fontSize: 23, lineHeight: 42 };
}

export function FreeTapMode(props: Props) {
  const { fontScale, height } = useWindowDimensions();
  if (fontScale > 1.25 || props.dhikr.phrase.length > 80 || height - props.topInset - props.bottomInset < 540) {
    return <AccessibleFreeTapMode {...props} />;
  }
  return <ImmersiveFreeTapMode {...props} />;
}

/** Large text can scroll to every control; the everyday immersive surface stays unchanged. */
function AccessibleFreeTapMode({ count, target, completion, dhikr, effectsEnabled, topInset, bottomInset, onTap, onExit, onUndo }: Props) {
  const { theme } = useTheme();
  const { width, height, fontScale } = useWindowDimensions();
  const fit = fontScale <= 1.25 && height - topInset - bottomInset >= 540;
  const { activeMilestone } = getMilestoneProgress(count, target);
  return <View accessibilityViewIsModal style={[StyleSheet.absoluteFill, {
    zIndex: 100, backgroundColor: theme.background, paddingTop: topInset, paddingBottom: bottomInset,
  }]}>
    <CountingBackdrop />
    <ScrollView scrollEnabled={!fit} contentContainerStyle={{ padding: 18, gap: 12, alignItems: 'center', flexGrow: 1, ...(fit ? { flex: 1 } : {}) }}>
      <Pressable accessibilityRole="button" accessibilityLabel="إنهاء وضع النقر الحر" onPress={onExit}
        style={{ minHeight: 44, minWidth: 44, padding: 10, alignSelf: 'flex-end', justifyContent: 'center' }}>
        <CloseIcon size={22} color={theme.iconAccent} />
      </Pressable>
      <View style={{ width: '100%' }}>
        <DhikrReader phrase={dhikr.phrase} title={dhikr.title} details={dhikr.virtue} testID="single-free-phrase"
          counter={{ value: `${toArabicDigits(count)} من ${toArabicDigits(activeMilestone)}`, canUndo: count > 0 && !!onUndo,
            onTap, onUndo: () => onUndo?.() }} />
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="النقر الحر" onPress={onTap}
        accessibilityValue={{ text: `${toArabicDigits(count)} تسبيحة، ${toArabicDigits(count)} من ${toArabicDigits(activeMilestone)} في الهدف الحالي` }}
        style={{ minHeight: 180, minWidth: 240, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', ...(fit ? { flex: 1 } : { height: 300 }) }}>
        <CountingGeometry size={Math.min(300, width - 36)} />
        <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none">
          <CounterRing size={Math.min(260, width - 60, height * 0.32)} count={count} target={target} title={dhikr.title}
            completion={completion} decorative effectsEnabled={effectsEnabled} onPress={onTap} />
        </View>
      </Pressable>
      <Text style={{ color: theme.textMuted, fontFamily: FONTS.uiRegular, fontSize: 15, textAlign: 'center' }}>بياناتك محفوظة على جهازك فقط</Text>
    </ScrollView>
  </View>;
}

function ImmersiveFreeTapMode({
  count,
  target,
  completion,
  dhikr,
  effectsEnabled,
  topInset,
  bottomInset,
  onTap,
  onExit,
}: Props) {
  const { height, width } = useWindowDimensions();
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const reduceMotion = useReducedMotion() !== false;
  const [rippleAnim] = useState(() => new Animated.Value(0));
  const [countPulse] = useState(() => new Animated.Value(1));

  const { activeMilestone, intervalCount, progress } = getMilestoneProgress(count, target);
  const cycle = getBeadCycle(count);
  const safeHeight = Math.max(360, height - topInset - bottomInset);
  const ringSize = Math.round(Math.max(194, Math.min(width - 48, 300, safeHeight * 0.42)));
  const countDigits = String(count).length;
  const countFontSize = ringSize * (countDigits <= 2 ? 0.25 : countDigits === 3 ? 0.21 : countDigits === 4 ? 0.17 : 0.13);
  const phraseStyle = getPhraseStyle(dhikr.phrase.length);
  const progressDashOffset = CIRCUMFERENCE * (1 - progress);
  // RN Web's box-none re-enables every descendant, including the painted numeral.
  const hudPointerEvents = Platform.OS === 'web' ? 'none' : 'box-none';

  useEffect(() => {
    if (reduceMotion || !effectsEnabled) {
      rippleAnim.stopAnimation();
      rippleAnim.setValue(0);
      countPulse.stopAnimation();
      countPulse.setValue(1);
    }
  }, [countPulse, effectsEnabled, reduceMotion, rippleAnim]);

  useEffect(
    () => () => {
      rippleAnim.stopAnimation();
      countPulse.stopAnimation();
    },
    [countPulse, rippleAnim],
  );

  const runTapFeedback = () => {
    if (reduceMotion || !effectsEnabled) return;

    rippleAnim.stopAnimation();
    rippleAnim.setValue(0);
    Animated.timing(rippleAnim, {
      duration: 320,
      isInteraction: false,
      toValue: 1,
      useNativeDriver: true,
    }).start();

    countPulse.stopAnimation();
    countPulse.setValue(1.035);
    Animated.timing(countPulse, {
      duration: 140,
      isInteraction: false,
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const handleTap = () => {
    onTap();
    runTapFeedback();
  };

  return (
    <View accessibilityViewIsModal style={styles.overlay}>
      <CountingBackdrop />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="النقر الحر"
        accessibilityHint={`اضغط في أي مكان لزيادة العدّ، تقدّم الحلقة في الفترة الحالية: ${toArabicDigits(intervalCount)} من ${toArabicDigits(target)}`}
        accessibilityValue={{ text: `${toArabicDigits(count)} تسبيحة، ${toArabicDigits(count)} من ${toArabicDigits(activeMilestone)} في الهدف الحالي` }}
        onPress={handleTap}
        style={({ pressed }) => [styles.tapSurface, effectsEnabled && pressed && styles.tapSurfacePressed]}
      />

      <View pointerEvents={hudPointerEvents} style={styles.hud}>
        <View
          accessible
          accessibilityLabel={`الذكر الحالي: ${dhikr.phrase}`}
          pointerEvents="none"
          style={[styles.phraseSection, { paddingTop: Math.max(16, topInset + 10) }]}
        >
          <Text style={styles.modeLabel}>النقر الحر</Text>
          <Text style={styles.dhikrTitle}>{dhikr.title}</Text>
          <Text
            adjustsFontSizeToFit
            allowFontScaling
            minimumFontScale={0.62}
            numberOfLines={10}
            style={[styles.dhikrPhrase, phraseStyle]}
          >
            {dhikr.phrase}
          </Text>
        </View>

        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
          style={styles.counterSection}
        >
          <View style={[styles.progressRing, { height: ringSize, width: ringSize }]}>
            <CountingGeometry size={ringSize * 1.13} />
            <View pointerEvents="none" style={styles.ringArtwork}>
              <Svg height={ringSize} viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`} width={ringSize}>
                <Defs>
                  <LinearGradient id="freeTapProgress" x1="0" x2="1" y1="0" y2="1">
                    <Stop offset="0%" stopColor={theme.warmBright} />
                    <Stop offset="58%" stopColor={theme.warm} />
                    <Stop offset="100%" stopColor={theme.warmDeep} />
                  </LinearGradient>
                </Defs>
                <Circle
                  cx={CENTER}
                  cy={CENTER}
                  fill="none"
                  r={RADIUS + 8}
                  stroke={theme.surfaceBorder}
                  strokeWidth={1}
                />
                <Circle
                  cx={CENTER}
                  cy={CENTER}
                  fill="none"
                  r={RADIUS}
                  stroke={theme.track}
                  strokeWidth={STROKE}
                />
                <Circle
                  cx={CENTER}
                  cy={CENTER}
                  fill="none"
                  r={RADIUS}
                  stroke={theme.trackGlow}
                  strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                  strokeDashoffset={progressDashOffset}
                  strokeLinecap="round"
                  strokeWidth={STROKE + 6}
                  transform={`rotate(-90 ${CENTER} ${CENTER})`}
                />
                <Circle
                  cx={CENTER}
                  cy={CENTER}
                  fill="none"
                  r={RADIUS}
                  stroke="url(#freeTapProgress)"
                  strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                  strokeDashoffset={progressDashOffset}
                  strokeLinecap="round"
                  strokeWidth={STROKE}
                  transform={`rotate(-90 ${CENTER} ${CENTER})`}
                />
              </Svg>
            </View>

            <Animated.View
              pointerEvents="none"
              style={[
                styles.ripple,
                {
                  height: ringSize * 0.66,
                  opacity: rippleAnim.interpolate({
                    inputRange: [0, 0.3, 1],
                    outputRange: [0.32, 0.14, 0],
                  }),
                  transform: [
                    {
                      scale: rippleAnim.interpolate({ inputRange: [0, 1], outputRange: [0.82, 1.2] }),
                    },
                  ],
                  width: ringSize * 0.66,
                },
              ]}
            />

            <Animated.View
              pointerEvents="none"
              style={[styles.counterCopy, { transform: [{ scale: countPulse }] }]}
            >
              <Text
                adjustsFontSizeToFit
                allowFontScaling
                minimumFontScale={0.65}
                numberOfLines={1}
                style={[styles.count, { fontSize: countFontSize, lineHeight: countFontSize * 1.1 }]}
              >
                {toArabicDigits(count)}
              </Text>
              <Text style={styles.progressText}>
                {toArabicDigits(count)} <Text style={styles.progressSeparator}>من</Text>{' '}
                {toArabicDigits(activeMilestone)}
              </Text>
              <Text style={styles.cycleText}>{getCycleText(cycle)}</Text>
              <Text style={styles.completionText}>{completion ?? ' '}</Text>
            </Animated.View>
          </View>
        </View>

        <View
          pointerEvents={hudPointerEvents}
          style={[styles.bottomSection, { paddingBottom: Math.max(16, bottomInset + 12) }]}
        >
          <Text
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={styles.tapHint}
          >
            المس أي مكان لزيادة العدّ
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="إنهاء وضع النقر الحر"
            pointerEvents="auto"
            hitSlop={8}
            onPress={onExit}
            style={({ pressed }) => [styles.exitButton, pressed && styles.pressed]}
          >
            <CloseIcon size={15} color={theme.warm} />
            <Text style={styles.exitText}>إنهاء الوضع</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function createStyles(theme: ThemeTokens) {
  return StyleSheet.create({
    overlay: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.background,
      zIndex: 100,
    },
    tapSurface: {
      ...StyleSheet.absoluteFill,
    },
    tapSurfacePressed: {
      backgroundColor: theme.warmSurface,
    },
    hud: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
    },
    phraseSection: {
      alignItems: 'center',
      flexShrink: 1,
      maxWidth: 440,
      width: '100%',
    },
    modeLabel: {
      color: theme.textDim,
      fontFamily: FONTS.uiBold,
      fontSize: 11,
      marginBottom: 4,
    },
    dhikrTitle: {
      color: theme.warm,
      fontFamily: FONTS.uiExtraBold,
      fontSize: 13,
      marginBottom: 10,
    },
    dhikrPhrase: {
      color: theme.text,
      fontFamily: FONTS.dhikrBold,
      includeFontPadding: true,
      maxWidth: 420,
      textAlign: 'center',
      width: '100%',
    },
    counterSection: {
      alignItems: 'center',
      flex: 1,
      justifyContent: 'center',
      maxHeight: 340,
      minHeight: 194,
      width: '100%',
    },
    progressRing: {
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    ringArtwork: {
      ...StyleSheet.absoluteFill,
    },
    ripple: {
      borderColor: theme.warm,
      borderRadius: 999,
      borderWidth: 1.4,
      position: 'absolute',
    },
    counterCopy: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    count: {
      color: theme.warmBright,
      fontFamily: FONTS.uiExtraBold,
      includeFontPadding: false,
      letterSpacing: 0,
      textAlign: 'center',
    },
    progressText: {
      color: theme.textMuted,
      fontFamily: FONTS.uiBold,
      fontSize: 14,
      marginTop: 6,
    },
    progressSeparator: {
      color: theme.textDim,
      fontFamily: FONTS.uiRegular,
      fontSize: 12,
    },
    cycleText: {
      color: theme.textDim,
      fontFamily: FONTS.uiRegular,
      fontSize: 11,
      marginTop: 7,
    },
    bottomSection: {
      alignItems: 'center',
      gap: 10,
      width: '100%',
    },
    tapHint: {
      color: theme.textDim,
      fontFamily: FONTS.uiRegular,
      fontSize: 12,
    },
    completionText: {
      color: theme.success,
      fontFamily: FONTS.uiSemiBold,
      fontSize: 12,
      height: 24,
      marginTop: 6,
      textAlign: 'center',
    },
    exitButton: {
      alignItems: 'center',
      backgroundColor: theme.surfaceSoft,
      borderColor: theme.surfaceBorder,
      borderRadius: 22,
      borderWidth: 1,
      flexDirection: 'row',
      gap: 7,
      paddingHorizontal: 20,
      paddingVertical: 11,
    },
    exitText: {
      color: theme.warm,
      fontFamily: FONTS.uiBold,
      fontSize: 13,
    },
    pressed: {
      opacity: 0.72,
      transform: [{ scale: 0.98 }],
    },
  });
}
