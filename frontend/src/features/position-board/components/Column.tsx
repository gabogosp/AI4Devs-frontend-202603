import React, { DragEvent, KeyboardEvent, useState } from 'react';
import { strings } from '../i18n/strings';
import { Candidate, InterviewStep } from '../types/positionBoard';
import { Card } from './Card';

interface ColumnProps {
  step: InterviewStep;
  candidates: Candidate[];
  draggingId: string | null;
  onCardDragStart: (candidate: Candidate) => void;
  onCardDragEnd: () => void;
  onColumnDrop: (step: InterviewStep) => void;
  onCardKeyDown: (
    candidate: Candidate,
    event: KeyboardEvent<HTMLElement>
  ) => void;
}

/** One phase column: a labelled region with a heading and a list of candidate cards. */
const ColumnComponent: React.FC<ColumnProps> = ({
  step,
  candidates,
  draggingId,
  onCardDragStart,
  onCardDragEnd,
  onColumnDrop,
  onCardKeyDown,
}) => {
  const [isOver, setIsOver] = useState(false);

  const handleDragOver = (event: DragEvent<HTMLElement>) => {
    // Required for the column to be a valid drop target.
    event.preventDefault();
    if (!isOver) {
      setIsOver(true);
    }
  };

  const handleDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    setIsOver(false);
    onColumnDrop(step);
  };

  return (
    <section
      className={`pb-column${isOver ? ' pb-column--over' : ''}`}
      aria-label={strings.a11y.columnLabel(step.name, candidates.length)}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsOver(false)}
      onDrop={handleDrop}
    >
      <header className="pb-column__header">
        <h2 className="pb-column__title">{step.name}</h2>
        <span className="pb-column__count" aria-hidden="true">
          {candidates.length}
        </span>
      </header>

      {candidates.length === 0 ? (
        <p className="pb-column__empty">{strings.emptyColumn}</p>
      ) : (
        <ul className="pb-column__list">
          {candidates.map((candidate) => (
            <Card
              key={candidate.id}
              candidate={candidate}
              isDragging={draggingId === candidate.id}
              onDragStart={onCardDragStart}
              onDragEnd={onCardDragEnd}
              onKeyDown={onCardKeyDown}
            />
          ))}
        </ul>
      )}
    </section>
  );
};

/** Memoized: dragging one card only re-renders columns whose props actually change. */
export const Column = React.memo(ColumnComponent);
