import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Button } from 'react-bootstrap';
import { ArrowLeft } from 'react-bootstrap-icons';
import { strings } from '../i18n/strings';
import { useCandidateDragDrop } from '../hooks/useCandidateDragDrop';
import { useLiveAnnouncer } from '../hooks/useLiveAnnouncer';
import { usePositionBoard } from '../hooks/usePositionBoard';
import Board from './Board';
import BoardSkeleton from './BoardSkeleton';
import '../styles/positionBoard.css';

/** Path of the positions list page (destination of the back action). */
const POSITIONS_LIST_PATH = '/positions';

/**
 * Inner content of the position page: a Kanban board of candidates grouped by hiring
 * phase, with pointer and keyboard drag-and-drop to change a candidate's phase.
 */
const PositionBoardPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { message, announce } = useLiveAnnouncer();

  const board = usePositionBoard(id);
  const dnd = useCandidateDragDrop({
    steps: board.steps,
    move: board.moveCandidate,
    announce,
  });

  return (
    <main className="pb-page">
      <nav aria-label={strings.back.navLabel} className="pb-page__nav">
        <Button
          variant="link"
          className="pb-page__back"
          onClick={() => navigate(POSITIONS_LIST_PATH)}
        >
          <ArrowLeft size={28} aria-hidden="true" focusable="false" />
          <span className="pb-visually-hidden">{strings.back.label}</span>
        </Button>
        <h1 className="pb-page__title">{board.positionName}</h1>
      </nav>

      {/* Polite live region announcing the result of keyboard/pointer moves. */}
      <div role="status" aria-live="polite" className="pb-visually-hidden">
        {message}
      </div>

      {board.updateError && (
        <Alert
          variant="danger"
          dismissible
          onClose={board.clearUpdateError}
          className="pb-page__alert"
        >
          {board.updateError}
        </Alert>
      )}

      {board.status === 'loading' && <BoardSkeleton />}

      {board.status === 'error' && (
        <Alert variant="danger" className="pb-page__alert">
          <Alert.Heading>{strings.error.title}</Alert.Heading>
          <p>{board.loadError}</p>
          <Button variant="outline-danger" onClick={board.reload}>
            {strings.error.retry}
          </Button>
        </Alert>
      )}

      {board.status === 'ready' &&
        (board.steps.length === 0 ? (
          <Alert variant="info" className="pb-page__alert">
            {strings.emptyPhases}
          </Alert>
        ) : (
          <Board
            steps={board.steps}
            candidatesByStep={board.candidatesByStep}
            draggingId={dnd.draggingId}
            onCardDragStart={dnd.onCardDragStart}
            onCardDragEnd={dnd.onCardDragEnd}
            onColumnDrop={dnd.onColumnDrop}
            onCardKeyDown={dnd.onCardKeyDown}
          />
        ))}
    </main>
  );
};

export default PositionBoardPage;
