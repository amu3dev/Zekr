import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

import { useTheme } from '../theme';

export function SanctuaryAtmosphere({
  width,
  height,
}: {
  width: number;
  height: number;
}) {
  const { theme } = useTheme();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const domeApexAuraId = `${uid}domeApexAura`;
  const ringBackAuraId = `${uid}ringBackAura`;
  const sanctuaryPillarsId = `${uid}sanctuaryPillars`;
  const cx = width / 2;

  return (
    <View
      pointerEvents="none"
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <RadialGradient id={domeApexAuraId} cx="50%" cy="18%" rx="50%" ry="35%">
            <Stop offset="0%" stopColor={theme.warmBright} stopOpacity="0.14" />
            <Stop offset="50%" stopColor={theme.accent} stopOpacity="0.08" />
            <Stop offset="100%" stopColor={theme.background} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id={ringBackAuraId} cx="50%" cy="52%" rx="48%" ry="38%">
            <Stop offset="0%" stopColor={theme.accentBright} stopOpacity="0.16" />
            <Stop offset="60%" stopColor={theme.accent} stopOpacity="0.06" />
            <Stop offset="100%" stopColor={theme.background} stopOpacity="0" />
          </RadialGradient>
          <LinearGradient id={sanctuaryPillarsId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={theme.warmBorder} stopOpacity="0" />
            <Stop offset="30%" stopColor={theme.warmBorder} stopOpacity="0.22" />
            <Stop offset="80%" stopColor={theme.surfaceBorder} stopOpacity="0.12" />
            <Stop offset="100%" stopColor={theme.background} stopOpacity="0" />
          </LinearGradient>
        </Defs>

        {/* Top Spiritual Glow */}
        <Circle cx={cx} cy={height * 0.18} r={width * 0.55} fill={`url(#${domeApexAuraId})`} />

        {/* Counter Area Central Glow */}
        <Circle cx={cx} cy={height * 0.52} r={width * 0.52} fill={`url(#${ringBackAuraId})`} />

        {/* Architectural Sanctuary Side Ribs / Arch outlines */}
        <G opacity={0.4}>
          <Path
            d={`M ${width * 0.08} ${height} L ${width * 0.08} ${height * 0.35} Q ${cx} ${height * 0.12} ${width * 0.92} ${height * 0.35} L ${width * 0.92} ${height}`}
            fill="none"
            stroke={`url(#${sanctuaryPillarsId})`}
            strokeWidth={1}
            strokeDasharray="4 6"
          />
          <Path
            d={`M ${width * 0.14} ${height} L ${width * 0.14} ${height * 0.38} Q ${cx} ${height * 0.17} ${width * 0.86} ${height * 0.38} L ${width * 0.86} ${height}`}
            fill="none"
            stroke={`url(#${sanctuaryPillarsId})`}
            strokeWidth={0.8}
            opacity={0.6}
          />
        </G>

        {/* Delicate floating 8-point stars / sparks */}
        <G opacity={0.35}>
          <Circle cx={width * 0.16} cy={height * 0.22} r={1.8} fill={theme.warmBright} />
          <Circle cx={width * 0.84} cy={height * 0.22} r={1.8} fill={theme.warmBright} />
          <Circle cx={width * 0.22} cy={height * 0.28} r={1.2} fill={theme.warm} />
          <Circle cx={width * 0.78} cy={height * 0.28} r={1.2} fill={theme.warm} />
          <Circle cx={width * 0.12} cy={height * 0.44} r={1.4} fill={theme.warm} />
          <Circle cx={width * 0.88} cy={height * 0.44} r={1.4} fill={theme.warm} />
        </G>
      </Svg>
    </View>
  );
}
