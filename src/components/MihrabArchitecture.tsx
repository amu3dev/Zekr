import { useId } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import type { ThemeTokens } from '../theme';

/**
 * Authentic Andalusian Mihrab & Islamic Architectural Motifs
 * Designed for rich Arabic-first sacred geometry in Zekr.
 */

interface CornerProps {
  size: number;
  color: string;
  accentColor?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Classical Islamic Corner Arabesque (زخرفة توريق إسلامية للأركان)
 * Symmetrical floriated palmette corner ornament.
 */
export function ArabesqueCorner({ size, color, accentColor, style }: CornerProps) {
  const accent = accentColor || color;
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" style={style}>
      <Path
        d="M 2 2 L 38 2 C 34 8, 30 14, 24 16 C 18 18, 14 24, 12 32 C 10 36, 8 38, 2 38 L 2 2 Z"
        fill="none"
        stroke={color}
        strokeWidth={1}
        opacity={0.4}
      />
      {/* Primary floral scroll curves */}
      <Path
        d="M 4 4 Q 18 6 22 18 Q 24 28 36 36"
        fill="none"
        stroke={accent}
        strokeWidth={1.2}
      />
      <Path
        d="M 4 4 Q 6 18 18 22 Q 28 24 36 36"
        fill="none"
        stroke={color}
        strokeWidth={0.8}
        opacity={0.7}
      />
      {/* Decorative rosettes & leaves */}
      <Circle cx={12} cy={12} r={2.5} fill={accent} opacity={0.85} />
      <Circle cx={22} cy={8} r={1.5} fill={color} opacity={0.7} />
      <Circle cx={8} cy={22} r={1.5} fill={color} opacity={0.7} />
      <Path
        d="M 4 4 L 14 4 L 4 14 Z"
        fill={accent}
        opacity={0.25}
      />
      <Circle cx={4} cy={4} r={1.5} fill={accent} />
    </Svg>
  );
}

/**
 * Traditional Misbaha Separator Disc (فاصل المسبحة المذهب)
 * Positioned at beads 11 and 22, traditional silver/gold filigree disc with jewel center.
 */
export function MisbahaSeparatorMarker({
  cx,
  cy,
  radius,
  theme,
}: {
  cx: number;
  cy: number;
  radius: number;
  theme: ThemeTokens;
}) {
  return (
    <G>
      {/* Outer radiant halo */}
      <Circle
        cx={cx}
        cy={cy}
        r={radius + 2.0}
        fill={theme.warm}
        opacity={0.25}
      />
      {/* Starburst filigree diamond / disc */}
      <Circle
        cx={cx}
        cy={cy}
        r={radius + 0.8}
        fill={theme.warmDeep}
        stroke={theme.warmBright}
        strokeWidth={0.8}
      />
      {/* Inner gem core */}
      <Circle
        cx={cx}
        cy={cy}
        r={radius * 0.65}
        fill={theme.warmBright}
      />
      {/* 4 cardinal filigree teeth */}
      <Path
        d={`M ${cx - radius - 1.6} ${cy} L ${cx + radius + 1.6} ${cy} M ${cx} ${cy - radius - 1.6} L ${cx} ${cy + radius + 1.6}`}
        stroke={theme.warmBright}
        strokeWidth={0.9}
        strokeLinecap="round"
      />
      {/* Center brilliant glint */}
      <Circle
        cx={cx - 0.7}
        cy={cy - 0.7}
        r={radius * 0.25}
        fill={theme.beadActiveHighlight}
      />
    </G>
  );
}

/**
 * Andalusian Minaret Finial & Tassel (شاهد المسبحة والمئذنة الأندلسية)
 * Anchors the apex of the prayer beads with classical craftsmanship.
 */
