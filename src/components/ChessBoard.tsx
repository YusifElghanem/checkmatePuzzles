import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, Square } from 'chess.js';
import { Check, Star, X } from 'lucide-react';
import { ChessPiece, PieceColor, PieceType } from './ChessPieces';
import { BoardArrow, BoardSquareHighlight, TacticalColor } from '../data/puzzles';

export type BoardThemeKey = 'classic' | 'walnut' | 'slate';

export const BOARD_THEMES: Record<
  BoardThemeKey,
  {
    label: string;
    light: string;
    dark: string;
    highlight: string;
    coordLight: string;
    coordDark: string;
  }
> = {
  classic: {
    label: 'أخضر كلاسيكي',
    light: '#ebecd0',
    dark: '#739552',
    highlight: 'rgba(245, 246, 130, 0.58)',
    coordLight: '#739552',
    coordDark: '#ebecd0',
  },
  walnut: {
    label: 'خشب الجوز',
    light: '#f0d9b5',
    dark: '#b58863',
    highlight: 'rgba(247, 236, 98, 0.52)',
    coordLight: '#b58863',
    coordDark: '#f0d9b5',
  },
  slate: {
    label: 'أزرق أردوازي',
    light: '#dee3e6',
    dark: '#5d7c96',
    highlight: 'rgba(255, 238, 102, 0.5)',
    coordLight: '#5d7c96',
    coordDark: '#dee3e6',
  },
};

export interface SquareBadge {
  square: Square;
  type: 'correct' | 'solved' | 'wrong';
}

const ARROW_PALETTE: Record<TacticalColor, string> = {
  green: 'rgba(104, 194, 62, 0.92)',
  amber: 'rgba(245, 166, 35, 0.92)',
  red: 'rgba(232, 65, 62, 0.9)',
  blue: 'rgba(56, 159, 235, 0.9)',
};

const SQUARE_HIGHLIGHT_CLASSES: Record<TacticalColor, string> = {
  green: 'ring-3 ring-inset ring-[#68c23e] bg-[#68c23e]/28',
  amber: 'ring-3 ring-inset ring-[#f5a623] bg-[#f5a623]/28',
  red: 'ring-3 ring-inset ring-[#e8413e] bg-[#e8413e]/28',
  blue: 'ring-3 ring-inset ring-[#389feb] bg-[#389feb]/26',
};

