// iOS system dark palette (grouped). Mirrors UIKit's semantic colors so the app
// reads as native: true-black background, layered grouped surfaces, label colors
// with the standard secondary/tertiary opacities, and systemRed as the accent.
export const colors = {
  bg: '#000000',
  surface: '#1C1C1E', // secondarySystemGroupedBackground
  surfaceHi: '#2C2C2E', // tertiarySystemGroupedBackground
  border: '#38383A', // opaque separator
  text: '#FFFFFF', // label
  textDim: 'rgba(235,235,245,0.6)', // secondaryLabel
  textFaint: 'rgba(235,235,245,0.3)', // tertiaryLabel
  accent: '#FF453A', // systemRed (dark)
  accentDim: 'rgba(255,69,58,0.25)',
  ember: '#FF9F0A', // systemOrange (dark)
  success: '#30D158', // systemGreen (dark)
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 20,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

export const font = {
  black: '800' as const,
  bold: '700' as const,
  semibold: '600' as const,
  regular: '400' as const,
};

// iOS type ramp (San Francisco is the RN default on iOS — never set fontFamily).
export const type = {
  largeTitle: { fontSize: 34, fontWeight: font.bold, letterSpacing: 0.37 },
  title1: { fontSize: 28, fontWeight: font.bold, letterSpacing: 0.36 },
  title2: { fontSize: 22, fontWeight: font.bold, letterSpacing: 0.35 },
  body: { fontSize: 17, fontWeight: font.regular, letterSpacing: -0.41 },
  bodyEmph: { fontSize: 17, fontWeight: font.semibold, letterSpacing: -0.41 },
  subhead: { fontSize: 15, fontWeight: font.regular, letterSpacing: -0.24 },
  footnote: { fontSize: 13, fontWeight: font.regular, letterSpacing: -0.08 },
  caption: { fontSize: 12, fontWeight: font.regular, letterSpacing: 0 },
} as const;
