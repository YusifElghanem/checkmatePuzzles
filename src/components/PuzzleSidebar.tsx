import React from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Eye,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { ChessPuzzle } from '../data/puzzles';

export type PuzzlePlayStatus = 'playing' | 'wrong' | 'solved' | 'revealed';

export type PuzzleOutcome = 'unsolved' | 'solved' | 'assisted';

interface PuzzleSidebarProps {
  puzzle: ChessPuzzle;
  allPuzzles: ChessPuzzle[];
  currentIdx: number;
  status: PuzzlePlayStatus;
  feedbackText: string;
  hintLevel: 0 | 1 | 2;
  moveHistory: string[];
  replayIndex: number | null;
  isAutoPlaying: boolean;
  outcomes: Record<string, PuzzleOutcome>;
  onSelectPuzzle: (index: number) => void;
  onHint: () => void;
  onRetry: () => void;
  onRevealSolution: () => void;
  onNextPuzzle: () => void;
  onReplayStep: (stepIndex: number) => void;
  onToggleAutoPlay: () => void;
  onOpenSummary: () => void;
}

export const PuzzleSidebar: React.FC<PuzzleSidebarProps> = ({
  puzzle,
  allPuzzles,
  currentIdx,
  status,
  feedbackText,
  hintLevel,
  moveHistory,
  replayIndex,
  isAutoPlaying,
  outcomes,
  onSelectPuzzle,
  onHint,
  onRetry,
  onRevealSolution,
  onNextPuzzle,
  onReplayStep,
  onToggleAutoPlay,
  onOpenSummary,
}) => {
  const isFinished = status === 'solved' || status === 'revealed';
  const totalMoves = moveHistory.length;
  const activeStep = replayIndex ?? totalMoves;
  const solvedCount = Object.values(outcomes).filter((v) => v === 'solved').length;

  const currentStepCoach = (() => {
    if (!isFinished) return null;
    if (activeStep === 0) {
      return {
        stepLabel: 'الموقف الابتدائي',
        san: null,
        title: puzzle.introAnnotation.titleAr,
        text: puzzle.introAnnotation.explanationAr,
      };
    }
    const annotation = puzzle.solutionAnnotations[activeStep - 1];
    if (annotation) {
      return {
        stepLabel: `النقلة ${activeStep} من ${puzzle.solutionAnnotations.length}`,
        san: annotation.san,
        title: annotation.titleAr,
        text: annotation.explanationAr,
      };
    }
    return {
      stepLabel: 'خلاصة الحل',
      san: null,
      title: 'نهاية التسلسل',
      text: puzzle.solutionSummaryAr,
    };
  })();

  const movePairs: Array<{
    moveNum: number;
    first: string;
    second?: string;
    firstIdx: number;
    secondIdx?: number;
  }> = [];
  for (let i = 0; i < moveHistory.length; i += 2) {
    movePairs.push({
      moveNum: Math.floor(i / 2) + 1,
      first: moveHistory[i],
      second: moveHistory[i + 1],
      firstIdx: i + 1,
      secondIdx: moveHistory[i + 1] ? i + 2 : undefined,
    });
  }

  return (
    <aside className="bg-[#262421] rounded-lg border border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.4)] flex flex-col overflow-hidden">
      {/* Turn Banner (Chess.com style) */}
      <div
        className={`px-4 py-3 flex items-center justify-between border-b border-black/20 ${
          puzzle.turn === 'w'
            ? 'bg-[#f1efe9] text-[#262421]'
            : 'bg-[#1c1b19] text-[#f5f4f1]'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span
            className={`w-5 h-5 rounded-sm border flex items-center justify-center text-xs font-bold ${
              puzzle.turn === 'w'
                ? 'bg-white border-black/30 text-[#262421]'
                : 'bg-[#302e2b] border-white/25 text-white'
            }`}
          >
            {puzzle.turn === 'w' ? '♔' : '♚'}
          </span>
          <span className="font-bold text-base">
            {puzzle.turn === 'w' ? 'دور الأبيض للعب' : 'دور الأسود للعب'}
          </span>
        </div>
        <span className="font-mono text-xs font-semibold tabular-nums opacity-75">
          #{puzzle.bookNumber} · {puzzle.rating}
        </span>
      </div>

      {/* Puzzle Title & Context */}
      <div className="p-4 space-y-3 flex-1">
        <div>
          <p className="text-xs text-[#a8a49e] font-medium">
            {puzzle.chapterAr} · {puzzle.difficulty} · {puzzle.eventAr}
          </p>
          <h2 className="text-base sm:text-lg font-bold text-[#f5f4f1] mt-1 leading-snug">
            {puzzle.titleAr}
          </h2>
          <p className="text-xs text-[#8d8983] font-mono mt-0.5" dir="ltr">
            {puzzle.playersEn}
          </p>
        </div>

        {!isFinished && (
          <p className="text-sm text-[#d4d1cb] leading-relaxed bg-[#1f1e1b] rounded-md px-3 py-2.5 border border-white/5">
            {puzzle.storyAr}
          </p>
        )}

        {/* Dynamic Status / Step-by-Step Coach Banner */}
        <div
          className={`rounded-md px-3.5 py-3 border text-sm transition-colors ${
            status === 'solved'
              ? 'bg-[#81b64c]/16 border-[#81b64c]/45 text-[#d7f1ba]'
              : status === 'wrong'
                ? 'bg-[#ca3431]/18 border-[#ca3431]/45 text-[#f7a8a6]'
                : status === 'revealed'
                  ? 'bg-[#e59838]/14 border-[#e59838]/40 text-[#fae0b5]'
                  : 'bg-[#302e2b] border-white/10 text-[#eae7e1]'
          }`}
        >
          {isFinished && currentStepCoach ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sm">
                  {status === 'solved' ? (
                    <Sparkles className="w-4 h-4 shrink-0 text-[#95cb5e]" />
                  ) : (
                    <Eye className="w-4 h-4 shrink-0 text-[#f5a623]" />
                  )}
                  <span>{currentStepCoach.title}</span>
                </div>
                <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums opacity-85 shrink-0">
                  {currentStepCoach.san && (
                    <span dir="ltr" className="px-1.5 py-0.5 rounded bg-black/25 font-bold">
                      {currentStepCoach.san}
                    </span>
                  )}
                  <span>{currentStepCoach.stepLabel}</span>
                </div>
              </div>
              <p className="text-xs sm:text-[13px] font-normal text-[#eae7e1] leading-relaxed">
                {currentStepCoach.text}
              </p>
              {status === 'solved' &&
                (feedbackText.includes('سلسلة') || puzzle.difficulty === 'صعب') && (
                  <div className="text-xs font-bold text-[#c7f09a] bg-[#81b64c]/18 border border-[#81b64c]/35 rounded px-2.5 py-1.5">
                    {feedbackText}
                  </div>
                )}
              <div className="pt-1.5 border-t border-white/10 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#b9b5ae]">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#68c23e]" />
                  النقلة
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#e8413e]" />
                  كش / تهديد
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#389feb]" />
                  حماية / ربط
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2.5 font-semibold">
              {status === 'wrong' ? (
                <X className="w-4 h-4 shrink-0 mt-0.5 text-[#f16360]" />
              ) : (
                <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-[#81b64c]" />
              )}
              <div className="space-y-1">
                <p>{feedbackText}</p>
                {hintLevel >= 1 && (
                  <p className="text-xs font-normal text-[#f5ca8a] leading-relaxed">
                    {puzzle.hintAr}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Algebraic Move List & Animated Playback Controls */}
        <div className="bg-[#1e1c1a] rounded-md border border-white/5 overflow-hidden">
          <div className="px-3 py-1.5 bg-[#191715] border-b border-white/5 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#a8a49e]">سجل النقلات</span>
            {isFinished && totalMoves > 0 && (
              <div className="flex items-center gap-1" dir="ltr">
                <button
                  type="button"
                  onClick={onToggleAutoPlay}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                    isAutoPlaying
                      ? 'bg-[#e59838]/25 text-[#f5ca8a] hover:bg-[#e59838]/35'
                      : 'bg-[#81b64c]/25 text-[#c7ea9f] hover:bg-[#81b64c]/35'
                  }`}
                  title={isAutoPlaying ? 'إيقاف الشرح التلقائي' : 'تشغيل الشرح التلقائي'}
                >
                  {isAutoPlaying ? (
                    <>
                      <Pause className="w-3 h-3 fill-current" />
                      <span className="font-sans">إيقاف</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-current" />
                      <span className="font-sans">شرح تلقائي</span>
                    </>
                  )}
                </button>
                <div className="h-3 w-px bg-white/10 mx-0.5" />
                <button
                  type="button"
                  onClick={() => onReplayStep(0)}
                  disabled={activeStep === 0}
                  className="p-1 rounded hover:bg-white/10 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                  title="البداية"
                >
                  <ChevronsLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onReplayStep(Math.max(0, activeStep - 1))}
                  disabled={activeStep === 0}
                  className="p-1 rounded hover:bg-white/10 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                  title="السابق"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onReplayStep(Math.min(totalMoves, activeStep + 1))}
                  disabled={activeStep >= totalMoves}
                  className="p-1 rounded hover:bg-white/10 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                  title="التالي"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onReplayStep(totalMoves)}
                  disabled={activeStep >= totalMoves}
                  className="p-1 rounded hover:bg-white/10 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                  title="النهاية"
                >
                  <ChevronsRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div
            className="px-3 py-2 min-h-[44px] flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tabular-nums"
            dir="ltr"
          >
            {movePairs.length === 0 ? (
              <span className="text-[#78746e] font-sans text-xs w-full text-right" dir="rtl">
                قم بتحريك القطعة المناسبة على الرقعة لبدء الحل...
              </span>
            ) : (
              movePairs.map((pair) => (
                <div key={pair.moveNum} className="inline-flex items-center gap-1">
                  <span className="text-[#78746e]">{pair.moveNum}.</span>
                  <button
                    type="button"
                    disabled={!isFinished}
                    onClick={() => isFinished && onReplayStep(pair.firstIdx)}
                    className={`px-1.5 py-0.5 rounded transition-colors cursor-pointer disabled:cursor-default ${
                      activeStep === pair.firstIdx
                        ? 'bg-[#81b64c]/35 text-[#e4f7cd] font-bold ring-1 ring-[#81b64c]/60'
                        : 'text-[#ece9e2] hover:bg-white/10'
                    }`}
                  >
                    {pair.first}
                  </button>
                  {pair.second && (
                    <button
                      type="button"
                      disabled={!isFinished}
                      onClick={() => isFinished && pair.secondIdx && onReplayStep(pair.secondIdx)}
                      className={`px-1.5 py-0.5 rounded transition-colors cursor-pointer disabled:cursor-default ${
                        activeStep === pair.secondIdx
                          ? 'bg-[#81b64c]/35 text-[#e4f7cd] font-bold ring-1 ring-[#81b64c]/60'
                          : 'text-[#c4c0b9] hover:bg-white/10'
                      }`}
                    >
                      {pair.second}
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-1">
          {isFinished ? (
            <div className="flex gap-2">
              {currentIdx < allPuzzles.length - 1 ? (
                <button
                  type="button"
                  onClick={onNextPuzzle}
                  className="flex-1 whitespace-nowrap px-4 py-2.5 rounded-md bg-[#81b64c] hover:bg-[#91c45c] active:translate-y-px text-white font-bold text-sm shadow-[0_3px_0_#537c2d] transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>اللغز التالي</span>
                  <ChevronLeft className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenSummary}
                  className="flex-1 whitespace-nowrap px-4 py-2.5 rounded-md bg-[#81b64c] hover:bg-[#91c45c] active:translate-y-px text-white font-bold text-sm shadow-[0_3px_0_#537c2d] transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Trophy className="w-4 h-4" />
                  <span>عرض النتيجة النهائية</span>
                </button>
              )}
              <button
                type="button"
                onClick={onToggleAutoPlay}
                className="whitespace-nowrap px-3 py-2.5 rounded-md bg-[#383531] hover:bg-[#45423d] text-[#eae7e1] font-semibold text-sm border border-white/10 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                {isAutoPlaying ? (
                  <>
                    <Pause className="w-4 h-4 text-[#f5a623]" />
                    <span>إيقاف</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 text-[#81b64c]" />
                    <span>إعادة الشرح</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onRetry}
                className="whitespace-nowrap px-3 py-2.5 rounded-md bg-[#383531] hover:bg-[#45423d] text-[#eae7e1] font-semibold text-sm border border-white/10 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                title="حل اللغز من جديد"
              >
                <RotateCcw className="w-4 h-4" />
                <span>إعادة</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={onHint}
                className="whitespace-nowrap px-3 py-2.5 rounded-md bg-[#81b64c] hover:bg-[#91c45c] active:translate-y-px text-white font-bold text-sm shadow-[0_3px_0_#537c2d] transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Lightbulb className="w-4 h-4 shrink-0" />
                <span>{hintLevel === 0 ? 'تلميح' : hintLevel === 1 ? 'إظهار النقلة' : 'مُفعّل'}</span>
              </button>
              <button
                type="button"
                onClick={onRetry}
                className="whitespace-nowrap px-3 py-2.5 rounded-md bg-[#383531] hover:bg-[#45423d] text-[#eae7e1] font-semibold text-sm border border-white/10 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>إعادة</span>
              </button>
              <button
                type="button"
                onClick={onRevealSolution}
                className="whitespace-nowrap px-3 py-2.5 rounded-md bg-[#383531] hover:bg-[#45423d] text-[#eae7e1] font-semibold text-sm border border-white/10 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Eye className="w-4 h-4 shrink-0" />
                <span>الحل</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 10-Puzzle Quick Selector Strip */}
      <div className="px-4 py-3 bg-[#1f1d1b] border-t border-white/10">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-[#a8a49e]">قائمة الألغاز</span>
          <span className="text-xs font-mono tabular-nums text-[#81b64c] font-bold">
            {solvedCount}/{allPuzzles.length} محلول
          </span>
        </div>
        <div className="grid grid-cols-6 gap-1.5">
          {allPuzzles.map((p, idx) => {
            const outcome = outcomes[p.id] ?? 'unsolved';
            const isCurrent = idx === currentIdx;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPuzzle(idx)}
                className={`h-9 rounded-md font-mono text-xs font-bold tabular-nums flex items-center justify-center gap-1 transition-all cursor-pointer border ${
                  isCurrent
                    ? 'ring-2 ring-[#81b64c] border-[#81b64c] bg-[#36332f] text-white'
                    : outcome === 'solved'
                      ? 'bg-[#81b64c]/20 border-[#81b64c]/40 text-[#b8e28c] hover:bg-[#81b64c]/30'
                      : outcome === 'assisted'
                        ? 'bg-[#e59838]/15 border-[#e59838]/35 text-[#f5ca8a] hover:bg-[#e59838]/25'
                        : 'bg-[#2c2a27] border-white/10 text-[#b7b3ac] hover:bg-[#383531]'
                }`}
              >
                <span>{idx + 1}</span>
                {outcome === 'solved' && <Check className="w-3 h-3 stroke-[3]" />}
                {outcome === 'assisted' && <Eye className="w-3 h-3" />}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