interface ChessBoardProps {
  fen: string;
  orientation: 'w' | 'b';
  interactive: boolean;
  playerColor: 'w' | 'b';
  theme: BoardThemeKey;
  lastMove: { from: Square; to: Square } | null;
  hintSquares: { from: Square; to?: Square } | null;
  arrows?: BoardArrow[];
  highlights?: BoardSquareHighlight[];
  badge: SquareBadge | null;
  shakeTrigger: number;
  onAttemptMove: (from: Square, to: Square, promotion?: 'q' | 'r' | 'b' | 'n') => void;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

export const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  orientation,
  interactive,
  playerColor,
  theme,
  lastMove,
  hintSquares,
  arrows = [],
  highlights = [],
  badge,
  shakeTrigger,
  onAttemptMove,
}) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: Square;
    to: Square;
  } | null>(null);
  const [dragState, setDragState] = useState<{
    from: Square;
    piece: { type: PieceType; color: PieceColor };
    x: number;
    y: number;
    hoverSquare: Square | null;
    startX: number;
    startY: number;
    isDragging: boolean;
  } | null>(null);

  const chess = useMemo(() => new Chess(fen), [fen]);
  const boardMatrix = useMemo(() => chess.board(), [chess]);
  const themeColors = BOARD_THEMES[theme];

  useEffect(() => {
    setSelectedSquare(null);
    setPendingPromotion(null);
  }, [fen]);

  const checkedKingSquare = useMemo<Square | null>(() => {
    if (!chess.inCheck()) return null;
    const turn = chess.turn();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = boardMatrix[r][c];
        if (piece && piece.type === 'k' && piece.color === turn) {
          return `${FILES[c]}${8 - r}` as Square;
        }
      }
    }
    return null;
  }, [chess, boardMatrix]);

  const activeSourceSquare = dragState?.isDragging ? dragState.from : selectedSquare;

  const legalTargets = useMemo(() => {
    const map = new Map<Square, { isCapture: boolean; isPromotion: boolean }>();
    if (!interactive || !activeSourceSquare) return map;
    const moves = chess.moves({ square: activeSourceSquare, verbose: true });
    for (const m of moves) {
      map.set(m.to as Square, {
        isCapture: Boolean(m.captured),
        isPromotion: Boolean(m.promotion),
      });
    }
    return map;
  }, [chess, interactive, activeSourceSquare]);

  const orderedRanks = useMemo(
    () => (orientation === 'w' ? [...RANKS] : [...RANKS].reverse()),
    [orientation]
  );
  const orderedFiles = useMemo(
    () => (orientation === 'w' ? [...FILES] : [...FILES].reverse()),
    [orientation]
  );

  const getSquareFromCoords = (clientX: number, clientY: number): Square | null => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return null;
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      return null;
    }
    const colIdx = Math.floor(((clientX - rect.left) / rect.width) * 8);
    const rowIdx = Math.floor(((clientY - rect.top) / rect.height) * 8);
    if (colIdx < 0 || colIdx > 7 || rowIdx < 0 || rowIdx > 7) return null;
    return `${orderedFiles[colIdx]}${orderedRanks[rowIdx]}` as Square;
  };

  const commitMove = (from: Square, to: Square) => {
    const moves = chess.moves({ square: from, verbose: true });
    const matching = moves.filter((m) => m.to === to);
    if (matching.length === 0) return false;
    if (matching.some((m) => m.promotion)) {
      setPendingPromotion({ from, to });
      setSelectedSquare(null);
      return true;
    }
    setSelectedSquare(null);
    onAttemptMove(from, to);
    return true;
  };

  useEffect(() => {
    if (!dragState) return;

    const handlePointerMove = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
      const isDragging = dragState.isDragging || dist > 5;
      const hoverSquare = getSquareFromCoords(e.clientX, e.clientY);
      setDragState((prev) =>
        prev
          ? {
              ...prev,
              x: e.clientX,
              y: e.clientY,
              isDragging,
              hoverSquare,
            }
          : null
      );
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dropSq = getSquareFromCoords(e.clientX, e.clientY);
      if (dragState.isDragging) {
        if (dropSq && dropSq !== dragState.from) {
          commitMove(dragState.from, dropSq);
        }
      }
      setDragState(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  });

  const handleSquareClick = (sq: Square, piece: { type: PieceType; color: PieceColor } | null) => {
    if (!interactive || pendingPromotion) return;

    if (selectedSquare === sq) {
      setSelectedSquare(null);
      return;
    }

    if (selectedSquare && legalTargets.has(sq)) {
      commitMove(selectedSquare, sq);
      return;
    }

    if (piece && piece.color === playerColor && chess.turn() === playerColor) {
      setSelectedSquare(sq);
    } else {
      setSelectedSquare(null);
    }
  };

  const handlePointerDown = (
    e: React.PointerEvent,
    sq: Square,
    piece: { type: PieceType; color: PieceColor } | null
  ) => {
    if (e.button !== 0 || !interactive || pendingPromotion) return;
    if (!piece || piece.color !== playerColor || chess.turn() !== playerColor) return;

    // Allow click-to-move if clicking an already-selected square's target
    if (selectedSquare && selectedSquare !== sq && legalTargets.has(sq)) return;

    setDragState({
      from: sq,
      piece,
      x: e.clientX,
      y: e.clientY,
      hoverSquare: sq,
      startX: e.clientX,
      startY: e.clientY,
      isDragging: false,
    });
  };

  const getSquareCenterPercent = (sq: Square) => {
    const file = sq[0] as (typeof FILES)[number];
    const rank = sq[1] as (typeof RANKS)[number];
    const colIdx = orderedFiles.indexOf(file);
    const rowIdx = orderedRanks.indexOf(rank);
    return {
      x: colIdx * 12.5 + 6.25,
      y: rowIdx * 12.5 + 6.25,
    };
  };

  return (
    <div
      key={shakeTrigger}
      className={`relative w-full aspect-square select-none touch-none rounded-md overflow-hidden shadow-[0_14px_38px_rgba(0,0,0,0.5)] ring-1 ring-black/40 ${
        shakeTrigger > 0 ? 'animate-shake-subtle' : ''
      }`}
      dir="ltr"
      ref={boardRef}
    >
      <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
        {orderedRanks.map((rank, rIdx) =>
          orderedFiles.map((file, cIdx) => {
            const sq = `${file}${rank}` as Square;
            const fileOrigIdx = FILES.indexOf(file);
            const rankOrigIdx = 8 - parseInt(rank, 10);
            const isLight = (fileOrigIdx + rankOrigIdx) % 2 === 0;
            const piece = boardMatrix[rankOrigIdx][fileOrigIdx];

            const isSelected = selectedSquare === sq;
            const isLastMove = lastMove?.from === sq || lastMove?.to === sq;
            const isLandingSquare = lastMove?.to === sq;
            const isLegal = legalTargets.get(sq);
            const isHintFrom = hintSquares?.from === sq;
            const isHintTo = hintSquares?.to === sq;
            const explanationHighlight = highlights.find((h) => h.square === sq);
            const isChecked = checkedKingSquare === sq;
            const isDragOrigin = dragState?.isDragging && dragState.from === sq;
            const isHoverTarget =
              dragState?.isDragging && dragState.hoverSquare === sq && isLegal;

            const showRankCoord = cIdx === 0;
            const showFileCoord = rIdx === 7;

            return (
              <div
                key={sq}
                data-square={sq}
                onClick={() =>
                  handleSquareClick(
                    sq,
                    piece ? { type: piece.type as PieceType, color: piece.color } : null
                  )
                }
                onPointerDown={(e) =>
                  handlePointerDown(
                    e,
                    sq,
                    piece ? { type: piece.type as PieceType, color: piece.color } : null
                  )
                }
                style={{
                  backgroundColor: isLight ? themeColors.light : themeColors.dark,
                }}
                className="relative flex items-center justify-center cursor-pointer"
              >
                {(isLastMove || isSelected) && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{ backgroundColor: themeColors.highlight }}
                  />
                )}

                {isChecked && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(235,45,45,0.88) 0%, rgba(190,20,20,0.45) 55%, rgba(190,20,20,0) 78%)',
                    }}
                  />
                )}

                {(isHintFrom || isHintTo) && (
                  <div className="absolute inset-1 rounded-sm ring-3 ring-[#f5a623] bg-[#f5a623]/25 pointer-events-none" />
                )}

                {explanationHighlight && (
                  <div
                    className={`absolute inset-0 pointer-events-none transition-opacity duration-200 ${SQUARE_HIGHLIGHT_CLASSES[explanationHighlight.color]}`}
                  />
                )}

                {isHoverTarget && (
                  <div className="absolute inset-0 ring-3 ring-inset ring-white/80 pointer-events-none z-10" />
                )}

                {showRankCoord && (
                  <span
                    style={{
                      color: isLight ? themeColors.coordLight : themeColors.coordDark,
                    }}
                    className="absolute top-0.5 left-1 font-mono text-[10px] sm:text-[11px] font-bold leading-none pointer-events-none"
                  >
                    {rank}
                  </span>
                )}

                {showFileCoord && (
                  <span
                    style={{
                      color: isLight ? themeColors.coordLight : themeColors.coordDark,
                    }}
                    className="absolute bottom-0.5 right-1 font-mono text-[10px] sm:text-[11px] font-bold leading-none pointer-events-none"
                  >
                    {file}
                  </span>
                )}

                {piece && !isDragOrigin && (
                  <div
                    key={isLandingSquare ? `${sq}-${fen}` : sq}
                    className={`w-[86%] h-[86%] transition-transform duration-100 ${
                      isLandingSquare ? 'animate-piece-land' : ''
                    } ${
                      interactive && piece.color === playerColor && chess.turn() === playerColor
                        ? 'hover:scale-[1.04] cursor-grab active:cursor-grabbing'
                        : ''
                    }`}
                  >
                    <ChessPiece
                      type={piece.type as PieceType}
                      color={piece.color as PieceColor}
                    />
                  </div>
                )}

                {isLegal && !isLegal.isCapture && (
                  <div className="w-[28%] h-[28%] rounded-full bg-black/22 pointer-events-none z-10" />
                )}

                {isLegal && isLegal.isCapture && (
                  <div className="absolute inset-[7%] rounded-full border-[5px] sm:border-[6px] border-black/22 pointer-events-none z-10" />
                )}

                {badge?.square === sq && (
                  <div
                    className={`animate-pop-badge absolute -top-1.5 -right-1.5 z-30 w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center shadow-md ring-2 ring-[#262421] pointer-events-none ${
                      badge.type === 'wrong'
                        ? 'bg-[#ca3431] text-white'
                        : 'bg-[#81b64c] text-white'
                    }`}
                  >
                    {badge.type === 'wrong' && <X className="w-3.5 h-3.5 stroke-[3]" />}
                    {badge.type === 'correct' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    {badge.type === 'solved' && <Star className="w-3.5 h-3.5 fill-current" />}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Tactical & Hint Arrows SVG Overlay */}
      {(arrows.length > 0 || (hintSquares?.from && hintSquares.to)) && (
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full pointer-events-none z-20 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
        >
          <defs>
            {(['green', 'amber', 'red', 'blue'] as TacticalColor[]).map((color) => (
              <marker
                key={color}
                id={`arrow-head-${color}`}
                markerWidth="3.6"
                markerHeight="3.6"
                refX="2.1"
                refY="1.8"
                orient="auto"
              >
                <polygon points="0 0, 3.6 1.8, 0 3.6" fill={ARROW_PALETTE[color]} />
              </marker>
            ))}
          </defs>

          {arrows.map((arrow, idx) => {
            const p1 = getSquareCenterPercent(arrow.from);
            const p2 = getSquareCenterPercent(arrow.to);
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len;
            const uy = dy / len;
            return (
              <line
                key={`${arrow.from}-${arrow.to}-${arrow.color}-${idx}`}
                x1={p1.x + ux * 2.4}
                y1={p1.y + uy * 2.4}
                x2={p2.x - ux * 3.1}
                y2={p2.y - uy * 3.1}
                stroke={ARROW_PALETTE[arrow.color]}
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeDasharray={arrow.dashed ? '2.4 2.2' : undefined}
                markerEnd={`url(#arrow-head-${arrow.color})`}
              />
            );
          })}

          {hintSquares?.from && hintSquares.to && (() => {
            const p1 = getSquareCenterPercent(hintSquares.from);
            const p2 = getSquareCenterPercent(hintSquares.to);
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len;
            const uy = dy / len;
            return (
              <line
                x1={p1.x + ux * 2.5}
                y1={p1.y + uy * 2.5}
                x2={p2.x - ux * 3.0}
                y2={p2.y - uy * 3.0}
                stroke={ARROW_PALETTE.amber}
                strokeWidth="2.1"
                strokeLinecap="round"
                markerEnd="url(#arrow-head-amber)"
              />
            );
          })()}
        </svg>
      )}

      {/* Dragged Piece Ghost */}
      {dragState?.isDragging && (
        <div
          style={{
            left: dragState.x,
            top: dragState.y,
            width: boardRef.current ? boardRef.current.clientWidth / 8 : 56,
            height: boardRef.current ? boardRef.current.clientHeight / 8 : 56,
            transform: 'translate(-50%, -50%) scale(1.12)',
          }}
          className="fixed pointer-events-none z-50 drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)]"
        >
          <ChessPiece type={dragState.piece.type} color={dragState.piece.color} />
        </div>
      )}

      {/* Pawn Promotion Overlay */}
      {pendingPromotion && (
        <div className="absolute inset-0 bg-black/55 z-40 flex items-center justify-center p-4">
          <div className="bg-[#262421] border border-white/15 rounded-xl p-3 shadow-2xl flex items-center gap-2">
            {(['q', 'r', 'b', 'n'] as const).map((promo) => (
              <button
                key={promo}
                type="button"
                onClick={() => {
                  const { from, to } = pendingPromotion;
                  setPendingPromotion(null);
                  onAttemptMove(from, to, promo);
                }}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg bg-[#383531] hover:bg-[#81b64c]/30 border border-white/10 p-2 transition-colors cursor-pointer"
                aria-label={`Promote to ${promo}`}
              >
                <ChessPiece type={promo} color={playerColor} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
