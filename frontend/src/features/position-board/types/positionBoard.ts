import { z } from 'zod';

/**
 * Runtime schemas and inferred types for the three position-board endpoints.
 *
 * The TS types are derived from the Zod schemas via `z.infer`, so the runtime
 * validation and the compile-time models cannot drift apart.
 */

/**
 * Coerces an id to a stable string. The candidates endpoint and the API spec are
 * inconsistent about numeric vs. string ids, so we normalize to string at the boundary.
 */
const idSchema = z.union([z.string(), z.number()]).transform(String);

export const interviewStepSchema = z.object({
  id: z.number(),
  interviewFlowId: z.number(),
  interviewTypeId: z.number(),
  name: z.string(),
  orderIndex: z.number(),
});

export const interviewFlowResponseSchema = z.object({
  positionName: z.string(),
  interviewFlow: z.object({
    id: z.number(),
    description: z.string(),
    interviewSteps: z.array(interviewStepSchema),
  }),
});

/**
 * `id` and `applicationId` are not part of the documented GET shape but are required
 * to persist a stage change; see the implementation note. They are coerced leniently.
 */
export const candidateSchema = z.object({
  id: idSchema,
  applicationId: idSchema,
  fullName: z.string(),
  currentInterviewStep: z.string(),
  averageScore: z.number(),
});

export const candidatesResponseSchema = z.array(candidateSchema);

// The frontend only needs to know the update succeeded, so `data` is validated
// loosely: requiring its exact shape would risk false rollbacks on harmless backend
// field differences. The real contract is enforced server-side.
export const updateStageResponseSchema = z.object({
  message: z.string(),
  data: z.unknown(),
});

export type InterviewStep = z.infer<typeof interviewStepSchema>;
export type InterviewFlowResponse = z.infer<typeof interviewFlowResponseSchema>;
export type Candidate = z.infer<typeof candidateSchema>;
export type UpdateStageResponse = z.infer<typeof updateStageResponseSchema>;

/** Request body of PUT /candidates/:id/stage. */
export interface UpdateStagePayload {
  applicationId: string;
  /** The id of the target interview step the candidate is moved to. */
  currentInterviewStep: string;
}
