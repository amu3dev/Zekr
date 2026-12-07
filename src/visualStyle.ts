export const VISUAL_STYLES = ['sanctuary', 'classic'] as const;
export type VisualStyle = (typeof VISUAL_STYLES)[number];
export const DEFAULT_VISUAL_STYLE: VisualStyle = 'sanctuary';

export function isVisualStyle(value: unknown): value is VisualStyle {
  return typeof value === 'string' && (VISUAL_STYLES as readonly string[]).includes(value);
}
