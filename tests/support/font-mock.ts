const registeredFonts = new Set<string>();

/** Browser QA shim for expo-font: registers bundled data-URL fonts and reports loaded immediately. */
export function useFonts(fontMap?: Record<string, unknown>): readonly [boolean, Error | null] {
  if (typeof document !== 'undefined' && fontMap) {
    for (const [family, source] of Object.entries(fontMap)) {
      if (registeredFonts.has(family) || typeof source !== 'string' || !source) continue;
      registeredFonts.add(family);
      const style = document.createElement('style');
      const safeFamily = family.replace(/[^a-zA-Z0-9_-]/g, '');
      style.textContent = `@font-face { font-family: "${safeFamily}"; src: url("${source}"); font-display: swap; }`;
      document.head.appendChild(style);
    }
  }
  return [true, null] as const;
}

export function isLoaded(): boolean {
  return true;
}

export async function loadAsync(): Promise<void> {}
