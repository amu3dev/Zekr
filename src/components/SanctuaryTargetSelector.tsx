import { useMemo } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { toArabicDigits } from '../arabic';
import { PRESET_TARGETS } from '../counter';
import type { ThemeTokens } from '../theme';
import { useTheme } from '../theme';
import { FONTS } from '../typography';

interface Props {
  currentTarget: number;
  onSelectTarget: (target: number) => void;
  onOpenCustomModal: () => void;
}

export function SanctuaryTargetSelector({
  currentTarget,
  onSelectTarget,
  onOpenCustomModal,
}: Props) {
  const { theme } = useTheme();
  const { fontScale } = useWindowDimensions();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isPresetTarget = (PRESET_TARGETS as readonly number[]).includes(currentTarget);

  return (
    <View style={styles.section} accessibilityRole="radiogroup" accessibilityLabel="الهدف">
      <View style={styles.headingRow}>
        <View style={styles.titleWithOrnament}>
          <View style={styles.goldDot} />
          <Text style={styles.title}>الهدف</Text>
        </View>
        <Text style={styles.hint}>اختر مقدار الورد</Text>
      </View>

      <View style={[styles.row, fontScale > 1.25 && styles.rowReflow]}>
        {PRESET_TARGETS.map((target) => {
          const isSelected = currentTarget === target;
          return (
            <Pressable
              key={target}
              accessibilityRole="radio"
              accessibilityLabel={`الهدف ${toArabicDigits(target)}`}
              aria-checked={isSelected}
              accessibilityState={{ checked: isSelected }}
              onPress={() => onSelectTarget(target)}
              style={({ pressed }) => [
                styles.tabletChip,
                fontScale > 1.25 && styles.tabletReflow,
                isSelected && styles.tabletSelected,
                pressed && styles.pressed,
              ]}
            >
              {/* Subtle top arched crest marker for selected tablet */}
              {isSelected && <View style={styles.activePillMarker} />}
              <Text
                style={[
                  styles.tabletNumber,
                  isSelected && styles.tabletNumberSelected,
                ]}
              >
                {toArabicDigits(target)}
              </Text>
            </Pressable>
          );
        })}

        {/* Custom Target Tablet */}
        <Pressable
          accessibilityRole="radio"
          accessibilityLabel={
            isPresetTarget
              ? 'هدف مخصص'
              : `هدف مخصص، الحالي ${toArabicDigits(currentTarget)}`
          }
          aria-checked={!isPresetTarget}
          accessibilityState={{ checked: !isPresetTarget }}
          onPress={onOpenCustomModal}
          style={({ pressed }) => [
            styles.tabletChip,
            styles.customTablet,
            fontScale > 1.25 && styles.tabletReflow,
            !isPresetTarget && styles.tabletSelected,
            pressed && styles.pressed,
          ]}
        >
          {!isPresetTarget && <View style={styles.activePillMarker} />}
          <Text
            style={[
              styles.tabletNumber,
              styles.customText,
              !isPresetTarget && styles.tabletNumberSelected,
            ]}
          >
            {!isPresetTarget ? `${toArabicDigits(currentTarget)} ✎` : 'مخصص'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function createStyles(theme: ThemeTokens) {
  return StyleSheet.create({
    section: {
      maxWidth: 440,
      width: '100%',
      zIndex: 20,
    },
    headingRow: {
      alignItems: 'baseline',
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 8,
      paddingHorizontal: 4,
    },
    titleWithOrnament: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: 6,
    },
    goldDot: {
      backgroundColor: theme.warmBright,
      borderRadius: 2.5,
      height: 5,
      width: 5,
    },
    title: {
      color: theme.text,
      fontFamily: FONTS.uiExtraBold,
      fontSize: 14.5,
    },
    hint: {
      color: theme.textDim,
      fontFamily: FONTS.uiRegular,
      fontSize: 11,
    },
    row: {
      flexDirection: 'row',
      gap: 8,
      width: '100%',
    },
    rowReflow: {
      flexWrap: 'wrap',
    },
    tabletReflow: {
      flexBasis: '30%',
      minWidth: 84,
      flexGrow: 1,
      flexShrink: 1,
    },
    tabletChip: {
      alignItems: 'center',
      backgroundColor: theme.surfaceSoft,
      borderColor: theme.surfaceBorder,
      borderRadius: 16,
      borderWidth: 1,
      flex: 1,
      justifyContent: 'center',
      minHeight: 46,
      paddingVertical: 9,
      position: 'relative',
      overflow: 'hidden',
    },
    customTablet: {
      flex: 1.25,
    },
    tabletSelected: {
      backgroundColor: theme.warmSurface,
      borderColor: theme.warmBorder,
      borderWidth: 1.4,
    },
    activePillMarker: {
      backgroundColor: theme.warm,
      height: 2.5,
      position: 'absolute',
      top: 0,
      left: 14,
      right: 14,
      borderRadius: 2,
    },
    tabletNumber: {
      color: theme.textMuted,
      fontFamily: FONTS.uiBold,
      fontSize: 14,
    },
    tabletNumberSelected: {
      color: theme.warm,
      fontFamily: FONTS.uiExtraBold,
    },
    customText: {
      fontSize: 12.5,
    },
    pressed: {
      opacity: 0.75,
      transform: [{ scale: 0.98 }],
    },
  });
}
