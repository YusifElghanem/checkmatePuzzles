import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, Square } from 'chess.js';
import {
  ArrowLeftRight,
  Clock,
  Flame,
  Palette,
  Trophy,
  User,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BOARD_THEMES,
  BoardThemeKey,
  ChessBoard,
  SquareBadge,
} from './components/ChessBoard';
import { MultiplayerArena } from './components/MultiplayerArena';
import {
  PuzzleOutcome,
  PuzzlePlayStatus,
  PuzzleSidebar,
} from './components/PuzzleSidebar';
import { SummaryModal } from './components/SummaryModal';
import {
  BoardArrow,
  BoardSquareHighlight,
  ChessPuzzle,
  PUZZLES,
  SolutionStep,
  SolutionTree,
} from './data/puzzles';
import { soundEngine } from './utils/sound';

const STORAGE_KEY = 'barden_chess_puzzles_v1';

interface SavedProgress {
  outcomes: Record<string, PuzzleOutcome>;
  streak: number;
  bestStreak: number;
  theme: BoardThemeKey;
  soundEnabled: boolean;
}

function loadSavedProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedProgress>;
      return {
        outcomes: parsed.outcomes ?? {},
        streak: parsed.streak ?? 0,
        bestStreak: parsed.bestStreak ?? 0,
        theme: parsed.theme && parsed.theme in BOARD_THEMES ? parsed.theme : 'classic',
        soundEnabled: parsed.soundEnabled ?? true,
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    outcomes: {},
    streak: 0,
    bestStreak: 0,
    theme: 'classic',
    soundEnabled: true,
  };
}

