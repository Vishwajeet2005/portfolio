import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowCounterClockwise,
  ArrowUUpLeft,
  Crown,
  CheckCircle,
  LockSimple,
  Sparkle,
  X,
} from '@phosphor-icons/react';
import { EASTER_EGGS, type EasterEggId } from '../data/easterEggs';
import { PROFILE } from '../data/portfolio';
import {
  BOARD_SIZE,
  applyMove,
  chooseAiMove,
  cloneBoard,
  createInitialBoard,
  formatMoveAlgebraic,
  getGameStatus,
  getLegalMoves,
  isInCheck,
  type Board,
  type Difficulty,
  type Move,
  type Piece,
  type PieceColor,
  type PieceType,
} from '../game/miniChess';
import { sound } from '../lib/sound';

interface TreehouseModalProps {
  discoveredEggs: EasterEggId[];
  onUnlockEgg: (id: EasterEggId) => void;
  onClose: () => void;
}

const RECORD_STORAGE_KEY = 'vb_minichess_record_v1';

interface ChessRecord {
  wins: number;
  losses: number;
  draws: number;
}

function loadRecord(): ChessRecord {
  try {
    const raw = window.localStorage.getItem(RECORD_STORAGE_KEY);
    if (!raw) return { wins: 0, losses: 0, draws: 0 };
    const p = JSON.parse(raw) as Partial<ChessRecord>;
    return {
      wins: Number.isFinite(p.wins) ? Number(p.wins) : 0,
      losses: Number.isFinite(p.losses) ? Number(p.losses) : 0,
      draws: Number.isFinite(p.draws) ? Number(p.draws) : 0,
    };
  } catch {
    return { wins: 0, losses: 0, draws: 0 };
  }
}

function saveRecord(rec: ChessRecord): void {
  try {
    window.localStorage.setItem(RECORD_STORAGE_KEY, JSON.stringify(rec));
  } catch {
    // Ignore storage errors
  }
}

interface Snapshot {
  board: Board;
  turn: PieceColor;
  lastMove: Move | null;
  capturedByW: PieceType[];
  capturedByB: PieceType[];
  history: string[];
}

