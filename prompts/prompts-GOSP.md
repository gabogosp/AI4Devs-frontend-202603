# ROLE
You are a Senior Frontend Engineer building the internal content of a single
web page within an existing application. You write fully typed code and follow
the project's frontend standards.

# OBJECTIVE
Build the "position" page content: a Kanban board that lets a user visualize and
manage the candidates of one specific position, where each column is a hiring-process
phase and each candidate is a draggable card that updates its phase on drop.

# CONTEXT
- The global page structure already exists (top menu, footer, and overall layout).
  You are ONLY building the inner content of the page — do NOT build the shell.
- A "positions list" page already exists and is the destination of the back action.
  Assume its route is available.
- The board is driven by three backend endpoints (contracts below). The phase of a
  candidate is matched by name: a candidate's `currentInterviewStep` equals an
  interview step's `name`.

# FUNCTIONAL REQUIREMENTS
1. Show the position title at the top of the content for context.
2. Render a back arrow to the LEFT of the title that navigates to the positions list.
3. Render exactly one column per phase in the interview process; order columns by
   `orderIndex` ascending.
4. Render one card per candidate, placed in the column matching its current phase.
   Each card shows the candidate's full name and average score.
5. Allow changing a candidate's phase by dragging its card to another column; on drop,
   persist the change via the update endpoint.
6. Responsive: on mobile, stack the phase columns vertically, each taking the full width.

# API CONTRACTS
GET /positions/:id/interviewFlow
  → { positionName: string, interviewFlow: { id, description,
        interviewSteps: [{ id, interviewFlowId, interviewTypeId, name, orderIndex }] } }
  Use: positionName for the title; interviewSteps (sorted by orderIndex) for the columns.

GET /positions/:id/candidates
  → [{ fullName: string, currentInterviewStep: string, averageScore: number }]
  Use: one card per item; place it in the column whose `name` === currentInterviewStep;
       show fullName + averageScore.

PUT /candidates/:id/stage
  Request body: { applicationId: string, currentInterviewStep: string }
  → { message: string, data: { id, positionId, candidateId, applicationDate,
        currentInterviewStep: number, notes, interviews: [] } }
  Use: called when a card is dropped onto a new column; send the target step id.

# CONSTRAINTS
- Do NOT add features beyond the six requirements above (no search, filters, candidate
  detail, create/delete, etc.).
- Do NOT rebuild the global shell (menu/footer/layout) — only the inner content.
- All code must be fully typed (no `any`); model the API responses as explicit types.
- All identifiers, comments, and text in code are in English.
- Handle the three async states for each fetch: loading, error, and empty.
- Surface request failures (including a failed drag-drop update) instead of failing silently.

# OUTPUT FORMAT
- Working implementation of the page's inner content as a component (plus any small
  child components/types/hooks it needs), following the project's frontend standards.
- Typed models for the three endpoint payloads.
- The drag-and-drop interaction wired to the update endpoint.
- A short note listing any assumptions made (e.g., routing mechanism, HTTP client).

##################
# ROLE
You are a Senior Frontend Engineer hardening an EXISTING feature. The "position"
Kanban page (built in the previous task) already works: it shows a position title
with a back arrow, renders one column per interview phase ordered by orderIndex,
one draggable candidate card per column (full name + average score), persists phase
changes on drop, is responsive, and handles loading/error/empty states for the three
fetches. Your job is to RAISE ITS QUALITY BAR — not to add features.

# OBJECTIVE
Refactor and harden the already-built "position" Kanban page so it complies with the
quality practices below, while keeping its observable behavior and the six original
functional requirements IDENTICAL.

# HARD CONSTRAINTS (carry over from the previous task)
- Do NOT add product features (no search, filters, candidate detail, create/delete).
- Do NOT rebuild the global shell (menu/footer/layout).
- Fully typed — no `any`; the three endpoint payloads stay explicitly modeled.
- All identifiers, comments, and text in code are in English.
- Behavior-preserving: same API calls, same drag-drop result, same three async states.
- Apply KISS / YAGNI: only introduce a pattern, dependency, or abstraction when THIS
  page concretely needs it. For every quality item below, either apply it with a
  concrete change or mark it "N/A for an internal single-view Kanban" with one reason.

