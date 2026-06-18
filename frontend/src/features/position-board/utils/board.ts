import { Candidate, InterviewStep } from '../types/positionBoard';

/** Returns the steps sorted by `orderIndex` ascending without mutating the input. */
export function sortStepsByOrder(steps: InterviewStep[]): InterviewStep[] {
  return [...steps].sort((a, b) => a.orderIndex - b.orderIndex);
}

/**
 * Groups candidates by their current phase name so each column can render in O(1).
 * A candidate is matched to a column whose `name` equals its `currentInterviewStep`.
 */
export function groupCandidatesByStepName(
  candidates: Candidate[]
): Record<string, Candidate[]> {
  return candidates.reduce<Record<string, Candidate[]>>((groups, candidate) => {
    (groups[candidate.currentInterviewStep] ??= []).push(candidate);
    return groups;
  }, {});
}
