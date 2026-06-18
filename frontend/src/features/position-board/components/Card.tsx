import React, { KeyboardEvent, useId } from 'react';
import { strings } from '../i18n/strings';
import { Candidate } from '../types/positionBoard';

interface CardProps {
  candidate: Candidate;
  isDragging: boolean;
  onDragStart: (candidate: Candidate) => void;
  onDragEnd: () => void;
  onKeyDown: (candidate: Candidate, event: KeyboardEvent<HTMLElement>) => void;
}

/**
 * A single candidate card. It is a real <button> so it is keyboard-focusable and has an
 * accessible name from its text content; candidate strings are rendered as plain text
 * (JSX-escaped), never as HTML.
 */
const CardComponent: React.FC<CardProps> = ({
  candidate,
  isDragging,
  onDragStart,
  onDragEnd,
  onKeyDown,
}) => {
  const instructionsId = useId();

  return (
    <li className="pb-card">
      <button
        type="button"
        className={`pb-card__button${isDragging ? ' pb-card__button--dragging' : ''}`}
        draggable
        aria-describedby={instructionsId}
        onDragStart={() => onDragStart(candidate)}
        onDragEnd={onDragEnd}
        onKeyDown={(event) => onKeyDown(candidate, event)}
      >
        <span className="pb-card__name">{candidate.fullName}</span>
        <span className="pb-card__score">
          {strings.card.score(candidate.averageScore)}
        </span>
      </button>
      <span id={instructionsId} className="pb-visually-hidden">
        {strings.card.moveInstructions}
      </span>
    </li>
  );
};

/** Memoized so a single move re-renders only the affected card, not the whole board. */
export const Card = React.memo(CardComponent);
