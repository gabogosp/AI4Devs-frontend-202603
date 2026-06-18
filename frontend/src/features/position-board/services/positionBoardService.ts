import { z } from 'zod';
import { API_BASE_URL } from '../config/apiConfig';
import {
  candidatesResponseSchema,
  interviewFlowResponseSchema,
  updateStageResponseSchema,
  Candidate,
  InterviewFlowResponse,
  UpdateStagePayload,
  UpdateStageResponse,
} from '../types/positionBoard';

/**
 * Fetches JSON and validates it against a Zod schema.
 *
 * Network failures, non-2xx responses, and shape mismatches are all surfaced as
 * descriptive `Error`s so the UI can show a single, consistent failure message.
 * `fetch` is used because the project does not install axios.
 */
async function requestJson<S extends z.ZodTypeAny>(
  url: string,
  schema: S,
  context: string,
  init?: RequestInit
): Promise<z.infer<S>> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new Error(`${context}: the network request failed`);
  }

  if (!response.ok) {
    throw new Error(`${context} (HTTP ${response.status})`);
  }

  const payload: unknown = await response.json();
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    throw new Error(`${context}: the response did not match the expected shape`);
  }
  return parsed.data;
}

/** GET /positions/:id/interviewFlow — phases and position name for the board. */
export function getInterviewFlow(
  positionId: string
): Promise<InterviewFlowResponse> {
  return requestJson(
    `${API_BASE_URL}/position/${positionId}/interviewflow`,
    interviewFlowResponseSchema,
    'Loading the interview flow'
  );
}

/** GET /positions/:id/candidates — candidates to place on the board. */
export function getCandidates(positionId: string): Promise<Candidate[]> {
  return requestJson(
    `${API_BASE_URL}/position/${positionId}/candidates`,
    candidatesResponseSchema,
    'Loading the candidates'
  );
}

/** PUT /candidates/:id/stage — persists a candidate's new phase after a move. */
export function updateCandidateStage(
  candidateId: string,
  payload: UpdateStagePayload
): Promise<UpdateStageResponse> {
  return requestJson(
    `${API_BASE_URL}/candidates/${candidateId}`,
    updateStageResponseSchema,
    'Updating the candidate stage',
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }
  );
}