/** Crisp custom carved Staunton-style SVG silhouettes (identical across all OS fonts!) */
function ChessPieceSvg({ piece, size = 38 }: { piece: Piece; size?: number }) {
  const fill = piece.color === 'w' ? '#faf3e2' : '#241a20';
  const stroke = piece.color === 'w' ? '#261811' : '#e0c094';
  const hi = piece.color === 'w' ? '#ffffff' : '#57434b';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      className="drop-shadow-[0_2px_1px_rgba(12,8,4,0.45)] select-none pointer-events-none"
    >
      {piece.type === 'p' && (
        <g stroke={stroke} strokeWidth="2.1" strokeLinejoin="round" strokeLinecap="round">
          <circle cx="20" cy="12" r="5.5" fill={fill} />
          <path d="M13 33 L16 20 H24 L27 33 Z" fill={fill} />
          <rect x="10" y="32" width="20" height="4" rx="1.5" fill={fill} />
          <path d="M17.5 10.5 A3 3 0 0 1 20 8.5" stroke={hi} strokeWidth="1.4" fill="none" />
        </g>
      )}
      {piece.type === 'r' && (
        <g stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M11 8 H15 V12 H18 V8 H22 V12 H25 V8 H29 V15 L26 18 V29 L29 32 V36 H11 V32 L14 29 V18 L11 15 Z"
            fill={fill}
          />
          <line x1="14" y1="18" x2="26" y2="18" stroke={hi} strokeWidth="1.3" />
          <line x1="14" y1="29" x2="26" y2="29" stroke={hi} strokeWidth="1.3" />
        </g>
      )}
      {piece.type === 'n' && (
        <g stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M11 36 V32 L15 29 C14 24 13 21 10 20 L10 15 L15 9 L19 6 L21 10 C25 10 29 14 29 20 C29 24 26 27 25 29 L29 32 V36 Z"
            fill={fill}
          />
          <circle cx="17.5" cy="13.5" r="1.4" fill={stroke} stroke="none" />
          <path d="M21 13 C24 14 26 17 26 21" stroke={hi} strokeWidth="1.4" fill="none" />
        </g>
      )}
      {piece.type === 'b' && (
        <g stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
          <circle cx="20" cy="7.5" r="2.2" fill={fill} />
          <path
            d="M20 10 C26 15 28 21 25 28 L29 32 V36 H11 V32 L15 28 C12 21 14 15 20 10 Z"
            fill={fill}
          />
          <line x1="17" y1="18" x2="24" y2="23" stroke={stroke} strokeWidth="1.8" />
          <line x1="15" y1="28" x2="25" y2="28" stroke={hi} strokeWidth="1.2" />
        </g>
      )}
      {piece.type === 'q' && (
        <g stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M9 14 L14 23 L16 11 L20 21 L24 11 L26 23 L31 14 L28 31 H12 Z"
            fill={fill}
          />
          <rect x="10" y="31" width="20" height="5" rx="1.5" fill={fill} />
          <circle cx="9" cy="12" r="2" fill={fill} />
          <circle cx="16" cy="9" r="2" fill={fill} />
          <circle cx="24" cy="9" r="2" fill={fill} />
          <circle cx="31" cy="12" r="2" fill={fill} />
        </g>
      )}
      {piece.type === 'k' && (
        <g stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
          <line x1="20" y1="4.5" x2="20" y2="11" stroke={stroke} strokeWidth="2.4" />
          <line x1="16.5" y1="7.5" x2="23.5" y2="7.5" stroke={stroke} strokeWidth="2.4" />
          <path
            d="M12 31 C8 24 8 15 15 14 C18 14 19 16 20 17 C21 16 22 14 25 14 C32 15 32 24 28 31 Z"
            fill={fill}
          />
          <rect x="10" y="31" width="20" height="5" rx="1.5" fill={fill} />
          <path d="M13 28 H27" stroke={hi} strokeWidth="1.2" />
        </g>
      )}
    </svg>
  );
}

const FILES = ['a', 'b', 'c', 'd', 'e'];