# QUALITY REQUIREMENTS (scope each to THIS page)

## A. Structure & maintainability
1. Organize the code by feature: a `position-board/` folder with `components/`,
   `hooks/`, `services/` (API calls), `types/`, and `utils/` as needed.
2. Single responsibility: no component over ~150 lines or handling >1 concept. Split
   the board into Board / Column / Card; extract data-fetching and drag-drop logic
   into custom hooks (e.g. usePositionBoard, useCandidateDragDrop).
3. TypeScript strict; reuse the explicit endpoint models, no `any`.
4. Use only the patterns this page needs: custom hooks for reusable/testable logic,
   provider/context ONLY if board state is genuinely shared across distant nodes
   (otherwise lift state and say so). No compound components / render props unless
   they remove real duplication.

## B. Code quality
5. ESLint + Prettier clean (incl. eslint-plugin-jsx-a11y); no warnings.
6. Comment the WHY, not the WHAT. Add TSDoc to public hooks/services/types only.

## C. Performance (Core Web Vitals)
7. Avoid layout shift (CLS) in loading↔loaded transitions: reserve space with
   skeletons sized like the real cards/columns.
8. Keep INP low on drag/drop: memoize card/column lists and stable callbacks where it
   measurably helps; avoid re-rendering the whole board on a single drop.
9. Lazy-load only genuinely heavy pieces (e.g. a heavy drag-drop lib) via React.lazy /
   dynamic import. Explicitly mark image-optimization and LCP-preload as N/A if the
   page renders no images.

## D. Security
10. Never render candidate-supplied strings via dangerouslySetInnerHTML; rely on JSX
    escaping. Add DOMPurify only if some field is actually HTML (likely N/A here).
11. Validate the three API responses at runtime with Zod (or Valibot), inferring the
    TS types from the schema so client types and runtime checks cannot diverge.
12. No secrets in the bundle: API base URL/keys come from server-side or
    NEXT_PUBLIC_-prefixed config only; flag any client-exposed value.
13. Note (do not implement) that server-side validation of the PUT stage change is the
    real security boundary; client validation here is UX only.

## E. UX & accessibility (WCAG 2.2 AA)
14. Semantic HTML first, ARIA only where no native element fits: <main> for content,
    <nav> + accessible label for the back action, a real <button>/<a> for the back arrow
    with an accessible name (not a bare icon).
15. Full keyboard operability: the drag-drop must have a keyboard-accessible
    alternative to move a card between phases, with visible focus and ARIA live-region
    announcements of the result.
16. Contrast ≥ 4.5:1 for text (incl. average-score and column headers); state it.
17. Mobile-first responsive: design the stacked single-column layout first, expand to
    multi-column on wider viewports. Container queries are optional and only if a card
    must adapt to its column width rather than the viewport.
18. Non-intrusive feedback: skeletons while loading, an inline error with retry on
    fetch failure, and a toast (or inline alert) on a FAILED drag-drop update that also
    reverts the card to its previous column (optimistic UI + rollback). Respect
    prefers-reduced-motion.

## F. i18n (structure only)
19. Externalize all user-facing strings (title fallback, error/empty/loading copy,
    a11y labels) behind a single source so they are translation-ready. Do NOT add a
    full i18n library or extra locales unless the project already uses one — separate
    content from structure and stop there.

# OUTPUT FORMAT
1. A short PLAN first (what you will change, grouped by the sections above), BEFORE any
   code — so it can be reviewed. Keep behavior identical.
2. The refactored implementation: feature-folder structure with the split components,
   custom hooks, typed + Zod-validated services, and the accessible/keyboard-capable
   drag-drop wired to the update endpoint with optimistic rollback + failure surfacing.
3. A compliance checklist mapping each quality item (A1–F19) to "applied → file/where"
   or "N/A → one-line reason".
4. A short assumptions note (HTTP client, routing, drag-drop lib, toast lib, whether the
   project already has ESLint/Prettier/i18n configured).