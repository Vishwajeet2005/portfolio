export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type PieceColor = 'w' | 'b';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Piece {
  type: PieceType;
  color: PieceColor;
}

export type Board = (Piece | null)[][];

export interface Move {
  fromR: number;
  fromC: number;
  toR: number;
  toC: number;
  capture?: Piece | null;
  promotion?: PieceType;
}

export const BOARD_SIZE = 5;

export function opposite(color: PieceColor): PieceColor {
  return color === 'w' ? 'b' : 'w';
}

/**
 * Standard 5x5 Gardner Mini Chess starting position:
 * Black: r n b q k / p p p p p
 * White: P P P P P / R N B Q K
 */
export function createInitialBoard(): Board {
  const mk = (type: PieceType, color: PieceColor): Piece => ({ type, color });
  return [
    [mk('r', 'b'), mk('n', 'b'), mk('b', 'b'), mk('q', 'b'), mk('k', 'b')],
    [mk('p', 'b'), mk('p', 'b'), mk('p', 'b'), mk('p', 'b'), mk('p', 'b')],
    [null, null, null, null, null],
    [mk('p', 'w'), mk('p', 'w'), mk('p', 'w'), mk('p', 'w'), mk('p', 'w')],
    [mk('r', 'w'), mk('n', 'w'), mk('b', 'w'), mk('q', 'w'), mk('k', 'w')],
  ];
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE;
}

function findKing(board: Board, color: PieceColor): [number, number] | null {
  for (let r = 0; r < BOARD_SIZE; r += 1) {
    for (let c = 0; c < BOARD_SIZE; c += 1) {
      const p = board[r][c];
      if (p && p.color === color && p.type === 'k') return [r, c];
    }
  }
  return null;
}

function pseudoMovesForSquare(board: Board, r: number, c: number): Move[] {
  const piece = board[r][c];
  if (!piece) return [];
  const moves: Move[] = [];
  const enemy = opposite(piece.color);

  const push = (tr: number, tc: number) => {
    const capture = board[tr][tc];
    const isPromo =
      piece.type === 'p' &&
      ((piece.color === 'w' && tr === 0) || (piece.color === 'b' && tr === BOARD_SIZE - 1));
    moves.push({
      fromR: r,
      fromC: c,
      toR: tr,
      toC: tc,
      capture,
      promotion: isPromo ? 'q' : undefined,
    });
  };

  if (piece.type === 'p') {
    const dir = piece.color === 'w' ? -1 : 1;
    const nr = r + dir;
    if (inBounds(nr, c) && !board[nr][c]) {
      push(nr, c);
    }
    for (const dc of [-1, 1]) {
      const nc = c + dc;
      if (inBounds(nr, nc) && board[nr][nc]?.color === enemy) {
        push(nr, nc);
      }
    }
    return moves;
  }

  if (piece.type === 'n') {
    const jumps = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];
    for (const [dr, dc] of jumps) {
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(nr, nc) && board[nr][nc]?.color !== piece.color) {
        push(nr, nc);
      }
    }
    return moves;
  }

  if (piece.type === 'k') {
    for (let dr = -1; dr <= 1; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc) && board[nr][nc]?.color !== piece.color) {
          push(nr, nc);
        }
      }
    }
    return moves;
  }

  const dirs: number[][] = [];
  if (piece.type === 'b' || piece.type === 'q') {
    dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
  }
  if (piece.type === 'r' || piece.type === 'q') {
    dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
  }

  for (const [dr, dc] of dirs) {
    let nr = r + dr;
    let nc = c + dc;
    while (inBounds(nr, nc)) {
      const target = board[nr][nc];
      if (!target) {
        push(nr, nc);
      } else {
        if (target.color === enemy) push(nr, nc);
        break;
      }
      nr += dr;
      nc += dc;
    }
  }
  return moves;
}

export function applyMove(board: Board, move: Move): Board {
  const next = cloneBoard(board);
  const piece = next[move.fromR][move.fromC];
  if (!piece) return next;
  next[move.fromR][move.fromC] = null;
  next[move.toR][move.toC] = move.promotion
    ? { type: move.promotion, color: piece.color }
    : piece;
  return next;
}

export function isSquareAttacked(
  board: Board,
  targetR: number,
  targetC: number,
  byColor: PieceColor,
): boolean {
  for (let r = 0; r < BOARD_SIZE; r += 1) {
    for (let c = 0; c < BOARD_SIZE; c += 1) {
      const p = board[r][c];
      if (!p || p.color !== byColor) continue;
      if (p.type === 'p') {
        const dir = byColor === 'w' ? -1 : 1;
        if (r + dir === targetR && Math.abs(c - targetC) === 1) return true;
        continue;
      }
      const moves = pseudoMovesForSquare(board, r, c);
      if (moves.some((m) => m.toR === targetR && m.toC === targetC)) return true;
    }
  }
  return false;
}

