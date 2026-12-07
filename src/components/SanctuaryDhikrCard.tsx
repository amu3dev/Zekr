import { useId, useMemo } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import type { DhikrOption } from '../counter';
import type { ThemeTokens } from '../theme';
import { useTheme } from '../theme';
import { FONTS } from '../typography';
import { ChevronDownIcon, RosetteClasp, SparkleIcon } from './Icons';
import { ArabesqueCorner } from './MihrabArchitecture';

interface Props {
  dhikr: DhikrOption;
  compact?: boolean;
  onPress: () => void;
}

export function SanctuaryDhikrCard({ dhikr, compact, onPress }: Props) {
  const { theme } = useTheme();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const crestGoldId = `${uid}crestGold`;
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`الذكر الحالي: ${dhikr.phrase}، اضغط لتغيير الذكر`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {/* Top Architectural Arched Crest */}
      <View
        style={styles.crestWrapper}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Svg width={120} height={20} viewBox="0 0 120 20">
          <Defs>
            <LinearGradient id={crestGoldId} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0%" stopColor={theme.warmDeep} stopOpacity="0" />
              <Stop offset="30%" stopColor={theme.warm} stopOpacity="0.8" />
              <Stop offset="50%" stopColor={theme.warmBright} stopOpacity="1" />
              <Stop offset="70%" stopColor={theme.warm} stopOpacity="0.8" />
              <Stop offset="100%" stopColor={theme.warmDeep} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          {/* Subtle multi-cusped arch crest */}
          <Path
            d="M 10 18 Q 35 18 45 10 Q 55 2 60 2 Q 65 2 75 10 Q 85 18 110 18"
            fill="none"
            stroke={`url(#${crestGoldId})`}
            strokeWidth={1.4}
          />
        </Svg>
        <View style={styles.rosetteCenter}>
          <RosetteClasp size={26} />
        </View>
      </View>

      {/* Four Ornamental Arabesque Corners */}
      <View
        style={styles.cornerTopLeft}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <ArabesqueCorner size={28} color={theme.warmBorder} accentColor={theme.warmBright} />
      </View>
      <View
        style={styles.cornerTopRight}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <ArabesqueCorner
          size={28}
          color={theme.warmBorder}
          accentColor={theme.warmBright}
          style={{ transform: [{ scaleX: -1 }] }}
        />
      </View>
      <View
        style={styles.cornerBottomLeft}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <ArabesqueCorner
          size={28}
          color={theme.warmBorder}
          accentColor={theme.warmBright}
          style={{ transform: [{ scaleY: -1 }] }}
        />
      </View>
      <View
        style={styles.cornerBottomRight}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <ArabesqueCorner
          size={28}
          color={theme.warmBorder}
          accentColor={theme.warmBright}
          style={{ transform: [{ scaleX: -1 }, { scaleY: -1 }] }}
        />
      </View>

      {/* Card Header: Category & Change Dhikr Action */}
      <View style={styles.headerRow}>
        <View style={styles.categoryBadge}>
          <View style={styles.categoryDot} />
          <Text style={styles.categoryText}>{dhikr.category}</Text>
        </View>

        <View style={styles.changeHint}>
          <Text style={styles.changeText}>تغيير الذكر</Text>
          <ChevronDownIcon size={12} color={theme.warm} />
        </View>
      </View>

      {/* Sacred Dhikr Calligraphic Body */}
      <Text style={[styles.phraseText, dhikr.phrase.length > 80 && styles.phraseTextLong]}>
        {dhikr.phrase}
      </Text>

      {/* Virtue Cartouche */}
      {dhikr.virtue && !compact ? (
        <View style={styles.virtueBadge}>
          <SparkleIcon size={13} color={theme.warmBright} />
          <Text style={styles.virtueText} numberOfLines={2}>
            {dhikr.virtue}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

function createStyles(theme: ThemeTokens) {
  return StyleSheet.create({
    card: {
      backgroundColor: theme.surface,
      borderColor: theme.warmBorder,
      borderRadius: 24,
      borderWidth: 1.2,
      maxWidth: 440,
      paddingBottom: 16,
      paddingHorizontal: 20,
      paddingTop: 18,
      position: 'relative',
      width: '100%',
      shadowColor: theme.background,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.32,
      shadowRadius: 16,
      elevation: 5,
      zIndex: 20,
    },
    pressed: {
      opacity: 0.76,
      transform: [{ scale: 0.985 }],
    },
    crestWrapper: {
      alignItems: 'center',
      position: 'absolute',
      top: -14,
      left: 0,
      right: 0,
    },
    rosetteCenter: {
      position: 'absolute',
      top: -3,
    },
    cornerTopLeft: {
      position: 'absolute',
      top: 4,
      left: 4,
    },
    cornerTopRight: {
      position: 'absolute',
      top: 4,
      right: 4,
    },
    cornerBottomLeft: {
      position: 'absolute',
      bottom: 4,
      left: 4,
    },
    cornerBottomRight: {
      position: 'absolute',
      bottom: 4,
      right: 4,
    },
    headerRow: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 10,
      zIndex: 1,
    },
    categoryBadge: {
      alignItems: 'center',
      backgroundColor: theme.warmSurface,
      borderColor: theme.warmBorder,
      borderRadius: 14,
      borderWidth: 0.8,
      flexDirection: 'row',
      gap: 5,
      paddingHorizontal: 11,
      paddingVertical: 3.5,
    },
    categoryDot: {
      backgroundColor: theme.warmBright,
      borderRadius: 3,
      height: 5,
      width: 5,
    },
    categoryText: {
      color: theme.warm,
      fontFamily: FONTS.uiBold,
      fontSize: 11,
    },
    changeHint: {
      alignItems: 'center',
      backgroundColor: theme.surfaceSoft,
      borderColor: theme.surfaceBorder,
      borderRadius: 14,
      borderWidth: 0.8,
      flexDirection: 'row',
      gap: 4,
      paddingHorizontal: 9,
      paddingVertical: 3.5,
    },
    changeText: {
      color: theme.textDim,
      fontFamily: FONTS.uiSemiBold,
      fontSize: 11,
    },
    phraseText: {
      color: theme.text,
      fontFamily: FONTS.dhikrBold,
      fontSize: 20.5,
      includeFontPadding: true,
      lineHeight: 38,
      textAlign: 'center',
      marginVertical: 4,
      ...Platform.select({
        ios: {
          textShadowColor: theme.warmSurface,
          textShadowOffset: { width: 0, height: 1 },
          textShadowRadius: 4,
        },
        android: {},
      }),
    },
    phraseTextLong: {
      fontSize: 17,
      lineHeight: 32,
    },
    virtueBadge: {
      alignItems: 'center',
      backgroundColor: theme.surfaceSoft,
      borderColor: theme.surfaceBorder,
      borderRadius: 14,
      borderWidth: 0.8,
      flexDirection: 'row',
      gap: 7,
      marginTop: 10,
      paddingHorizontal: 12,
      paddingVertical: 7,
    },
    virtueText: {
      color: theme.textMuted,
      flex: 1,
      fontFamily: FONTS.uiRegular,
      fontSize: 11,
      lineHeight: 18,
    },
  });
}
