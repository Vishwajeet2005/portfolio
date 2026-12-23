import { describe, expect, it } from 'vitest';
import {
  applyMove,
  chooseAiMove,
  createInitialBoard,
  getGameStatus,
  getLegalMoves,
  isInCheck,
  type Board,
} from '../miniChess';

describe('5x5 Gardner Mini Chess engine', () => {
  it('sets up a valid 5x5 Gardner position with 5 pawns and 5 pieces per side', () => {
    const board = createInitialBoard();
    expect(board).toHaveLength(5);
    expect(board[0].every((p) => p?.color === 'b')).toBe(true);
    expect(board[1].every((p) => p?.color === 'b' && p.type === 'p')).toBe(true);
    expect(board[2].every((p) => p === null)).toBe(true);
    expect(board[3].every((p) => p?.color === 'w' && p.type === 'p')).toBe(true);
    expect(board[4].every((p) => p?.color === 'w')).toBe(true);
    expect(getGameStatus(board, 'w')).toBe('playing');
  });

  it('generates only legal opening moves for White (5 pawn pushes + 2 knight jumps)', () => {
    const moves = getLegalMoves(createInitialBoard(), 'w');
    expect(moves).toHaveLength(7);
  });

  it('promotes a pawn to a Queen automatically on reaching the back rank', () => {
    const empty: Board = Array.from({ length: 5 }, () => Array(5).fill(null));
    empty[1][0] = { type: 'p', color: 'w' };
    empty[4][4] = { type: 'k', color: 'w' };
    empty[0][4] = { type: 'k', color: 'b' };
    const promoMove = getLegalMoves(empty, 'w').find((m) => m.toR === 0 && m.toC === 0)!;
    const after = applyMove(empty, promoMove);
    expect(after[0][0]).toEqual({ type: 'q', color: 'w' });
  });

  it('detects checkmate and prevents illegal king-in-check moves', () => {
    const board: Board = Array.from({ length: 5 }, () => Array(5).fill(null));
    board[0][0] = { type: 'k', color: 'b' };
    board[1][1] = { type: 'q', color: 'w' };
    board[2][1] = { type: 'k', color: 'w' };
    expect(isInCheck(board, 'b')).toBe(true);
    expect(getGameStatus(board, 'b')).toBe('checkmate');
  });

  it('picks a valid legal move on Hard difficulty', () => {
    const board = createInitialBoard();
    const move = chooseAiMove(board, 'b', 'hard');
    expect(move).not.toBeNull();
    const legal = getLegalMoves(board, 'b');
    expect(
      legal.some(
        (m) =>
          m.fromR === move!.fromR &&
          m.fromC === move!.fromC &&
          m.toR === move!.toR &&
          m.toC === move!.toC,
      ),
    ).toBe(true);
  });
});
