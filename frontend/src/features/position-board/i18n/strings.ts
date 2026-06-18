/**
 * Single source of all user-facing copy for the position board.
 *
 * Centralizing strings here keeps content separate from structure so they are ready
 * for extraction by a translation tool. The project has no i18n library, so this is a
 * plain typed object rather than a framework abstraction (YAGNI).
 */
export const strings = {
  positionTitleFallback: 'Position',
  back: {
    navLabel: 'Breadcrumb',
    label: 'Back to positions list',
  },
  loading: 'Loading the board…',
  error: {
    title: 'Could not load the board',
    retry: 'Retry',
  },
  emptyPhases: 'This position has no interview phases configured yet.',
  emptyColumn: 'No candidates',
  card: {
    score: (score: number): string => `Average score: ${score}`,
    moveInstructions:
      'Use the left and right arrow keys to move this candidate to the previous or next phase.',
  },
  dropError: (name: string, reason: string): string =>
    `Could not move "${name}": ${reason}`,
  a11y: {
    boardLabel: 'Candidates grouped by interview phase',
    columnLabel: (name: string, count: number): string =>
      `${name} phase, ${count} ${count === 1 ? 'candidate' : 'candidates'}`,
    moved: (name: string, phase: string): string =>
      `${name} moved to ${phase}.`,
    moveFailed: (name: string, phase: string): string =>
      `Could not move ${name} to ${phase}. The card was returned to its previous phase.`,
  },
} as const;
