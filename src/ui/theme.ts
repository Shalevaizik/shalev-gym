// The app's look (1.4.0, design option D, v2): dark only, lime for actions, violet for information,
// and milky tiles on fixed dark steps. Every screen takes its colours from here, so the whole app
// follows one change. Design canvas (row "v2 · lime + violet"): https://claude.ai/artifact/MiQ1ZUC1waYJpFzef6hUi5

const dark = {
  // Dark steps: background → tile → raised → border (decided 2026-12-01).
  background: '#0B0D0B',
  // Milky tiles: the tile step, slightly see-through so the soft glow behind a screen shows.
  surface: 'rgba(23, 26, 28, 0.82)',
  // Raised: selected items, set tiles, the selected tab, secondary buttons that sit on a tile.
  surfaceStrong: '#22262A',
  // Menus and pop-ups drawn over a screen need a solid colour, or the screen shows through.
  panel: '#171A1C',
  border: '#2E3338',
  text: '#F3F5F8',
  textMuted: '#A7AFBC',
  // Lime = act / good: main buttons, done, today, growing, fresh.
  accent: '#C6F432',
  accentSoft: 'rgba(198, 244, 50, 0.14)',
  onAccent: '#101405',
  // Violet = information: the sets ring, rest days, the rest timer, records, counts.
  info: '#A99BFF',
  infoSoft: 'rgba(169, 155, 255, 0.14)',
  onInfo: '#14102E',
  ripple: 'rgba(255, 255, 255, 0.14)',
  // Coral-red is for warnings only: deleting, ending, errors, overtrained, trained yesterday.
  danger: '#FF6B5A',
  onDanger: '#2A0B06',
  // Analyse shares the accent; Smart workout and other "coming soon" parts are dimmed tiles.
  analyse: '#C6F432',
  onAnalyse: '#101405',
  eat: 'rgba(23, 26, 28, 0.82)',
  onEat: '#A7AFBC',
  overlay: 'rgba(0, 0, 0, 0.6)',
  // One status scale everywhere (monthly heat, requirement 19b): neglected → maintaining → growing →
  // overtrained. Each step also differs in lightness, so it reads for colour-blind users too.
  heatNeglected: '#6A737D',
  heatMaintaining: '#A99BFF',
  heatGrowing: '#C6F432',
  heatOvertrained: '#FF6B5A',
  // Body parts that aren't tracked (head, hands, knees).
  bodyNeutral: '#353B42',
  // Recovery scale: fresh (accent), recovering (violet), trained yesterday (coral-red).
  recovering: '#A99BFF',
  trainedYesterday: '#FF6B5A',
  // The soft glow behind key screens.
  glow: '#C6F432',
};

export type Theme = typeof dark;

// Three roundings only: small buttons and inputs, tiles and cards, and pills for main buttons and chips.
export const RADIUS = { small: 12, tile: 22, pill: 999 } as const;

// Fonts: Space Grotesk for headings and big numbers, the phone's own font for text.
export const FONT = {
  display: 'SpaceGrotesk_700Bold',
  displayMedium: 'SpaceGrotesk_600SemiBold',
};

// 1.4.0 is dark only (decided 2026-11-27); a light version of the design is kept on the canvas.
export function useTheme(): Theme {
  return dark;
}
