import React from 'react';
import { Award, RotateCcw, Trophy, X } from 'lucide-react';
import { ChessPuzzle } from '../data/puzzles';
import { PuzzleOutcome } from './PuzzleSidebar';

interface SummaryModalProps {
  isOpen: boolean;
  puzzles: ChessPuzzle[];
  outcomes: Record<string, PuzzleOutcome>;
  bestStreak: number;
  onClose: () => void;
  onRestartAll: () => void;
}

export const SummaryModal: React.FC<SummaryModalProps> = ({
  isOpen,
  puzzles,
  outcomes,
  bestStreak,
  onClose,
  onRestartAll,
}) => {
  if (!isOpen) return null;

  const solvedCount = puzzles.filter((p) => outcomes[p.id] === 'solved').length;
  const assistedCount = puzzles.filter((p) => outcomes[p.id] === 'assisted').length;
  const accuracy = Math.round((solvedCount / puzzles.length) * 100);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#262421] border border-white/15 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-lg bg-[#81b64c]/20 border border-[#81b64c]/40 flex items-center justify-center text-[#95cb5e]">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#f5f4f1]">ملخص التحدي</h3>
              <p className="text-xs text-[#a8a49e]">تقييم أدائك في {puzzles.length} لغز شطرنج</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[#a8a49e] hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-[#1e1c1a] rounded-lg p-3 border border-white/5">
            <div className="font-mono text-2xl font-bold text-[#81b64c] tabular-nums">
              {solvedCount}/{puzzles.length}
            </div>
            <div className="text-xs text-[#a8a49e] mt-1">تم حلها بنجاح</div>
          </div>
          <div className="bg-[#1e1c1a] rounded-lg p-3 border border-white/5">
            <div className="font-mono text-2xl font-bold text-[#f5f4f1] tabular-nums">
              {accuracy}%
            </div>
            <div className="text-xs text-[#a8a49e] mt-1">نسبة الدقة</div>
          </div>
          <div className="bg-[#1e1c1a] rounded-lg p-3 border border-white/5">
            <div className="font-mono text-2xl font-bold text-[#f5a623] tabular-nums">
              {bestStreak}
            </div>
            <div className="text-xs text-[#a8a49e] mt-1">أطول سلسلة</div>
          </div>
        </div>

        <div className="text-xs text-[#c4c0b9] bg-[#1e1c1a] rounded-md px-3.5 py-2.5 border border-white/5 flex items-center gap-2">
          <Award className="w-4 h-4 text-[#81b64c] shrink-0" />
          <span>
            {solvedCount === puzzles.length
              ? `أداء أستاذ كبير! أتممت جميع الألغاز (${puzzles.length}/${puzzles.length}) دون كشف أي حل.`
              : assistedCount > 0
                ? `تم كشف الحل في ${assistedCount} لغز — يمكنك إعادة المحاولة في أي وقت لتحقيق ${puzzles.length}/${puzzles.length}.`
                : 'واصل التحدي! اختبر نفسك حتى تُنهي جميع الألغاز كاملة.'}
          </span>
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={onRestartAll}
            className="flex-1 whitespace-nowrap px-4 py-2.5 rounded-md bg-[#81b64c] hover:bg-[#91c45c] text-white font-bold text-sm shadow-[0_3px_0_#537c2d] cursor-pointer flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>إعادة التحدي من البداية</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="whitespace-nowrap px-4 py-2.5 rounded-md bg-[#383531] hover:bg-[#45423d] text-[#eae7e1] font-semibold text-sm border border-white/10 cursor-pointer"
          >
            متابعة
          </button>
        </div>
      </div>
    </div>
  );
};