function normalizeSan(san: string): string {
  return san.replace(/[+#!?]+$/g, '');
}

function matchSolutionStep(
  tree: SolutionTree | undefined,
  san: string
): { key: string; step: SolutionStep } | null {
  if (!tree) return null;
  if (tree[san]) {
    return { key: san, step: tree[san] };
  }
  const clean = normalizeSan(san);
  for (const [k, step] of Object.entries(tree)) {
    if (normalizeSan(k) === clean) {
      return { key: k, step };
    }
  }
  return null;
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function App() {
  const initialSaved = useMemo(() => loadSavedProgress(), []);
  const [gameMode, setGameMode] = useState<'solo' | 'multiplayer'>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('room') ? 'multiplayer' : 'solo';
    } catch {
      return 'solo';
    }
  });

  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const puzzle: ChessPuzzle = PUZZLES[currentIdx];

  const [fen, setFen] = useState<string>(puzzle.fen);
  const [orientation, setOrientation] = useState<'w' | 'b'>(puzzle.turn);
  const [currentNode, setCurrentNode] = useState<SolutionTree | undefined>(
    puzzle.solutionTree
  );
  const [status, setStatus] = useState<PuzzlePlayStatus>('playing');
  const [feedbackText, setFeedbackText] = useState<string>(puzzle.objectiveAr);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [badge, setBadge] = useState<SquareBadge | null>(null);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const [shakeTrigger, setShakeTrigger] = useState<number>(0);
  const [hadMistake, setHadMistake] = useState<boolean>(false);

  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [moveFens, setMoveFens] = useState<string[]>([puzzle.fen]);
  const [moveCoords, setMoveCoords] = useState<Array<{ from: Square; to: Square } | null>>([
    null,
  ]);
  const [replayIndex, setReplayIndex] = useState<number | null>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);

  const [outcomes, setOutcomes] = useState<Record<string, PuzzleOutcome>>(
    initialSaved.outcomes
  );
  const [streak, setStreak] = useState<number>(initialSaved.streak);
  const [bestStreak, setBestStreak] = useState<number>(initialSaved.bestStreak);
  const [boardTheme, setBoardTheme] = useState<BoardThemeKey>(initialSaved.theme);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(initialSaved.soundEnabled);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [summaryOpen, setSummaryOpen] = useState<boolean>(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);

  const clearPendingTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    soundEngine.enabled = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    try {
      const payload: SavedProgress = {
        outcomes,
        streak,
        bestStreak,
        theme: boardTheme,
        soundEnabled,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage write errors
    }
  }, [outcomes, streak, bestStreak, boardTheme, soundEnabled]);

  useEffect(() => {
    if (status === 'solved' || status === 'revealed') return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [status]);

  useEffect(() => {
    return () => clearPendingTimers();
  }, [clearPendingTimers]);

  const resetToPuzzle = useCallback(
    (idx: number) => {
      clearPendingTimers();
      const target = PUZZLES[idx];
      setCurrentIdx(idx);
      setFen(target.fen);
      setOrientation(target.turn);
      setCurrentNode(target.solutionTree);
      setStatus('playing');
      setFeedbackText(target.objectiveAr);
      setLastMove(null);
      setBadge(null);
      setHintLevel(0);
      setIsBusy(false);
      setHadMistake(false);
      setMoveHistory([]);
      setMoveFens([target.fen]);
      setMoveCoords([null]);
      setReplayIndex(null);
      setIsAutoPlaying(false);
      setElapsedSeconds(0);
    },
    [clearPendingTimers]
  );

  const hintSquares = useMemo<{ from: Square; to?: Square } | null>(() => {
    if (hintLevel === 0 || !currentNode || status === 'solved' || status === 'revealed') {
      return null;
    }
    const firstKey = Object.keys(currentNode)[0];
    if (!firstKey) return null;
    try {
      const sim = new Chess(fen);
      const move = sim.move(firstKey);
      if (!move) return null;
      if (hintLevel === 1) {
        return { from: move.from as Square };
      }
      return { from: move.from as Square, to: move.to as Square };
    } catch {
      return null;
    }
  }, [hintLevel, currentNode, fen, status]);

  const handleAttemptMove = useCallback(
    (from: Square, to: Square, promotion?: 'q' | 'r' | 'b' | 'n') => {
      if (isBusy || status === 'solved' || status === 'revealed') return;

      const game = new Chess(fen);
      let moveResult;
      try {
        moveResult = game.move({ from, to, promotion: promotion ?? 'q' });
      } catch {
        return;
      }
      if (!moveResult) return;

      const nextFen = game.fen();
      const moveCoord = { from: moveResult.from as Square, to: moveResult.to as Square };

      const matched = matchSolutionStep(currentNode, moveResult.san);
      const isImmediateMateWin = Boolean(
        puzzle.acceptImmediateCheckmate && game.isCheckmate()
      );

      if (!matched && !isImmediateMateWin) {
        // Wrong move: display briefly with red X, play wrong tone, then revert cleanly
        setIsBusy(true);
        setFen(nextFen);
        setLastMove(moveCoord);
        setBadge({ square: moveCoord.to, type: 'wrong' });
        setStatus('wrong');
        setFeedbackText('نقلة غير صحيحة — حاول البحث عن فكرة أقوى!');
        setShakeTrigger((prev) => prev + 1);
        setHadMistake(true);
        setStreak(0);
        soundEngine.playWrong();

        scheduleTimer(() => {
          setFen(fen);
          setLastMove(moveCoords[moveCoords.length - 1] ?? null);
          setBadge(null);
          setIsBusy(false);
        }, 600);
        return;
      }

      // Valid solution move
      const newHistory = [...moveHistory, moveResult.san];
      const newFens = [...moveFens, nextFen];
      const newCoords = [...moveCoords, moveCoord];

      setFen(nextFen);
      setLastMove(moveCoord);
      setHintLevel(0);
      setMoveHistory(newHistory);
      setMoveFens(newFens);
      setMoveCoords(newCoords);

      const step = matched?.step;
      const hasFollowUp = Boolean(step?.reply && step?.next);

      if (!hasFollowUp || isImmediateMateWin) {
        // Puzzle Solved!
        const isHardPuzzle =
          puzzle.difficulty === 'صعب' || puzzle.difficulty === 'أستاذ';
        const nextStreak = hadMistake ? streak : streak + 1;
        const isStreakMilestone = !hadMistake && nextStreak >= 3;

        setBadge({ square: moveCoord.to, type: 'solved' });
        setStatus('solved');
        const baseComment = step?.comment ?? 'أحسنت! تم حل اللغز بنجاح.';
        if (isStreakMilestone && isHardPuzzle) {
          setFeedbackText(`${baseComment} 🔥 سلسلة ${nextStreak} انتصارات ولغز صعب!`);
        } else if (isStreakMilestone) {
          setFeedbackText(`${baseComment} 🔥 سلسلة ${nextStreak} انتصارات متتالية!`);
        } else {
          setFeedbackText(baseComment);
        }
        setCurrentNode(undefined);

        if (isHardPuzzle) {
          soundEngine.playHardSolved();
        } else {
          soundEngine.playSolved();
        }
        if (isStreakMilestone) {
          scheduleTimer(() => {
            soundEngine.playStreakMilestone(nextStreak);
          }, isHardPuzzle ? 360 : 250);
        }

        setOutcomes((prev) => ({
          ...prev,
          [puzzle.id]: prev[puzzle.id] === 'assisted' ? 'assisted' : 'solved',
        }));

        if (!hadMistake) {
          setStreak(nextStreak);
          setBestStreak((b) => Math.max(b, nextStreak));
        }
        return;
      }

      // Play opponent automatic reply after realistic short pause
      setBadge({ square: moveCoord.to, type: 'correct' });
      setStatus('playing');
      setFeedbackText('نقلة ممتازة! واصل الهجوم...');
      setIsBusy(true);

      if (game.inCheck()) {
        soundEngine.playCheck();
      } else if (moveResult.captured) {
        soundEngine.playCapture();
      } else {
        soundEngine.playMove();
      }

      scheduleTimer(() => {
        const replyChess = new Chess(nextFen);
        const replyMove = replyChess.move(step!.reply!);
        if (!replyMove) {
          setIsBusy(false);
          return;
        }
        const replyFen = replyChess.fen();
        const replyCoord = {
          from: replyMove.from as Square,
          to: replyMove.to as Square,
        };
        setFen(replyFen);
        setLastMove(replyCoord);
        setBadge(null);
        setCurrentNode(step!.next);
        setMoveHistory((prev) => [...prev, replyMove.san]);
        setMoveFens((prev) => [...prev, replyFen]);
        setMoveCoords((prev) => [...prev, replyCoord]);
        setIsBusy(false);

        if (replyChess.inCheck()) {
          soundEngine.playCheck();
        } else if (replyMove.captured) {
          soundEngine.playCapture();
        } else {
          soundEngine.playMove();
        }
      }, 420);
    },
    [
      isBusy,
      status,
      fen,
      currentNode,
      puzzle,
      moveHistory,
      moveFens,
      moveCoords,
      hadMistake,
      streak,
      scheduleTimer,
    ]
  );

  const handleHint = () => {
    if (status === 'solved' || status === 'revealed') return;
    setHintLevel((prev) => (prev < 2 ? ((prev + 1) as 0 | 1 | 2) : 2));
  };

  const handleRevealSolution = () => {
    clearPendingTimers();
    const sim = new Chess(puzzle.fen);
    const fullHistory: string[] = [];
    const fullFens: string[] = [puzzle.fen];
    const fullCoords: Array<{ from: Square; to: Square } | null> = [null];

    for (const san of puzzle.mainLine) {
      const m = sim.move(san);
      if (!m) break;
      fullHistory.push(m.san);
      fullFens.push(sim.fen());
      fullCoords.push({ from: m.from as Square, to: m.to as Square });
    }

    setFen(fullFens[0]);
    setLastMove(null);
    setMoveHistory(fullHistory);
    setMoveFens(fullFens);
    setMoveCoords(fullCoords);
    setReplayIndex(0);
    setBadge(null);
    setHintLevel(0);
    setCurrentNode(undefined);
    setIsBusy(false);
    setStatus('revealed');
    setFeedbackText('شرح الحل خطوة بخطوة');
    setStreak(0);
    setIsAutoPlaying(true);
    setOutcomes((prev) => ({
      ...prev,
      [puzzle.id]: prev[puzzle.id] === 'solved' ? 'solved' : 'assisted',
    }));
  };

  const applyReplayStep = useCallback(
    (stepIndex: number, playAudio: boolean) => {
      if (stepIndex < 0 || stepIndex >= moveFens.length) return;
      setReplayIndex(stepIndex);
      setFen(moveFens[stepIndex]);
      const coord = moveCoords[stepIndex];
      setLastMove(coord);

      if (stepIndex === moveFens.length - 1 && coord) {
        setBadge({ square: coord.to, type: 'solved' });
      } else if (stepIndex > 0 && coord) {
        setBadge({ square: coord.to, type: 'correct' });
      } else {
        setBadge(null);
      }

      if (playAudio && stepIndex > 0) {
        const san = moveHistory[stepIndex - 1] ?? '';
        if (stepIndex === moveFens.length - 1) {
          soundEngine.playSolved();
        } else if (san.includes('+') || san.includes('#')) {
          soundEngine.playCheck();
        } else if (san.includes('x')) {
          soundEngine.playCapture();
        } else {
          soundEngine.playMove();
        }
      }
    },
    [moveFens, moveCoords, moveHistory]
  );

  useEffect(() => {
    if (!isAutoPlaying) return;
    const currentStep = replayIndex ?? 0;
    if (currentStep >= moveFens.length - 1) {
      setIsAutoPlaying(false);
      return;
    }
    const delay = currentStep === 0 ? 850 : 1550;
    const timer = window.setTimeout(() => {
      applyReplayStep(currentStep + 1, true);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [isAutoPlaying, replayIndex, moveFens.length, applyReplayStep]);

  const handleReplayStep = (stepIndex: number) => {
    setIsAutoPlaying(false);
    applyReplayStep(stepIndex, false);
  };

  const handleToggleAutoPlay = () => {
    if (isAutoPlaying) {
      setIsAutoPlaying(false);
      return;
    }
    const currentStep = replayIndex ?? moveHistory.length;
    if (currentStep >= moveFens.length - 1) {
      applyReplayStep(0, false);
    }
    setIsAutoPlaying(true);
  };

  const handleRestartAll = () => {
    setOutcomes({});
    setStreak(0);
    setSummaryOpen(false);
    resetToPuzzle(0);
  };

  const walkthroughOverlays = useMemo<{
    arrows: BoardArrow[];
    highlights: BoardSquareHighlight[];
  }>(() => {
    if (status !== 'solved' && status !== 'revealed') {
      return { arrows: [], highlights: [] };
    }
    const step = replayIndex ?? moveHistory.length;
    if (step === 0) {
      return {
        arrows: puzzle.introAnnotation.arrows ?? [],
        highlights: puzzle.introAnnotation.highlights ?? [],
      };
    }
    const annotation = puzzle.solutionAnnotations[step - 1];
    if (!annotation) {
      return { arrows: [], highlights: [] };
    }
    return {
      arrows: annotation.arrows ?? [],
      highlights: annotation.highlights ?? [],
    };
  }, [status, replayIndex, moveHistory.length, puzzle]);

  const solvedTotal = useMemo(
    () => PUZZLES.filter((p) => outcomes[p.id] === 'solved').length,
    [outcomes]
  );

  const topPlayerColor = orientation === 'w' ? 'الأسود' : 'الأبيض';
  const bottomPlayerColor = orientation === 'w' ? 'الأبيض' : 'الأسود';

  return (
    <div className="min-h-screen bg-[#302e2b] text-[#f5f4f1] flex flex-col">
      {/* Top Bar */}
      <header className="bg-[#262421] border-b border-black/30 px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-md bg-[#81b64c] flex items-center justify-center text-white font-bold text-lg shadow-sm shrink-0">
            ♞
          </div>
          <div className="truncate hidden sm:block">
            <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-[#f5f4f1] truncate">
              تحدي الكش مات · ألغاز بولغار
            </h1>
          </div>
          {/* Mode Switcher */}
          <div className="flex items-center bg-[#1c1b19] p-0.5 rounded-md border border-white/10 shrink-0">
            <button
              type="button"
              onClick={() => setGameMode('solo')}
              className={`px-2.5 py-1 rounded-sm text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                gameMode === 'solo'
                  ? 'bg-[#383531] text-white'
                  : 'text-[#a8a49e] hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>لعب فردي</span>
            </button>
            <button
              type="button"
              onClick={() => setGameMode('multiplayer')}
              className={`px-2.5 py-1 rounded-sm text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                gameMode === 'multiplayer'
                  ? 'bg-[#81b64c] text-white'
                  : 'text-[#a8a49e] hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>تحدي أونلاين</span>
            </button>
          </div>
        </div>

        {/* Center Metrics (Solo Mode) */}
        {gameMode === 'solo' && (
          <div className="hidden lg:flex items-center gap-5 text-xs font-semibold text-[#c4c0b9] tabular-nums">
            <div className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-[#f5a623]" />
              <span>السلسلة:</span>
              <span className="font-mono font-bold text-white">{streak}</span>
            </div>
            <div className="h-3.5 w-px bg-white/15" />
            <div className="flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-[#81b64c]" />
              <span>المُنجز:</span>
              <span className="font-mono font-bold text-white">{solvedTotal}/{PUZZLES.length}</span>
            </div>
          </div>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="relative">
            <button
              type="button"
              onClick={() => setThemeMenuOpen((o) => !o)}
              className="px-2.5 py-1.5 rounded-md bg-[#34312d] hover:bg-[#413d38] border border-white/10 text-xs font-semibold text-[#eae7e1] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              title="لون الرقعة"
            >
              <Palette className="w-3.5 h-3.5 text-[#81b64c]" />
              <span className="hidden sm:inline">{BOARD_THEMES[boardTheme].label}</span>
            </button>
            {themeMenuOpen && (
              <div className="absolute left-0 mt-1.5 w-44 bg-[#262421] border border-white/15 rounded-lg shadow-xl p-1.5 z-40">
                {(Object.keys(BOARD_THEMES) as BoardThemeKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setBoardTheme(key);
                      setThemeMenuOpen(false);
                    }}
                    className={`w-full px-2.5 py-2 rounded-md text-xs font-semibold flex items-center justify-between cursor-pointer transition-colors ${
                      boardTheme === key
                        ? 'bg-[#81b64c]/25 text-[#c8eba2]'
                        : 'text-[#dcd9d2] hover:bg-white/10'
                    }`}
                  >
                    <span>{BOARD_THEMES[key].label}</span>
                    <span className="flex items-center rounded-xs overflow-hidden border border-black/30">
                      <span
                        className="w-3 h-3 block"
                        style={{ backgroundColor: BOARD_THEMES[key].light }}
                      />
                      <span
                        className="w-3 h-3 block"
                        style={{ backgroundColor: BOARD_THEMES[key].dark }}
                      />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {gameMode === 'solo' && (
            <button
              type="button"
              onClick={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}
              className="p-2 rounded-md bg-[#34312d] hover:bg-[#413d38] border border-white/10 text-[#eae7e1] cursor-pointer"
              title="عكس الرقعة"
              aria-label="عكس الرقعة"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="p-2 rounded-md bg-[#34312d] hover:bg-[#413d38] border border-white/10 text-[#eae7e1] cursor-pointer"
            title={soundEnabled ? 'كتم الصوت' : 'تفعيل الصوت'}
            aria-label={soundEnabled ? 'كتم الصوت' : 'تفعيل الصوت'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-[#8d8983]" />}
          </button>

          {gameMode === 'solo' && (
            <button
              type="button"
              onClick={() => setSummaryOpen(true)}
              className="whitespace-nowrap px-2.5 py-1.5 rounded-md bg-[#34312d] hover:bg-[#413d38] border border-white/10 text-xs font-semibold text-[#eae7e1] flex items-center gap-1.5 cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5 text-[#f5a623]" />
              <span>النتائج</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Arena */}
      {gameMode === 'multiplayer' ? (
        <MultiplayerArena boardTheme={boardTheme} />
      ) : (
        <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_390px] gap-5 items-start">
        {/* Chessboard Column */}
        <section className="flex flex-col items-center w-full">
          <div className="w-full max-w-[min(86vw,640px)] lg:max-w-[min(74vh,640px)] space-y-2">
            {/* Top Player Plate */}
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-7 h-7 rounded-md flex items-center justify-center text-sm font-bold border ${
                    orientation === 'w'
                      ? 'bg-[#1c1b19] border-white/20 text-white'
                      : 'bg-[#f1efe9] border-black/25 text-[#262421]'
                  }`}
                >
                  {orientation === 'w' ? '♚' : '♔'}
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-[#eae7e1]">
                    الخصم ({topPlayerColor})
                  </div>
                </div>
              </div>
              <div className="text-xs font-mono tabular-nums text-[#a8a49e]">
                لغز {currentIdx + 1} / {PUZZLES.length}
              </div>
            </div>

            {/* Interactive Board */}
            <ChessBoard
              fen={fen}
              orientation={orientation}
              interactive={!isBusy && status !== 'solved' && status !== 'revealed'}
              playerColor={puzzle.turn}
              theme={boardTheme}
              lastMove={lastMove}
              hintSquares={hintSquares}
              arrows={walkthroughOverlays.arrows}
              highlights={walkthroughOverlays.highlights}
              badge={badge}
              shakeTrigger={shakeTrigger}
              onAttemptMove={handleAttemptMove}
            />

            {/* Bottom Player Plate */}
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-7 h-7 rounded-md flex items-center justify-center text-sm font-bold border ${
                    orientation === 'w'
                      ? 'bg-[#f1efe9] border-black/25 text-[#262421]'
                      : 'bg-[#1c1b19] border-white/20 text-white'
                  }`}
                >
                  {orientation === 'w' ? '♔' : '♚'}
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#eae7e1]">
                  أنت ({bottomPlayerColor})
                </div>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#c4c0b9] tabular-nums bg-[#262421] px-2.5 py-1 rounded-md border border-white/10">
                <Clock className="w-3.5 h-3.5 text-[#81b64c]" />
                <span dir="ltr">{formatTimer(elapsedSeconds)}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Tactical Command Sidebar */}
        <PuzzleSidebar
          puzzle={puzzle}
          allPuzzles={PUZZLES}
          currentIdx={currentIdx}
          status={status}
          feedbackText={feedbackText}
          hintLevel={hintLevel}
          moveHistory={moveHistory}
          replayIndex={replayIndex}
          isAutoPlaying={isAutoPlaying}
          outcomes={outcomes}
          onSelectPuzzle={resetToPuzzle}
          onHint={handleHint}
          onRetry={() => resetToPuzzle(currentIdx)}
          onRevealSolution={handleRevealSolution}
          onNextPuzzle={() => {
            if (currentIdx < PUZZLES.length - 1) {
              resetToPuzzle(currentIdx + 1);
            } else {
              setSummaryOpen(true);
            }
          }}
          onReplayStep={handleReplayStep}
          onToggleAutoPlay={handleToggleAutoPlay}
          onOpenSummary={() => setSummaryOpen(true)}
        />
        </main>
      )}

      <SummaryModal
        isOpen={summaryOpen}
        puzzles={PUZZLES}
        outcomes={outcomes}
        bestStreak={bestStreak}
        onClose={() => setSummaryOpen(false)}
        onRestartAll={handleRestartAll}
      />
    </div>
  );
}
