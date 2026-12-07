/** Finance-AI's shared warm-neutral design tokens. */

import { StyleSheet } from 'react-native';

export const colors = {
  primary: '#5B4632',
  beige: '#F4D9A0',
  amber: '#C8792C',
  canvas: '#F8F1E5',
  surface: '#FFF9EF',
  surfaceAlt: '#EFE4D3',
  border: '#E6D5BC',
  text: '#302419',
  textStrong: '#302419',
  muted: '#786B5B',
  accent: '#C8792C',
  accentSoft: 'rgba(200, 121, 44, 0.12)',
  positive: '#27845B',
  warning: '#D69B32',
  warningText: '#805800',
  danger: '#C7473A',
  navInactive: '#E6D5BC',
} as const;

/** Spacing scale in points. Every margin and padding is one of these. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 14,
  pill: 999,
} as const;

export const type = {
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700' as const,
    color: colors.textStrong,
  },
  heading: {
    fontSize: 19,
    lineHeight: 24,
    fontWeight: '700' as const,
    color: colors.textStrong,
  },
  subheading: { fontSize: 16, fontWeight: '600' as const, color: colors.text },
  body: { fontSize: 15, lineHeight: 21, color: colors.text },
  small: { fontSize: 13, lineHeight: 18, color: colors.muted },
  label: {
    fontSize: 11,
    fontWeight: '600' as const,
    letterSpacing: 0.6,
    textTransform: 'uppercase' as const,
    color: colors.muted,
  },
} as const;

/**
 * Shared styles.
 *
 * `Screen` handles the background and horizontal padding in one place, so screens
 * do not each re-declare the same four properties.
 */
export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  content: {
    padding: space.lg,
    gap: space.lg,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
    gap: space.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    gap: space.md,
  },
  cardTitle: {
    ...type.heading,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
  },
  rowStacked: {
    gap: space.xs,
  },
  input: {
    minHeight: 50,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: space.lg,
    fontSize: 15,
    color: colors.text,
  },
  inputFocused: {
    borderWidth: 2,
    borderColor: colors.amber,
  },
  inputMultiline: {
    height: 110,
    paddingTop: space.md,
    textAlignVertical: 'top',
  },
  button: {
    minHeight: 50,
    borderRadius: radius.sm,
    backgroundColor: colors.amber,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  buttonPressed: {
    opacity: 0.88,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 19,
    fontWeight: '700',
  },
  buttonSecondary: {
    minHeight: 46,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  buttonDanger: {
    minHeight: 46,
    borderRadius: radius.sm,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  link: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  alert: {
    borderRadius: radius.sm,
    padding: space.md,
    borderWidth: 1,
    gap: space.xs,
  },
  alertError: {
    backgroundColor: 'rgba(199, 71, 58, 0.10)',
    borderColor: colors.danger,
  },
  alertSuccess: {
    backgroundColor: 'rgba(39, 132, 91, 0.10)',
    borderColor: colors.positive,
  },
  alertInfo: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.amber,
  },
  alertText: {
    color: colors.text,
    fontSize: 14,
  },
  badge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
  },
  listEmpty: {
    padding: space.xxl,
    alignItems: 'center',
  },
  /**
   * Named layouts, so screens do not repeat geometry inline. Colour and spacing
   * still come from the tokens above; these only fix shapes.
   */
  flex: {
    flex: 1,
  },
  /** Fills the remaining width beside a sibling, e.g. a label next to a pill. */
  labelCell: {
    flex: 1,
    gap: 2,
  },
  statCell: {
    flex: 1,
    gap: space.xs,
  },
  /** Secondary text small enough to read as provenance rather than content. */
  meta: {
    fontSize: 11,
  },
  centeredText: {
    textAlign: 'center',
  },
  /** Wraps a set of chips or category buttons onto multiple lines. */
  chipRow: {
    flexWrap: 'wrap',
    gap: space.sm,
  },
  /** Compact confirm/cancel button for a screen header. */
  headerButton: {
    height: 44,
    paddingHorizontal: space.lg,
  },
  shortButton: {
    height: 44,
  },
  /** A short button that shares a row with another. */
  flexShortButton: {
    flex: 1,
    height: 44,
  },
  tightStack: {
    gap: 2,
  },
  smallButton: {
    height: 44,
    paddingHorizontal: space.md,
  },
  compactButton: {
    height: 44,
    paddingHorizontal: space.md,
  },
  meterTrack: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
  },
});

/** Colour for a status string, falling back to muted for anything unknown. */
export function statusColor(status: string): string {
  switch (status.toUpperCase()) {
    case 'ACTIVE':
    case 'PAID':
    case 'COMPLETED':
    case 'OK':
      return colors.positive;
    case 'PENDING':
    case 'DUE':
    case 'PARTIAL':
    case 'WARNING':
      return colors.warningText;
    case 'OVERDUE':
    case 'EXCEEDED':
    case 'CANCELLED':
    case 'FAILED':
      return colors.danger;
    default:
      return colors.muted;
  }
}

/** Colour for a fraud risk level. */
export function riskColor(level: string): string {
  switch (level.toUpperCase()) {
    case 'CRITICAL':
    case 'HIGH':
      return colors.danger;
    case 'MEDIUM':
      return colors.warningText;
    default:
      return colors.muted;
  }
}