export function isInCheck(board: Board, color: PieceColor): boolean {
  const king = findKing(board, color);
  if (!king) return false;
  return isSquareAttacked(board, king[0], king[1], opposite(color));
}

export function getLegalMoves(board: Board, color: PieceColor): Move[] {
  const legal: Move[] = [];
  for (let r = 0; r < BOARD_SIZE; r += 1) {
    for (let c = 0; c < BOARD_SIZE; c += 1) {
      const p = board[r][c];
      if (!p || p.color !== color) continue;
      for (const m of pseudoMovesForSquare(board, r, c)) {
        const after = applyMove(board, m);
        if (!isInCheck(after, color)) {
          legal.push(m);
        }
      }
    }
  }
  return legal;
}

export function getGameStatus(
  board: Board,
  turn: PieceColor,
): 'playing' | 'check' | 'checkmate' | 'stalemate' {
  const moves = getLegalMoves(board, turn);
  const checked = isInCheck(board, turn);
  if (moves.length === 0) {
    return checked ? 'checkmate' : 'stalemate';
  }
  return checked ? 'check' : 'playing';
}

const PIECE_VALUES: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

function evaluateBoard(board: Board, perspective: PieceColor): number {
  let score = 0;
  for (let r = 0; r < BOARD_SIZE; r += 1) {
    for (let c = 0; c < BOARD_SIZE; c += 1) {
      const p = board[r][c];
      if (!p) continue;
      let val = PIECE_VALUES[p.type];
      // Encourage center control & pawn advancement on 5x5!
      const centerBonus = 2 - Math.hypot(r - 2, c - 2);
      if (p.type === 'p') {
        const adv = p.color === 'w' ? BOARD_SIZE - 1 - r : r;
        val += adv * 22 + centerBonus * 6;
      } else if (p.type !== 'k') {
        val += centerBonus * 14;
      }
      score += p.color === perspective ? val : -val;
    }
  }
  return score;
}

function orderMoves(moves: Move[]): Move[] {
  return [...moves].sort((a, b) => {
    const scoreA = (a.capture ? PIECE_VALUES[a.capture.type] : 0) + (a.promotion ? 800 : 0);
    const scoreB = (b.capture ? PIECE_VALUES[b.capture.type] : 0) + (b.promotion ? 800 : 0);
    return scoreB - scoreA;
  });
}

function minimax(
  board: Board,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  aiColor: PieceColor,
): number {
  const turn = maximizing ? aiColor : opposite(aiColor);
  const moves = getLegalMoves(board, turn);
  if (moves.length === 0) {
    if (isInCheck(board, turn)) {
      return maximizing ? -99999 - depth : 99999 + depth;
    }
    return 0;
  }
  if (depth === 0) {
    return evaluateBoard(board, aiColor);
  }

  const ordered = orderMoves(moves);
  if (maximizing) {
    let best = -Infinity;
    for (const m of ordered) {
      const val = minimax(applyMove(board, m), depth - 1, alpha, beta, false, aiColor);
      if (val > best) best = val;
      if (val > alpha) alpha = val;
      if (beta <= alpha) break;
    }
    return best;
  }

  let best = Infinity;
  for (const m of ordered) {
    const val = minimax(applyMove(board, m), depth - 1, alpha, beta, true, aiColor);
    if (val < best) best = val;
    if (val < beta) beta = val;
    if (beta <= alpha) break;
  }
  return best;
}

export function chooseAiMove(
  board: Board,
  aiColor: PieceColor,
  difficulty: Difficulty,
): Move | null {
  const legal = orderMoves(getLegalMoves(board, aiColor));
  if (legal.length === 0) return null;

  const depth = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3;
  const scored = legal.map((m) => ({
    move: m,
    score: minimax(applyMove(board, m), depth - 1, -Infinity, Infinity, false, aiColor),
  }));
  scored.sort((a, b) => b.score - a.score);

  if (difficulty === 'easy') {
    const pool = scored.slice(0, Math.min(3, scored.length));
    return pool[Math.floor(Math.random() * pool.length)].move;
  }
  return scored[0].move;
}

export function formatMoveAlgebraic(move: Move, piece: Piece | null): string {
  const files = 'abcde';
  const toSq = `${files[move.toC]}${BOARD_SIZE - move.toR}`;
  const prefix = piece && piece.type !== 'p' ? piece.type.toUpperCase() : '';
  const sep = move.capture ? '×' : '';
  const promo = move.promotion ? '=Q' : '';
  return `${prefix}${sep}${toSq}${promo}`;
}
