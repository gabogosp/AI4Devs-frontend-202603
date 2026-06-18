import React from 'react';
import { strings } from '../i18n/strings';

interface BoardSkeletonProps {
  /** Number of placeholder columns; defaults to a typical hiring-flow length. */
  columns?: number;
  /** Placeholder cards per column. */
  cardsPerColumn?: number;
}

/**
 * Loading placeholder sized like the real board so the loading→loaded transition does
 * not shift layout (CLS). It is hidden from assistive tech; the live status text and
 * the visible loading label convey progress instead.
 */
const BoardSkeleton: React.FC<BoardSkeletonProps> = ({
  columns = 4,
  cardsPerColumn = 3,
}) => {
  return (
    <>
      <p className="pb-status" role="status">
        {strings.loading}
      </p>
      <div className="pb-board" aria-hidden="true">
        {Array.from({ length: columns }).map((_, columnIndex) => (
          <section className="pb-column" key={columnIndex}>
            <header className="pb-column__header">
              <span className="pb-skeleton pb-skeleton--title" />
            </header>
            <div className="pb-column__list">
              {Array.from({ length: cardsPerColumn }).map((__, cardIndex) => (
                <div className="pb-skeleton pb-skeleton--card" key={cardIndex} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
};

export default BoardSkeleton;
