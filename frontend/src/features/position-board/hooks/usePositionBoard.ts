import { useCallback, useEffect, useMemo, useState } from 'react';
import { strings } from '../i18n/strings';
import {
  getCandidates,
  getInterviewFlow,
  updateCandidateStage,
} from '../services/positionBoardService';
import { Candidate, InterviewStep } from '../types/positionBoard';
import { groupCandidatesByStepName, sortStepsByOrder } from '../utils/board';

export type BoardStatus = 'loading' | 'error' | 'ready';

/** Outcome of a stage move, used by callers to drive announcements. */
export type MoveOutcome = 'moved' | 'unchanged' | 'failed';

export interface PositionBoard {
  status: BoardStatus;
  loadError: string | null;
  positionName: string;
  steps: InterviewStep[];
  candidatesByStep: Record<string, Candidate[]>;
  updateError: string | null;
  clearUpdateError: () => void;
  reload: () => void;
  /** Optimistically moves a candidate to a phase and persists it, rolling back on error. */
  moveCandidate: (
    candidate: Candidate,
    targetStep: InterviewStep
  ) => Promise<MoveOutcome>;
}

/**
 * Owns all board state: loads the interview flow and candidates for a position, and
 * applies optimistic stage moves with rollback. State lives here (a single hook) and is
 * passed one level down to the board components — no context is needed because the
 * consumers are not distant in the tree.
 */
export function usePositionBoard(positionId: string | undefined): PositionBoard {
  const [status, setStatus] = useState<BoardStatus>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [positionName, setPositionName] = useState<string>(
    strings.positionTitleFallback
  );
  const [steps, setSteps] = useState<InterviewStep[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [updateError, setUpdateError] = useState<string | null>(null);

  const load = useCallback(async (id: string) => {
    setStatus('loading');
    setLoadError(null);
    try {
      const [flow, candidateList] = await Promise.all([
        getInterviewFlow(id),
        getCandidates(id),
      ]);
      setPositionName(flow.positionName || strings.positionTitleFallback);
      setSteps(sortStepsByOrder(flow.interviewFlow.interviewSteps));
      setCandidates(candidateList);
      setStatus('ready');
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : strings.error.title
      );
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    if (positionId) {
      void load(positionId);
    }
  }, [positionId, load]);

  const reload = useCallback(() => {
    if (positionId) {
      void load(positionId);
    }
  }, [positionId, load]);

  const clearUpdateError = useCallback(() => setUpdateError(null), []);

  const moveCandidate = useCallback(
    async (
      candidate: Candidate,
      targetStep: InterviewStep
    ): Promise<MoveOutcome> => {
      // No-op moves (dropping onto the same column) must not hit the network.
      if (candidate.currentInterviewStep === targetStep.name) {
        return 'unchanged';
      }

      const previousStep = candidate.currentInterviewStep;
      setUpdateError(null);
      setCandidates((current) =>
        current.map((item) =>
          item.id === candidate.id
            ? { ...item, currentInterviewStep: targetStep.name }
            : item
        )
      );

      try {
        await updateCandidateStage(candidate.id, {
          applicationId: candidate.applicationId,
          currentInterviewStep: String(targetStep.id),
        });
        return 'moved';
      } catch (error) {
        // Roll back the optimistic move and surface the failure.
        setCandidates((current) =>
          current.map((item) =>
            item.id === candidate.id
              ? { ...item, currentInterviewStep: previousStep }
              : item
          )
        );
        const reason = error instanceof Error ? error.message : 'unknown error';
        setUpdateError(strings.dropError(candidate.fullName, reason));
        return 'failed';
      }
    },
    []
  );

  const candidatesByStep = useMemo(
    () => groupCandidatesByStepName(candidates),
    [candidates]
  );

  return {
    status,
    loadError,
    positionName,
    steps,
    candidatesByStep,
    updateError,
    clearUpdateError,
    reload,
    moveCandidate,
  };
}
