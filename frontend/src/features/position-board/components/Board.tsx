import React, { KeyboardEvent } from 'react';
import { strings } from '../i18n/strings';
import { Candidate, InterviewStep } from '../types/positionBoard';
import { Column } from './Column';

interface BoardProps {
  steps: InterviewStep[];
  candidatesByStep: Record<string, Candidate[]>;
  draggingId: string | null;
  onCardDragStart: (candidate: Candidate) => void;
  onCardDragEnd: () => void;
  onColumnDrop: (step: InterviewStep) => void;
  onCardKeyDown: (
    candidate: Candidate,
    event: KeyboardEvent<HTMLElement>
  ) => void;
}

/** The columns container; one column per phase in `orderIndex` order. */
const Board: React.FC<BoardProps> = ({
  steps,
  candidatesByStep,
  draggingId,
  onCardDragStart,
  onCardDragEnd,
  onColumnDrop,
  onCardKeyDown,
}) => {
  return (
    <div className="pb-board" role="group" aria-label={strings.a11y.boardLabel}>
      {steps.map((step) => (
        <Column
          key={step.id}
          step={step}
          candidates={candidatesByStep[step.name] ?? []}
          draggingId={draggingId}
          onCardDragStart={onCardDragStart}
          onCardDragEnd={onCardDragEnd}
          onColumnDrop={onColumnDrop}
          onCardKeyDown={onCardKeyDown}
        />
      ))}
    </div>
  );
};

export default Board;