export function TreehouseModal({
  discoveredEggs,
  onUnlockEgg,
  onClose,
}: TreehouseModalProps) {
  const [tab, setTab] = useState<'chess' | 'inside'>('chess');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [board, setBoard] = useState<Board>(() => createInitialBoard());
  const [turn, setTurn] = useState<PieceColor>('w');
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [lastMove, setLastMove] = useState<Move | null>(null);
  const [capturedByW, setCapturedByW] = useState<PieceType[]>([]);
  const [capturedByB, setCapturedByB] = useState<PieceType[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [undoStack, setUndoStack] = useState<Snapshot[]>([]);
  const [aiThinking, setAiThinking] = useState(false);
  const [record, setRecord] = useState<ChessRecord>(() => loadRecord());

  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const aiTimerRef = useRef<number | null>(null);
  const recordedGameRef = useRef(false);

  const status = useMemo(() => getGameStatus(board, turn), [board, turn]);
  const whiteLegalMoves = useMemo(
    () => (turn === 'w' ? getLegalMoves(board, 'w') : []),
    [board, turn],
  );
  const selectedMoves = useMemo(
    () =>
      selected
        ? whiteLegalMoves.filter((m) => m.fromR === selected[0] && m.fromC === selected[1])
        : [],
    [selected, whiteLegalMoves],
  );
  const whiteInCheck = status === 'check' || status === 'checkmate' ? isInCheck(board, 'w') : false;
  const blackInCheck = status === 'check' || status === 'checkmate' ? isInCheck(board, 'b') : false;

  const commitMove = useCallback(
    (move: Move, currentBoard: Board, currentTurn: PieceColor, saveUndo: boolean) => {
      const piece = currentBoard[move.fromR][move.fromC];
      const nextBoard = applyMove(currentBoard, move);
      const notation = formatMoveAlgebraic(move, piece);

      if (saveUndo) {
        setUndoStack((prev) => [
          ...prev,
          {
            board: cloneBoard(currentBoard),
            turn: currentTurn,
            lastMove,
            capturedByW: [...capturedByW],
            capturedByB: [...capturedByB],
            history: [...history],
          },
        ]);
      }

      if (move.capture) {
        sound.playChessCapture();
        if (currentTurn === 'w') {
          setCapturedByW((prev) => [...prev, move.capture!.type]);
        } else {
          setCapturedByB((prev) => [...prev, move.capture!.type]);
        }
      } else {
        sound.playChessMove();
      }
      if (isInCheck(nextBoard, currentTurn === 'w' ? 'b' : 'w')) {
        sound.playChessCheck();
      }

      setBoard(nextBoard);
      setLastMove(move);
      setHistory((prev) => [...prev, notation]);
      setSelected(null);
      setTurn(currentTurn === 'w' ? 'b' : 'w');
    },
    [lastMove, capturedByW, capturedByB, history],
  );

  // Record win/loss/draw once per completed game
  useEffect(() => {
    if (recordedGameRef.current) return;
    if (status === 'checkmate') {
      recordedGameRef.current = true;
      const whiteWon = turn === 'b'; // Black is checkmated!
      if (whiteWon) {
        sound.playSecretJingle();
        onUnlockEgg('treehouse-gamer');
      } else {
        sound.playDoorClose();
      }
      setRecord((prev) => {
        const next = whiteWon
          ? { ...prev, wins: prev.wins + 1 }
          : { ...prev, losses: prev.losses + 1 };
        saveRecord(next);
        return next;
      });
    } else if (status === 'stalemate') {
      recordedGameRef.current = true;
      setRecord((prev) => {
        const next = { ...prev, draws: prev.draws + 1 };
        saveRecord(next);
        return next;
      });
    }
  }, [status, turn, onUnlockEgg]);

  // AI Black turn with natural 280ms beat
  useEffect(() => {
    if (tab !== 'chess' || turn !== 'b') return;
    if (status === 'checkmate' || status === 'stalemate') return;

    setAiThinking(true);
    aiTimerRef.current = window.setTimeout(() => {
      const move = chooseAiMove(board, 'b', difficulty);
      setAiThinking(false);
      if (move) {
        commitMove(move, board, 'b', false);
      }
    }, 280);

    return () => {
      if (aiTimerRef.current !== null) {
        window.clearTimeout(aiTimerRef.current);
      }
    };
  }, [tab, turn, board, status, difficulty, commitMove]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      if (aiTimerRef.current !== null) window.clearTimeout(aiTimerRef.current);
    };
  }, [onClose]);

  const handleNewGame = (nextDiff: Difficulty = difficulty) => {
    if (aiTimerRef.current !== null) window.clearTimeout(aiTimerRef.current);
    recordedGameRef.current = false;
    setDifficulty(nextDiff);
    setBoard(createInitialBoard());
    setTurn('w');
    setSelected(null);
    setLastMove(null);
    setCapturedByW([]);
    setCapturedByB([]);
    setHistory([]);
    setUndoStack([]);
    setAiThinking(false);
  };

  const handleUndo = () => {
    if (undoStack.length === 0 || aiThinking) return;
    sound.playChessUndo();
    if (aiTimerRef.current !== null) window.clearTimeout(aiTimerRef.current);
    const snap = undoStack[undoStack.length - 1];
    recordedGameRef.current = false;
    setBoard(snap.board);
    setTurn(snap.turn);
    setLastMove(snap.lastMove);
    setCapturedByW(snap.capturedByW);
    setCapturedByB(snap.capturedByB);
    setHistory(snap.history);
    setUndoStack((prev) => prev.slice(0, -1));
    setSelected(null);
  };

  const handleSquareClick = (r: number, c: number) => {
    if (turn !== 'w' || aiThinking) return;
    if (status === 'checkmate' || status === 'stalemate') return;

    const matchingMove = selectedMoves.find((m) => m.toR === r && m.toC === c);
    if (matchingMove) {
      commitMove(matchingMove, board, 'w', true);
      return;
    }

    const piece = board[r][c];
    if (piece && piece.color === 'w') {
      sound.playChessSelect();
      if (selected && selected[0] === r && selected[1] === c) {
        setSelected(null);
      } else {
        setSelected([r, c]);
      }
      return;
    }
    setSelected(null);
  };

  const statusLine =
    status === 'checkmate'
      ? turn === 'b'
        ? 'Checkmate! You win!'
        : 'Checkmate — AI wins!'
      : status === 'stalemate'
        ? 'Stalemate · Draw'
        : aiThinking
          ? 'AI thinking...'
          : status === 'check'
            ? turn === 'w'
              ? 'Check! Protect your King'
              : 'Check!'
            : 'Your turn (White)';

  return (
    <div
      className="no-print fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-4 bg-[#0b0a12]/76 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Treehouse Mini Chess and Secret Shelf"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pixel-panel w-full max-w-2xl overflow-hidden max-h-[94dvh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#232033] border-b-2 border-[#453f5e] flex items-start justify-between gap-3 shrink-0">
          <div>
            <div className="font-pixel text-[10px] text-[#e8944f] flex items-center gap-1.5">
              <Crown size={14} weight="duotone" />
              <span>Pine Treehouse · 5×5 Gardner</span>
            </div>
            <h2 className="mt-0.5 text-lg font-bold text-[#f5f0e7]">
              Mini Chess
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close treehouse"
            className="pixel-btn h-8 w-8 bg-[#2d2940] text-[#f5f0e7] flex items-center justify-center cursor-pointer"
          >
            <X size={16} weight="bold" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 py-2.5 flex items-center justify-between gap-2 border-b border-[#3a3452] shrink-0 flex-wrap">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('chess')}
              className={`pixel-btn px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                tab === 'chess' ? 'pixel-btn-accent' : 'bg-[#252236] text-[#d6cfe0]'
              }`}
            >
              <Crown size={13} />
              <span>Play Chess</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('inside')}
              className={`pixel-btn px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                tab === 'inside' ? 'pixel-btn-accent' : 'bg-[#252236] text-[#d6cfe0]'
              }`}
            >
              <Sparkle size={13} />
              <span>
                Secrets ({discoveredEggs.length}/{EASTER_EGGS.length})
              </span>
            </button>
          </div>
          <div className="font-mono-code text-[11px] text-[#bbb3c9]">
            W <span className="text-[#91d9a1]">{record.wins}</span> · L{' '}
            <span className="text-[#f29cb8]">{record.losses}</span> · D{' '}
            <span className="text-[#d6cfe0]">{record.draws}</span>
          </div>
        </div>

        <div className="drawer-scroll p-4 sm:p-5 overflow-y-auto">
          {tab === 'chess' ? (
            <div className="flex flex-col md:flex-row items-center md:items-start gap-5">
              {/* Carved Walnut 5x5 Chess Board */}
              <div className="shrink-0">
                <div className="p-2.5 rounded-[4px] bg-[#4a2e1d] border-2 border-[#21130c] shadow-[4px_5px_0_#0b0a12]">
                  <div
                    className="grid grid-cols-5 border border-[#24160e] overflow-hidden"
                    role="grid"
                    aria-label="5 by 5 Mini Chess board"
                  >
                    {board.map((row, r) =>
                      row.map((piece, c) => {
                        const isLight = (r + c) % 2 === 0;
                        const isSelected = selected?.[0] === r && selected?.[1] === c;
                        const targetMove = selectedMoves.find((m) => m.toR === r && m.toC === c);
                        const isLast =
                          lastMove !== null &&
                          ((lastMove.fromR === r && lastMove.fromC === c) ||
                            (lastMove.toR === r && lastMove.toC === c));
                        const isCheckedKing =
                          piece?.type === 'k' &&
                          ((piece.color === 'w' && whiteInCheck) ||
                            (piece.color === 'b' && blackInCheck));

                        const bg = isCheckedKing
                          ? '#a83c3c'
                          : isSelected
                            ? '#c9a64f'
                            : isLast
                              ? isLight
                                ? '#cbd18e'
                                : '#8f9653'
                              : isLight
                                ? '#dfcaa6'
                                : '#8a5f3d';

                        return (
                          <button
                            key={`${r}-${c}`}
                            type="button"
                            role="gridcell"
                            aria-label={`${FILES[c]}${BOARD_SIZE - r}${
                              piece ? ` ${piece.color === 'w' ? 'White' : 'Black'} ${piece.type}` : ''
                            }`}
                            onClick={() => handleSquareClick(r, c)}
                            className="relative w-14 h-14 sm:w-[68px] sm:h-[68px] flex items-center justify-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#fff4d6]"
                            style={{ backgroundColor: bg }}
                          >
                            {/* File / Rank mini labels */}
                            {c === 0 && (
                              <span
                                className="absolute left-1 top-0.5 text-[9px] font-mono-code font-semibold opacity-65 select-none"
                                style={{ color: isLight ? '#5c3c24' : '#f0dcc0' }}
                              >
                                {BOARD_SIZE - r}
                              </span>
                            )}
                            {r === BOARD_SIZE - 1 && (
                              <span
                                className="absolute right-1 bottom-0.5 text-[9px] font-mono-code font-semibold opacity-65 select-none"
                                style={{ color: isLight ? '#5c3c24' : '#f0dcc0' }}
                              >
                                {FILES[c]}
                              </span>
                            )}

                            {/* Legal move indicator dot or capture ring */}
                            {targetMove && !piece && (
                              <span className="w-4 h-4 rounded-full bg-[#241811]/35 border border-[#faf3e2]/45 pointer-events-none" />
                            )}
                            {targetMove && piece && (
                              <span className="absolute inset-1 rounded-full border-[3px] border-[#ffd86b] pointer-events-none" />
                            )}

                            {piece && <ChessPieceSvg piece={piece} size={46} />}
                          </button>
                        );
                      }),
                    )}
                  </div>
                </div>
              </div>

              {/* Right Side Panel */}
              <div className="flex-1 w-full space-y-3.5 min-w-0">
                {/* Turn / Status */}
                <div
                  className={`px-3 py-2.5 rounded-[2px] border text-xs font-semibold ${
                    status === 'checkmate'
                      ? turn === 'b'
                        ? 'bg-[#1e3327] border-[#68b07d] text-[#a3e0b2]'
                        : 'bg-[#361e24] border-[#e05858] text-[#ffd4d4]'
                      : status === 'check'
                        ? 'bg-[#3b2220] border-[#e8944f] text-[#ffd89e]'
                        : 'bg-[#191724] border-[#3a3452] text-[#f5f0e7]'
                  }`}
                >
                  {statusLine}
                </div>

                {/* Difficulty Selector */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-mono-code uppercase text-[#bbb3c9]">
                    AI Strength (Alpha-Beta)
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['easy', 'medium', 'hard'] as Difficulty[]).map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => handleNewGame(level)}
                        className={`pixel-btn py-1.5 text-[11px] font-semibold capitalize cursor-pointer ${
                          difficulty === level
                            ? 'pixel-btn-accent'
                            : 'bg-[#221f33] text-[#d6cfe0] hover:bg-[#2d2942]'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={undoStack.length === 0 || aiThinking}
                    onClick={handleUndo}
                    className="pixel-btn flex-1 py-2 bg-[#221f33] text-[#f5f0e7] text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45"
                  >
                    <ArrowUUpLeft size={14} />
                    <span>Undo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNewGame()}
                    className="pixel-btn flex-1 py-2 bg-[#221f33] text-[#f5f0e7] text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ArrowCounterClockwise size={14} />
                    <span>New Game</span>
                  </button>
                </div>

                {/* Captured pieces */}
                <div className="p-2.5 bg-[#191724] border border-[#3a3452] rounded-[2px] space-y-2 text-[11px]">
                  <div className="flex items-center justify-between gap-2 min-h-[22px]">
                    <span className="text-[#bbb3c9] shrink-0">Captured:</span>
                    <div className="flex flex-wrap gap-0.5 justify-end">
                      {capturedByW.length === 0 ? (
                        <span className="text-[#6f6882]">—</span>
                      ) : (
                        capturedByW.map((t, i) => (
                          <ChessPieceSvg key={`${t}-${i}`} piece={{ type: t, color: 'b' }} size={18} />
                        ))
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 min-h-[22px]">
                    <span className="text-[#bbb3c9] shrink-0">Lost:</span>
                    <div className="flex flex-wrap gap-0.5 justify-end">
                      {capturedByB.length === 0 ? (
                        <span className="text-[#6f6882]">—</span>
                      ) : (
                        capturedByB.map((t, i) => (
                          <ChessPieceSvg key={`${t}-${i}`} piece={{ type: t, color: 'w' }} size={18} />
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Compact move log */}
                <div className="p-2.5 bg-[#151320] border border-[#35304a] rounded-[2px] space-y-1">
                  <div className="text-[10px] font-mono-code text-[#9a92ad]">
                    MOVES · PAWNS PROMOTE TO QUEEN
                  </div>
                  <div className="font-mono-code text-[11px] text-[#e6dfd3] max-h-[68px] overflow-y-auto drawer-scroll flex flex-wrap gap-x-2 gap-y-0.5">
                    {history.length === 0 ? (
                      <span className="text-[#78718c]">Click any white piece to start.</span>
                    ) : (
                      history.map((m, i) => (
                        <span key={i} className={i % 2 === 0 ? 'text-[#f5f0e7]' : 'text-[#bbb3c9]'}>
                          {i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ` : ''}
                          {m}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="pixel-card p-3.5 space-y-1.5">
                <div className="font-pixel text-[10px] text-[#e8944f]">
                  Upstairs Hideout Note
                </div>
                <p className="text-xs text-[#d6cfe0] leading-relaxed">
                  You climbed into the secret loft! Beat the alpha-beta Minimax AI on the
                  carved <strong>5×5 Gardner Mini Chess</strong> board to unlock the{' '}
                  <strong>Loft Chess Master</strong> secret below.
                </p>
                <div className="pt-1 flex flex-wrap gap-2 font-mono-code text-[10px] text-[#bbb3c9]">
                  <span>Now building: Echoes of Truth</span>
                  <span>·</span>
                  <span>{PROFILE.location}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#f5f0e7] flex items-center justify-between">
                  <span>Garden Easter Eggs</span>
                  <span className="font-mono-code text-[11px] text-[#79c492]">
                    {discoveredEggs.length} / {EASTER_EGGS.length} found
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {EASTER_EGGS.map((egg) => {
                    const found = discoveredEggs.includes(egg.id);
                    return (
                      <div
                        key={egg.id}
                        className={`p-2.5 rounded-[2px] border space-y-1 ${
                          found
                            ? 'bg-[#22262e] border-[#68b07d]/70'
                            : 'bg-[#171521] border-[#35304a]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#f5f0e7]">
                            {found ? egg.title : '??? Secret'}
                          </span>
                          {found ? (
                            <CheckCircle size={14} weight="fill" style={{ color: egg.accent }} />
                          ) : (
                            <LockSimple size={13} className="text-[#8a829c]" />
                          )}
                        </div>
                        <p className="text-[11px] text-[#bbb3c9] leading-snug">
                          {found ? egg.unlockedNote : egg.hint}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
