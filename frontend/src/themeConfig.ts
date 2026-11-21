/**
 * ============================================================================
 * CUSTOMIZATION AREA 3: COMPONENT APPEARANCE & THEME TOKENS (src/themeConfig.ts)
 * ============================================================================
 * Modify any Tailwind class strings or hex values here to customize the look
 * of Hydro-Analysis without hunting through individual component files.
 *
 * Note: Core CSS variables (background gradient, title font gradient, font
 * families) live in `src/index.css` under CUSTOMIZATION AREA 1.
 * ============================================================================
 */

export const HYDRO_THEME = {
  /**
   * Layout container width & spacing:
   * Adjust `max-w-7xl` or horizontal padding (`px-4 sm:px-6 lg:px-8`) to widen or tighten the layout.
   */
  layout: {
    container: 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8',
    sectionGap: 'space-y-8',
  },

  /**
   * Card & Panel Surfaces:
   */
  surfaces: {
    panel: 'rounded-xl bg-[#091b38]/95 border border-sky-400/18',
    panelElevated: 'rounded-xl bg-[#0e254a]/95 border border-sky-300/25',
    panelHover: 'transition-colors duration-150 hover:bg-[#0e254a] hover:border-sky-400/35',
    divider: 'border-sky-400/15',
    input:
      'w-full rounded-lg bg-[#05132b] border border-sky-400/25 px-3.5 py-2.5 text-sm text-[#eaf3ff] placeholder-[#6f93bf] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus:border-sky-400 transition-colors',
  },

  /**
   * Title & Text Styles:
   */
  typography: {
    heroTitle: 'hydro-title-gradient text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight',
    sectionTitle: 'hydro-title-gradient text-2xl sm:text-3xl font-bold tracking-tight',
    cardTitle: 'hydro-display-font text-lg font-semibold text-[#eaf3ff]',
    subtitle: 'text-[#a5c4e8] text-sm sm:text-base leading-relaxed',
    metaText: 'text-xs text-[#7fa4d1]',
  },

  /**
   * yay buttons
   */
  buttons: {
    primary:
      'inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:from-blue-500 hover:to-sky-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer',
    secondary:
      'inline-flex items-center justify-center gap-2 rounded-lg bg-[#0e254a] border border-sky-400/25 px-4 py-2 text-sm font-medium text-[#d7e8ff] hover:bg-[#143263] hover:border-sky-300/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer',
    ghost:
      'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-[#9ec2eb] hover:text-white hover:bg-sky-400/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer',
    danger:
      'inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-500/15 border border-rose-400/30 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer',
  },

  /**
   * consumption bars and anomaly indicators in the monthly consumption chart:
   */
  chart: {
    barStart: '#38bdf8', // top pf normal usage bars
    barEnd: '#1d4ed8', //  base of normal usage bars
    anomalyStart: '#ffea62', //  for unusually high consumption top gradient
    anomalyEnd: '#c90000', // for unusually high consumption base gradient
    gridLine: 'rgba(125, 211, 252, 0.12)',
    axisLabel: '#7fa4d1',
  },

  /**
   * status indicators for normal vs. unusual high consumption readings :
   */
  status: {
    normalText: 'text-sky-300',
    warningText: 'text-amber-300',
    warningSurface: 'bg-amber-500/10 border border-amber-400/30',
  },
} as const;