export function AndalusianMinaretFinial({
  cx,
  cy,
  theme,
  size = 28,
}: {
  cx: number;
  cy: number;
  theme: ThemeTokens;
  size?: number;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const finialGoldId = `${uid}finialGold`;
  const s = size / 28;
  return (
    <G transform={`translate(${cx}, ${cy})`}>
      <Defs>
        <LinearGradient id={finialGoldId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor={theme.warmBright} />
          <Stop offset="50%" stopColor={theme.warm} />
          <Stop offset="100%" stopColor={theme.warmDeep} />
        </LinearGradient>
      </Defs>

      {/* Base ring collar connecting to bead strand */}
      <Circle cx={0} cy={1.6 * s} r={3.2 * s} fill={`url(#${finialGoldId})`} stroke={theme.warmBright} strokeWidth={0.6 * s} />

      {/* Main architectural minaret tower */}
      <Path
        d={`M ${-4 * s} ${-3 * s} L ${4 * s} ${-3 * s} L ${3 * s} ${-10 * s} L ${-3 * s} ${-10 * s} Z`}
        fill={`url(#${finialGoldId})`}
        stroke={theme.warmBright}
        strokeWidth={0.6 * s}
      />
      {/* Arch cutout detail on minaret */}
      <Path
        d={`M ${-1.5 * s} ${-4 * s} Q 0 ${-7 * s} ${1.5 * s} ${-4 * s} Z`}
        fill={theme.ringInner}
      />

      {/* Minaret Dome & Balcony */}
      <Rect
        x={-5 * s}
        y={-12 * s}
        width={10 * s}
        height={2.2 * s}
        rx={1 * s}
        fill={theme.warmBright}
      />
      {/* Pointed dome */}
      <Path
        d={`M ${-3.5 * s} ${-12 * s} Q 0 ${-20 * s} ${3.5 * s} ${-12 * s} Z`}
        fill={`url(#${finialGoldId})`}
        stroke={theme.warmBright}
        strokeWidth={0.5 * s}
      />

      {/* Spire with Crescent (الهلال) */}
      <Path
        d={`M 0 ${-20 * s} L 0 ${-25 * s}`}
        stroke={theme.warmBright}
        strokeWidth={0.8 * s}
      />
      {/* Delicate Crescent Moon at tip */}
      <Path
        d={`M ${-2 * s} ${-27 * s} A ${2.5 * s} ${2.5 * s} 0 1 0 ${1.5 * s} ${-23 * s} A ${2 * s} ${2 * s} 0 1 1 ${-2 * s} ${-27 * s} Z`}
        fill={theme.warmBright}
      />

      {/* Short tassel terminating cleanly above bead 0 */}
      <Path
        d={`M ${-1.4 * s} ${3.2 * s} L ${-2 * s} ${5.2 * s} M 0 ${3.2 * s} L 0 ${5.6 * s} M ${1.4 * s} ${3.2 * s} L ${2 * s} ${5.2 * s}`}
        stroke={theme.warm}
        strokeWidth={0.8 * s}
        strokeLinecap="round"
        opacity={0.85}
      />
      <Circle cx={0} cy={6.2 * s} r={1.2 * s} fill={theme.warmBright} />
    </G>
  );
}

/**
 * Inner Mihrab Arch (محراب نوراني للعدّاد المركزي)
 * Creates an exquisite architectural sanctuary archway framing the count numerals.
 */
export function InnerMihrabArch({
  width,
  height,
  theme,
}: {
  width: number;
  height: number;
  theme: ThemeTokens;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const glowId = `${uid}mihrabSanctuaryGlow`;
  const borderId = `${uid}mihrabBorderGold`;
  const w = width;
  const h = height;
  const cx = w / 2;

  // Horseshoe arch path
  // Starts bottom left, goes up to shoulder, curves inward then upward to pointed crown
  const archPath = `
    M ${w * 0.18} ${h * 0.92}
    L ${w * 0.18} ${h * 0.52}
    C ${w * 0.14} ${h * 0.42}, ${w * 0.22} ${h * 0.22}, ${cx} ${h * 0.08}
    C ${w * 0.78} ${h * 0.22}, ${w * 0.86} ${h * 0.42}, ${w * 0.82} ${h * 0.52}
    L ${w * 0.82} ${h * 0.92}
    Z
  `;

  const innerArchPath = `
    M ${w * 0.22} ${h * 0.90}
    L ${w * 0.22} ${h * 0.52}
    C ${w * 0.19} ${h * 0.44}, ${w * 0.26} ${h * 0.26}, ${cx} ${h * 0.13}
    C ${w * 0.74} ${h * 0.26}, ${w * 0.81} ${h * 0.44}, ${w * 0.78} ${h * 0.52}
    L ${w * 0.78} ${h * 0.90}
    Z
  `;

  return (
    <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute' }}>
      <Defs>
        <RadialGradient id={glowId} cx="50%" cy="40%" rx="60%" ry="60%">
          <Stop offset="0%" stopColor={theme.warmBright} stopOpacity="0.14" />
          <Stop offset="55%" stopColor={theme.surfaceElevated} stopOpacity="0.8" />
          <Stop offset="85%" stopColor={theme.ringInner} stopOpacity="0.95" />
          <Stop offset="100%" stopColor={theme.ringOuter} stopOpacity="1" />
        </RadialGradient>
        <LinearGradient id={borderId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor={theme.warmBright} stopOpacity="0.9" />
          <Stop offset="45%" stopColor={theme.warm} stopOpacity="0.6" />
          <Stop offset="100%" stopColor={theme.warmDeep} stopOpacity="0.3" />
        </LinearGradient>
      </Defs>

      {/* Outer mihrab shape with sanctuary gradient */}
      <Path
        d={archPath}
        fill={`url(#${glowId})`}
        stroke={`url(#${borderId})`}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />

      {/* Inner framing cusped line */}
      <Path
        d={innerArchPath}
        fill="none"
        stroke={theme.surfaceBorder}
        strokeWidth={0.8}
        strokeDasharray="4 3"
        opacity={0.65}
      />

      {/* Keystone / Apex finial jewel */}
      <Circle cx={cx} cy={h * 0.08} r={3} fill={theme.warmBright} />
      <Path
        d={`M ${cx - 5} ${h * 0.08} L ${cx} ${h * 0.05} L ${cx + 5} ${h * 0.08} Z`}
        fill={theme.warm}
      />

      {/* Geometric radial lattice rays in the dome ceiling */}
      <G opacity={0.35}>
        <Path d={`M ${cx} ${h * 0.12} L ${cx - w * 0.16} ${h * 0.32}`} stroke={theme.warm} strokeWidth={0.8} />
        <Path d={`M ${cx} ${h * 0.12} L ${cx - w * 0.08} ${h * 0.36}`} stroke={theme.warm} strokeWidth={0.8} />
        <Path d={`M ${cx} ${h * 0.12} L ${cx} ${h * 0.38}`} stroke={theme.warm} strokeWidth={0.8} />
        <Path d={`M ${cx} ${h * 0.12} L ${cx + w * 0.08} ${h * 0.36}`} stroke={theme.warm} strokeWidth={0.8} />
        <Path d={`M ${cx} ${h * 0.12} L ${cx + w * 0.16} ${h * 0.32}`} stroke={theme.warm} strokeWidth={0.8} />
      </G>

      {/* Base plinth ornamental line */}
      <Path
        d={`M ${w * 0.16} ${h * 0.92} L ${w * 0.84} ${h * 0.92}`}
        stroke={theme.warmBorder}
        strokeWidth={1.2}
      />
    </Svg>
  );
}
