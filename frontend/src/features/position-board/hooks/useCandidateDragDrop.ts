import { KeyboardEvent, useCallback, useRef, useState } from 'react';
import { strings } from '../i18n/strings';
import { Candidate, InterviewStep } from '../types/positionBoard';
import { MoveOutcome } from './usePositionBoard';

interface UseCandidateDragDropParams {
  steps: InterviewStep[];
  move: (candidate: Candidate, targetStep: InterviewStep) => Promise<MoveOutcome>;
  announce: (message: string) => void;
}

export interface CandidateDragDrop {
  /** Id of the card currently being dragged, for visual feedback. */
  draggingId: string | null;
  onCardDragStart: (candidate: Candidate) => void;
  onCardDragEnd: () => void;
  onColumnDrop: (targetStep: InterviewStep) => void;
  /** Keyboard alternative: ←/→ moves the focused card to the adjacent phase. */
  onCardKeyDown: (
    candidate: Candidate,
    event: KeyboardEvent<HTMLElement>
  ) => void;
}

/**
 * Encapsulates both pointer drag-and-drop and the keyboard-accessible alternative for
 * moving a candidate between phases. The actual persistence/rollback is delegated to
 * `move`; this hook only owns the interaction and announces the result for a11y.
 */
export function useCandidateDragDrop({
  steps,
  move,
  announce,
}: UseCandidateDragDropParams): CandidateDragDrop {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  // The dragged candidate is held in a ref so the drop handler can read it without
  // recreating callbacks on every drag (keeps INP low and callbacks stable).
  const draggedCandidate = useRef<Candidate | null>(null);

  const performMove = useCallback(
    async (candidate: Candidate, targetStep: InterviewStep) => {
      const outcome = await move(candidate, targetStep);
      if (outcome === 'moved') {
        announce(strings.a11y.moved(candidate.fullName, targetStep.name));
      } else if (outcome === 'failed') {
        announce(strings.a11y.moveFailed(candidate.fullName, targetStep.name));
      }
    },
    [move, announce]
  );

  const onCardDragStart = useCallback((candidate: Candidate) => {
    draggedCandidate.current = candidate;
    setDraggingId(candidate.id);
  }, []);

  const onCardDragEnd = useCallback(() => {
    draggedCandidate.current = null;
    setDraggingId(null);
  }, []);

  const onColumnDrop = useCallback(
    (targetStep: InterviewStep) => {
      const candidate = draggedCandidate.current;
      draggedCandidate.current = null;
      setDraggingId(null);
      if (candidate) {
        void performMove(candidate, targetStep);
      }
    },
    [performMove]
  );

  const onCardKeyDown = useCallback(
    (candidate: Candidate, event: KeyboardEvent<HTMLElement>) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
        return;
      }
      const index = steps.findIndex(
        (step) => step.name === candidate.currentInterviewStep
      );
      if (index === -1) {
        return;
      }
      const targetStep =
        event.key === 'ArrowRight' ? steps[index + 1] : steps[index - 1];
      if (!targetStep) {
        // Already at the first/last phase: nothing to do.
        return;
      }
      event.preventDefault();
      void performMove(candidate, targetStep);
    },
    [steps, performMove]
  );

  return {
    draggingId,
    onCardDragStart,
    onCardDragEnd,
    onColumnDrop,
    onCardKeyDown,
  };
}
