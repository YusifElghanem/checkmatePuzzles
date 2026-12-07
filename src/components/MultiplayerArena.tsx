import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Square } from 'chess.js';
import {
  Check,
  Clock,
  Copy,
  Crown,
  Loader2,
  LogOut,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  Wifi,
  X,
} from 'lucide-react';
import { BoardThemeKey, ChessBoard, SquareBadge } from './ChessBoard';
import { PUZZLES } from '../data/puzzles';
import type {
  ClientToServerMessage,
  MaxPlayersOption,
  PlayerBoardState,
  RoomPublicState,
  RoundsOption,
  ServerToClientMessage,
} from '../types/multiplayer';
import { soundEngine } from '../utils/sound';
import { P2PConnectionStatus, P2PRoomClient } from '../utils/webrtcMultiplayer';

const PLAYER_NAME_KEY = 'barden_mp_player_name';
const PLAYER_ID_KEY = 'barden_mp_player_id';

function getOrCreatePlayerId(): string {
  try {
    const existing = sessionStorage.getItem(PLAYER_ID_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `p_${Math.random().toString(36).slice(2)}_${Date.now()}`;
    sessionStorage.setItem(PLAYER_ID_KEY, generated);
    return generated;
  } catch {
    return `p_${Math.random().toString(36).slice(2)}_${Date.now()}`;
  }
}

function getInitialRoomCodeFromUrl(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    return (params.get('room') || '').trim().toUpperCase().slice(0, 6);
  } catch {
    return '';
  }
}

function setRoomUrlParam(code: string | null) {
  try {
    const url = new URL(window.location.href);
    if (code) {
      url.searchParams.set('room', code);
    } else {
      url.searchParams.delete('room');
    }
    window.history.replaceState({}, '', url.toString());
  } catch {
    // Ignore URL update errors
  }
}

interface MultiplayerArenaProps {
  boardTheme: BoardThemeKey;
}

export const MultiplayerArena: React.FC<MultiplayerArenaProps> = ({ boardTheme }) => {
  const playerId = useMemo(() => getOrCreatePlayerId(), []);
  const initialRoomFromUrl = useMemo(() => getInitialRoomCodeFromUrl(), []);

  const [playerName, setPlayerName] = useState<string>(() => {
    try {
      return localStorage.getItem(PLAYER_NAME_KEY) || '';
    } catch {
      return '';
    }
  });
  const [maxPlayers, setMaxPlayers] = useState<MaxPlayersOption>(2);
  const [totalRounds, setTotalRounds] = useState<RoundsOption>(5);
  const [joinCode, setJoinCode] = useState<string>(initialRoomFromUrl);

  const [p2pStatus, setP2pStatus] = useState<P2PConnectionStatus>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState<boolean>(false);

  const [room, setRoom] = useState<RoomPublicState | null>(null);
  const [boardState, setBoardState] = useState<PlayerBoardState | null>(null);
  const [orientation, setOrientation] = useState<'w' | 'b'>('w');
  const [badge, setBadge] = useState<SquareBadge | null>(null);
  const [shakeTrigger, setShakeTrigger] = useState<number>(0);
  const [moveFeedback, setMoveFeedback] = useState<string | null>(null);
  const [isAnimatingReply, setIsAnimatingReply] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(60);

  const p2pClientRef = useRef<P2PRoomClient | null>(null);
  const replyTimerRef = useRef<number | null>(null);
  const boardFenBeforeWrongRef = useRef<string | null>(null);
  const serverOffsetMsRef = useRef<number>(0);
  const activeDifficultyRef = useRef<string>('سهل');

  useEffect(() => {
    try {
      localStorage.setItem(PLAYER_NAME_KEY, playerName);
    } catch {
      // Ignore storage error
    }
  }, [playerName]);

  const handleServerMessage = useCallback((msg: ServerToClientMessage) => {
    if (msg.type === 'pong') return;

    if (msg.type === 'room:error') {
      setErrorMsg(msg.messageAr);
      return;
    }

    if (msg.type === 'room:left') {
      setRoom(null);
      setBoardState(null);
      setBadge(null);
      setMoveFeedback(null);
      setRoomUrlParam(null);
      return;
    }

    if (msg.type === 'room:state') {
      setErrorMsg(null);
      serverOffsetMsRef.current = msg.room.serverNow - Date.now();
      setRoom((prev) => {
        const isNewRound =
          prev?.currentRound !== msg.room.currentRound ||
          prev?.status !== msg.room.status;
        if (isNewRound && msg.room.status === 'PLAYING_ROUND') {
          setBadge(null);
          setMoveFeedback(null);
          setIsAnimatingReply(false);
          const puz = PUZZLES.find((p) => p.id === msg.room.puzzleId);
          if (puz) {
            setOrientation(puz.turn);
          }
        }
        return msg.room;
      });
      setRoomUrlParam(msg.room.code);
      if (msg.board) {
        setBoardState(msg.board);
        const puz = PUZZLES.find((p) => p.id === msg.room.puzzleId);
        if (puz) {
          setOrientation(puz.turn);
          activeDifficultyRef.current = puz.difficulty;
        }
      } else {
        const puz = PUZZLES.find((p) => p.id === msg.room.puzzleId);
        if (puz) {
          activeDifficultyRef.current = puz.difficulty;
        }
      }
      return;
    }

    if (msg.type === 'player:move_result') {
      if (!msg.ok) {
        soundEngine.playWrong();
        setShakeTrigger((s) => s + 1);
        setMoveFeedback(msg.wrongReason || 'نقلة غير صحيحة — حاول مرة أخرى!');
        if (boardFenBeforeWrongRef.current) {
          const restoreFen = boardFenBeforeWrongRef.current;
          setIsAnimatingReply(true);
          if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
          replyTimerRef.current = window.setTimeout(() => {
            setBoardState((prev) => (prev ? { ...prev, fen: restoreFen } : prev));
            setBadge(null);
            setIsAnimatingReply(false);
          }, 520);
        }
        return;
      }

      boardFenBeforeWrongRef.current = null;
      const san = msg.san || '';

      if (msg.finished) {
        if (
          activeDifficultyRef.current === 'صعب' ||
          activeDifficultyRef.current === 'أستاذ'
        ) {
          soundEngine.playHardSolved();
        } else {
          soundEngine.playSolved();
        }
        setBoardState((prev) =>
          prev && msg.nextFen && msg.from && msg.to
            ? {
                ...prev,
                fen: msg.nextFen,
                stepIndex: msg.stepIndex ?? prev.stepIndex + 1,
                moveHistory: [...prev.moveHistory, san],
                lastMove: { from: msg.from, to: msg.to },
                finished: true,
              }
            : prev
        );
        if (msg.to) {
          setBadge({ square: msg.to as Square, type: 'solved' });
        }
        const timeSec = ((msg.solveTimeMs ?? 0) / 1000).toFixed(1);
        setMoveFeedback(
          `أحسنت! المركز #${msg.rank ?? 1} في ${timeSec} ث (+${msg.pointsEarned ?? 0} نقطة)`
        );
        return;
      }

      if (san.includes('+') || san.includes('#')) {
        soundEngine.playCheck();
      } else if (san.includes('x')) {
        soundEngine.playCapture();
      } else {
        soundEngine.playMove();
      }

      setIsAnimatingReply(true);
      setMoveFeedback('نقلة ممتازة! واصل...');
      if (msg.to) {
        setBadge({ square: msg.to as Square, type: 'correct' });
      }

      setBoardState((prev) =>
        prev && msg.nextFen && msg.from && msg.to
          ? {
              ...prev,
              fen: msg.nextFen,
              stepIndex: msg.stepIndex ?? prev.stepIndex + 1,
              moveHistory: [...prev.moveHistory, san],
              lastMove: { from: msg.from, to: msg.to },
            }
          : prev
      );

      if (msg.replyFen && msg.replyFrom && msg.replyTo && msg.replySan) {
        if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
        replyTimerRef.current = window.setTimeout(() => {
          const rSan = msg.replySan!;
          if (rSan.includes('+') || rSan.includes('#')) {
            soundEngine.playCheck();
          } else if (rSan.includes('x')) {
            soundEngine.playCapture();
          } else {
            soundEngine.playMove();
          }
          setBoardState((prev) =>
            prev
              ? {
                  ...prev,
                  fen: msg.replyFen!,
                  moveHistory: [...prev.moveHistory, rSan],
                  lastMove: { from: msg.replyFrom!, to: msg.replyTo! },
                }
              : prev
          );
          setBadge(null);
          setIsAnimatingReply(false);
        }, 380);
      } else {
        setIsAnimatingReply(false);
      }
    }
  }, []);

  useEffect(() => {
    const client = new P2PRoomClient({
      onStatusChange: setP2pStatus,
      onMessage: handleServerMessage,
    });
    p2pClientRef.current = client;

    return () => {
      if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
      client.destroy();
      p2pClientRef.current = null;
    };
  }, [handleServerMessage]);

  const sendMsg = useCallback((msg: ClientToServerMessage) => {
    if (!p2pClientRef.current) return false;
    return p2pClientRef.current.sendAction(msg);
  }, []);

  // Countdown clock during active round
  useEffect(() => {
    if (!room || room.status !== 'PLAYING_ROUND' || !room.roundEndsAt) {
      return;
    }
    const updateClock = () => {
      const approxNow = Date.now() + serverOffsetMsRef.current;
      const remaining = Math.max(0, Math.ceil((room.roundEndsAt! - approxNow) / 1000));
      setSecondsLeft(remaining);
    };
    updateClock();
    const interval = window.setInterval(updateClock, 250);
    return () => window.clearInterval(interval);
  }, [room]);

  const activePuzzle = useMemo(
    () => (room?.puzzleId ? PUZZLES.find((p) => p.id === room.puzzleId) ?? null : null),
    [room?.puzzleId]
  );

  const me = useMemo(
    () => room?.players.find((p) => p.id === playerId) ?? null,
    [room?.players, playerId]
  );

  const sortedPlayers = useMemo(() => {
    if (!room) return [];
    return [...room.players].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.solvedCount - a.solvedCount;
    });
  }, [room]);

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    p2pClientRef.current?.createHostRoom({
      playerId,
      playerName: playerName.trim() || 'لاعب 1',
      maxPlayers,
      totalRounds,
    });
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanedCode = joinCode.trim().toUpperCase();
    if (cleanedCode.length < 4) {
      setErrorMsg('أدخل كود الغرفة الصحيح.');
      return;
    }
    p2pClientRef.current?.joinGuestRoom({
      roomCode: cleanedCode,
      playerId,
      playerName: playerName.trim() || 'لاعب',
    });
  };

  const handleCopyInvite = async () => {
    if (!room) return;
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('room', room.code);
      await navigator.clipboard.writeText(url.toString());
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 2000);
    } catch {
      // Fallback: copy code only
      try {
        await navigator.clipboard.writeText(room.code);
        setCopiedInvite(true);
        window.setTimeout(() => setCopiedInvite(false), 2000);
      } catch {
        // Ignore clipboard failure
      }
    }
  };

  const handleAttemptMove = (
    from: Square,
    to: Square,
    promotion?: 'q' | 'r' | 'b' | 'n'
  ) => {
    if (!room || !boardState || room.status !== 'PLAYING_ROUND' || boardState.finished || isAnimatingReply) {
      return;
    }
    boardFenBeforeWrongRef.current = boardState.fen;
    sendMsg({
      type: 'puzzle:move',
      from,
      to,
      promotion,
    });
  };

  const isConnecting =
    p2pStatus === 'connecting_signaling' || p2pStatus === 'connecting_peer';

  // Screen 1: Create / Join Room Portal
  if (!room) {
    return (
      <div className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-10 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#a8a49e]">
            <Wifi className="w-3.5 h-3.5 text-[#81b64c]" />
            <span>اتصال مباشر بين اللاعبين (P2P · بدون سيرفر)</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#f5f4f1]">
            تحدي الألغاز المباشر (2 إلى 4 لاعبين)
          </h2>
          <p className="text-sm text-[#c4c0b9] max-w-xl mx-auto">
            تواجه مع أصدقائك على نفس اللغز في الوقت الحقيقي — الأسرع والأدق في الحل يحصد أعلى نقاط!
          </p>
        </div>

        {errorMsg && (
          <div className="bg-[#ca3431]/20 border border-[#ca3431]/50 text-[#f9b5b3] rounded-lg px-4 py-3 text-sm font-semibold flex items-center justify-between">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="p-1 hover:bg-white/10 rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="bg-[#262421] border border-white/10 rounded-xl p-4 sm:p-5">
          <label className="block text-xs font-bold text-[#c4c0b9] mb-2">
            اسمك في التحدي
          </label>
          <input
            type="text"
            maxLength={22}
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="اكتب اسمك هنا (مثال: يوسف)"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#1c1b19] border border-white/15 text-[#f5f4f1] placeholder:text-[#706c66] text-sm font-semibold focus:outline-none focus:border-[#81b64c]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Create Room Card */}
          <form
            onSubmit={handleCreateRoom}
            className="bg-[#262421] border border-white/10 rounded-xl p-5 flex flex-col justify-between space-y-5 shadow-lg"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#81b64c]/20 border border-[#81b64c]/40 flex items-center justify-center text-[#95cb5e]">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#f5f4f1]">إنشاء غرفة جديدة</h3>
                  <p className="text-xs text-[#a8a49e]">اختر عدد اللاعبين وعدد الجولات</p>
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#c4c0b9] mb-2">
                  سعة الغرفة
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {([2, 3, 4] as MaxPlayersOption[]).map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setMaxPlayers(count)}
                      className={`py-2.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                        maxPlayers === count
                          ? 'bg-[#81b64c]/25 border-[#81b64c] text-[#d6f5b4]'
                          : 'bg-[#1c1b19] border-white/10 text-[#b7b3ac] hover:bg-[#302e2b]'
                      }`}
                    >
                      {count} لاعبين
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#c4c0b9] mb-2">
                  عدد الألغاز
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {([3, 5, 10] as RoundsOption[]).map((rounds) => (
                    <button
                      key={rounds}
                      type="button"
                      onClick={() => setTotalRounds(rounds)}
                      className={`py-2.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                        totalRounds === rounds
                          ? 'bg-[#81b64c]/25 border-[#81b64c] text-[#d6f5b4]'
                          : 'bg-[#1c1b19] border-white/10 text-[#b7b3ac] hover:bg-[#302e2b]'
                      }`}
                    >
                      {rounds} ألغاز
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isConnecting}
              className="w-full whitespace-nowrap px-4 py-3 rounded-lg bg-[#81b64c] hover:bg-[#91c45c] disabled:opacity-50 text-white font-bold text-sm shadow-[0_3px_0_#537c2d] cursor-pointer flex items-center justify-center gap-2"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري فتح الغرفة...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>إنشاء غرفة الآن</span>
                </>
              )}
            </button>
          </form>

          {/* Join Room Card */}
          <form
            onSubmit={handleJoinRoom}
            className="bg-[#262421] border border-white/10 rounded-xl p-5 flex flex-col justify-between space-y-5 shadow-lg"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#389feb]/20 border border-[#389feb]/40 flex items-center justify-center text-[#5cb3f5]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#f5f4f1]">الانضمام لغرفة صديق</h3>
                  <p className="text-xs text-[#a8a49e]">أدخل كود الغرفة المكون من 6 أحرف</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#c4c0b9] mb-2">
                  كود الغرفة
                </label>
                <input
                  type="text"
                  maxLength={6}
                  dir="ltr"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="EX: K7M9P2"
                  className="w-full px-4 py-3 rounded-lg bg-[#1c1b19] border border-white/15 text-[#f5f4f1] placeholder:text-[#65615b] font-mono text-lg font-bold tracking-[0.25em] text-center uppercase focus:outline-none focus:border-[#389feb]"
                />
              </div>

              <p className="text-xs text-[#a8a49e] leading-relaxed">
                {initialRoomFromUrl
                  ? 'تم تعبئة كود الغرفة من رابط الدعوة تلقائياً — اكتب اسمك واضغط دخول الغرفة.'
                  : 'بمجرد دخولك، ستشاهد قائمة اللاعبين المتصلين في الغرفة وتبدأون التحدي معاً في اللحظة نفسها.'}
              </p>
            </div>

            <button
              type="submit"
              disabled={isConnecting || joinCode.trim().length < 4}
              className="w-full whitespace-nowrap px-4 py-3 rounded-lg bg-[#383531] hover:bg-[#46423d] disabled:opacity-45 text-[#f5f4f1] font-bold text-sm border border-white/15 cursor-pointer flex items-center justify-center gap-2"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري الاتصال بالمضيف...</span>
                </>
              ) : (
                <span>دخول الغرفة</span>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Screen 2: Room Waiting Lobby
  if (room.status === 'LOBBY') {
    const emptySlots = Math.max(0, room.maxPlayers - room.players.length);
    return (
      <div className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 sm:py-10 space-y-5">
        {errorMsg && (
          <div className="bg-[#ca3431]/20 border border-[#ca3431]/50 text-[#f9b5b3] rounded-lg px-4 py-2.5 text-sm font-semibold">
            {errorMsg}
          </div>
        )}

        <div className="bg-[#262421] border border-white/10 rounded-xl p-5 sm:p-6 shadow-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <p className="text-xs font-semibold text-[#a8a49e]">
                غرفة تحدي · {room.maxPlayers} لاعبين · {room.totalRounds} جولات
              </p>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-sm text-[#c4c0b9]">كود الغرفة:</span>
                <span
                  dir="ltr"
                  className="font-mono text-2xl font-extrabold tracking-[0.2em] text-[#81b64c]"
                >
                  {room.code}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyInvite}
                className="whitespace-nowrap px-3.5 py-2 rounded-lg bg-[#383531] hover:bg-[#46423d] border border-white/10 text-xs font-bold text-[#f5f4f1] flex items-center gap-1.5 cursor-pointer"
              >
                {copiedInvite ? (
                  <>
                    <Check className="w-4 h-4 text-[#81b64c]" />
                    <span>تم نسخ رابط الدعوة</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#81b64c]" />
                    <span>نسخ رابط الدعوة</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => sendMsg({ type: 'room:leave' })}
                className="whitespace-nowrap px-3 py-2 rounded-lg bg-[#2f2c29] hover:bg-[#ca3431]/25 border border-white/10 text-xs font-semibold text-[#d4d1cb] flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>خروج</span>
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#a8a49e]">
              <span>اللاعبون في الغرفة</span>
              <span className="font-mono tabular-nums">
                {room.players.length} / {room.maxPlayers}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {room.players.map((p) => (
                <div
                  key={p.id}
                  className={`rounded-lg p-3.5 border flex items-center justify-between ${
                    p.id === playerId
                      ? 'bg-[#32302c] border-[#81b64c]/60'
                      : 'bg-[#1e1c1a] border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      style={{ backgroundColor: p.avatarColor }}
                      className="w-9 h-9 rounded-md flex items-center justify-center text-white font-bold text-sm shrink-0"
                    >
                      {p.name.slice(0, 1)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 font-bold text-sm text-[#f5f4f1] truncate">
                        <span className="truncate">{p.name}</span>
                        {p.isHost && <Crown className="w-3.5 h-3.5 text-[#f5a623] shrink-0" />}
                      </div>
                      <div className="text-[11px] text-[#81b64c] font-semibold">
                        {p.id === playerId ? 'أنت · متصل' : p.connected ? 'متصل وجاهز' : 'إعادة اتصال...'}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {Array.from({ length: emptySlots }).map((_, idx) => (
                <div
                  key={`empty-${idx}`}
                  className="rounded-lg p-3.5 border border-dashed border-white/15 bg-[#1b1917]/60 flex items-center gap-3 text-[#77736d]"
                >
                  <div className="w-9 h-9 rounded-md bg-white/5 flex items-center justify-center text-xs">
                    ?
                  </div>
                  <span className="text-xs font-semibold">في انتظار انضمام لاعب...</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 space-y-2.5">
            {me?.isHost ? (
              <>
                <button
                  type="button"
                  disabled={room.players.length < 2}
                  onClick={() => sendMsg({ type: 'match:start' })}
                  className="w-full whitespace-nowrap px-5 py-3 rounded-lg bg-[#81b64c] hover:bg-[#91c45c] disabled:opacity-45 text-white font-bold text-sm shadow-[0_3px_0_#537c2d] cursor-pointer flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {room.players.length < 2
                      ? 'بانتظار انضمام لاعب ثانٍ على الأقل...'
                      : `ابدأ التحدي الآن (${room.players.length} لاعبين)`}
                  </span>
                </button>
                <p className="text-[11px] text-center text-[#9e9a93]">
                  بصفتك المضيف: إبقاء هذه الصفحة مفتوحة يحافظ على استمرار الغرفة لجميع اللاعبين
                </p>
              </>
            ) : (
              <div className="text-center py-3 rounded-lg bg-[#1e1c1a] border border-white/10 text-sm font-semibold text-[#c4c0b9]">
                بانتظار قيام المضيف ببدء المباراة...
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Screen 3: Match Over Podium
  if (room.status === 'MATCH_OVER') {
    const winner = sortedPlayers[0];
    return (
      <div className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 sm:py-10 space-y-5">
        <div className="bg-[#262421] border border-white/15 rounded-xl p-6 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-xl bg-[#f5a623]/20 border border-[#f5a623]/40 flex items-center justify-center text-[#f5a623]">
              <Trophy className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-extrabold text-[#f5f4f1]">
              انتهى التحدي! الفائز: {winner?.name}
            </h2>
            <p className="text-xs text-[#a8a49e]">
              النتائج النهائية للغرفة {room.code} بعد {room.totalRounds} جولات
            </p>
          </div>

          <div className="space-y-2.5">
            {sortedPlayers.map((p, idx) => (
              <div
                key={p.id}
                className={`rounded-lg px-4 py-3 border flex items-center justify-between ${
                  idx === 0
                    ? 'bg-[#81b64c]/18 border-[#81b64c]/50'
                    : 'bg-[#1e1c1a] border-white/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-lg font-extrabold w-7 text-center text-[#f5a623] tabular-nums">
                    #{idx + 1}
                  </span>
                  <div
                    style={{ backgroundColor: p.avatarColor }}
                    className="w-9 h-9 rounded-md flex items-center justify-center text-white font-bold text-sm"
                  >
                    {p.name.slice(0, 1)}
                  </div>
                  <div>
                    <div className="font-bold text-sm text-[#f5f4f1] flex items-center gap-1.5">
                      <span>{p.name}</span>
                      {p.id === playerId && (
                        <span className="text-[11px] text-[#95cb5e]">(أنت)</span>
                      )}
                    </div>
                    <div className="text-xs text-[#a8a49e] tabular-nums">
                      حل {p.solvedCount} من {room.totalRounds} ألغاز
                    </div>
                  </div>
                </div>
                <div className="text-left font-mono tabular-nums">
                  <div className="text-lg font-extrabold text-[#81b64c]">{p.score}</div>
                  <div className="text-[10px] text-[#a8a49e]">نقطة</div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            {me?.isHost ? (
              <button
                type="button"
                onClick={() => sendMsg({ type: 'match:restart' })}
                className="flex-1 whitespace-nowrap px-4 py-3 rounded-lg bg-[#81b64c] hover:bg-[#91c45c] text-white font-bold text-sm shadow-[0_3px_0_#537c2d] cursor-pointer flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>مباراة جديدة</span>
              </button>
            ) : (
              <div className="flex-1 text-center py-3 rounded-lg bg-[#1e1c1a] border border-white/10 text-xs font-semibold text-[#c4c0b9]">
                بانتظار المضيف لبدء مباراة جديدة...
              </div>
            )}
            <button
              type="button"
              onClick={() => sendMsg({ type: 'room:leave' })}
              className="whitespace-nowrap px-4 py-3 rounded-lg bg-[#383531] hover:bg-[#46423d] text-[#eae7e1] font-semibold text-sm border border-white/10 cursor-pointer flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              <span>مغادرة</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Screen 4: Countdown or Active Puzzle Race
  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-5 items-start">
      {/* Board Column */}
      <section className="flex flex-col items-center w-full">
        <div className="w-full max-w-[min(86vw,640px)] lg:max-w-[min(74vh,640px)] space-y-2.5">
          {/* Race Header */}
          <div className="flex items-center justify-between bg-[#262421] border border-white/10 rounded-lg px-3.5 py-2">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold">
              <span className="font-mono text-[#81b64c] tabular-nums">
                جولة {Math.max(1, room.currentRound)}/{room.totalRounds}
              </span>
              <span className="text-white/25">·</span>
              <span className="text-[#eae7e1] truncate max-w-[180px] sm:max-w-xs">
                {activePuzzle ? activePuzzle.titleAr : 'استعد للجولة...'}
              </span>
            </div>

            <div
              className={`flex items-center gap-1.5 font-mono text-sm font-bold tabular-nums px-2.5 py-0.5 rounded-md ${
                secondsLeft <= 10 && room.status === 'PLAYING_ROUND'
                  ? 'bg-[#ca3431]/25 text-[#ff8b88]'
                  : 'bg-[#1c1b19] text-[#eae7e1]'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-[#81b64c]" />
              <span dir="ltr">{secondsLeft}s</span>
            </div>
          </div>

          {/* Chessboard Container with Countdown / Round Intermission Overlay */}
          <div className="relative">
            <ChessBoard
              fen={boardState?.fen || activePuzzle?.fen || PUZZLES[0].fen}
              orientation={orientation}
              interactive={
                room.status === 'PLAYING_ROUND' &&
                !boardState?.finished &&
                !isAnimatingReply
              }
              playerColor={activePuzzle?.turn ?? 'w'}
              theme={boardTheme}
              lastMove={
                boardState?.lastMove
                  ? {
                      from: boardState.lastMove.from as Square,
                      to: boardState.lastMove.to as Square,
                    }
                  : null
              }
              hintSquares={null}
              badge={badge}
              shakeTrigger={shakeTrigger}
              onAttemptMove={handleAttemptMove}
            />

            {room.status === 'COUNTDOWN' && (
              <div className="absolute inset-0 bg-black/70 backdrop-blur-xs rounded-md z-30 flex flex-col items-center justify-center gap-2 text-center p-4">
                <span className="text-sm font-bold text-[#c4c0b9]">
                  يبدأ سباق الألغاز خلال
                </span>
                <span className="font-mono text-6xl font-extrabold text-[#81b64c] tabular-nums">
                  {room.countdownSeconds}
                </span>
              </div>
            )}

            {room.status === 'ROUND_END' && (
              <div className="absolute inset-0 bg-black/72 backdrop-blur-xs rounded-md z-30 flex flex-col items-center justify-center gap-3 text-center p-5">
                <Sparkles className="w-8 h-8 text-[#f5a623]" />
                <h3 className="text-xl font-extrabold text-white">
                  انتهت الجولة {room.currentRound}!
                </h3>
                <p className="text-xs text-[#d4d1cb]">
                  تبدأ الجولة التالية تلقائياً خلال لحظات...
                </p>
              </div>
            )}
          </div>

          {/* Bottom Live Feedback Bar */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2 text-xs font-bold">
              <span
                className={`w-6 h-6 rounded-sm flex items-center justify-center border ${
                  activePuzzle?.turn === 'w'
                    ? 'bg-[#f1efe9] text-[#262421] border-black/25'
                    : 'bg-[#1c1b19] text-white border-white/20'
                }`}
              >
                {activePuzzle?.turn === 'w' ? '♔' : '♚'}
              </span>
              <span className="text-[#eae7e1]">
                {activePuzzle?.turn === 'w' ? 'دور الأبيض للعب' : 'دور الأسود للعب'}
              </span>
            </div>

            {moveFeedback && (
              <span
                className={`text-xs font-bold ${
                  boardState?.finished
                    ? 'text-[#95cb5e]'
                    : moveFeedback.includes('غير صحيحة')
                      ? 'text-[#f68684]'
                      : 'text-[#d4d1cb]'
                }`}
              >
                {moveFeedback}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Right Column: Live Race Leaderboard */}
      <aside className="bg-[#262421] rounded-lg border border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.4)] overflow-hidden flex flex-col">
        <div className="px-4 py-3 bg-[#1c1b19] border-b border-black/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#81b64c]" />
            <h3 className="font-bold text-sm text-[#f5f4f1]">
              ترتيب الغرفة ({room.players.length} لاعبين)
            </h3>
          </div>
          <span dir="ltr" className="font-mono text-xs font-bold text-[#a8a49e]">
            {room.code}
          </span>
        </div>

        <div className="p-4 space-y-2.5">
          {sortedPlayers.map((p, idx) => {
            const pct =
              p.roundTotalSteps > 0
                ? Math.min(100, Math.round((p.roundProgress / p.roundTotalSteps) * 100))
                : 0;

            return (
              <div
                key={p.id}
                className={`rounded-lg p-3 border transition-colors ${
                  p.id === playerId
                    ? 'bg-[#312f2b] border-[#81b64c]/60'
                    : 'bg-[#1e1c1a] border-white/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-xs font-bold text-[#a8a49e] w-4 tabular-nums">
                      #{idx + 1}
                    </span>
                    <div
                      style={{ backgroundColor: p.avatarColor }}
                      className="w-7 h-7 rounded-md flex items-center justify-center text-white font-bold text-xs shrink-0"
                    >
                      {p.name.slice(0, 1)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 text-xs font-bold text-[#f5f4f1] truncate">
                        <span className="truncate">{p.name}</span>
                        {p.id === playerId && (
                          <span className="text-[10px] text-[#95cb5e]">(أنت)</span>
                        )}
                      </div>
                      {!p.connected && (
                        <span className="text-[10px] text-[#f5a623]">منقطع</span>
                      )}
                    </div>
                  </div>

                  <div className="font-mono text-sm font-extrabold text-[#81b64c] tabular-nums shrink-0">
                    {p.score} <span className="text-[10px] font-sans text-[#a8a49e]">نقطة</span>
                  </div>
                </div>

                {/* Live Round Progress Bar */}
                <div className="mt-2.5 space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    {p.roundSolved ? (
                      <span className="text-[#95cb5e] font-bold flex items-center gap-1">
                        <Check className="w-3 h-3 stroke-[3]" />
                        المركز {p.roundRank} ·{' '}
                        {((p.roundSolveTimeMs ?? 0) / 1000).toFixed(1)} ث (+{p.roundPointsEarned})
                      </span>
                    ) : (
                      <span className="text-[#a8a49e] tabular-nums">
                        التقدم: {p.roundProgress}/{p.roundTotalSteps} نقلات
                        {p.roundMistakes > 0 ? ` · ${p.roundMistakes} خطأ` : ''}
                      </span>
                    )}
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-black/35 overflow-hidden">
                    <div
                      style={{ width: `${p.roundSolved ? 100 : pct}%` }}
                      className={`h-full rounded-full transition-all duration-200 ${
                        p.roundSolved ? 'bg-[#81b64c]' : 'bg-[#389feb]'
                      }`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-4 py-3 bg-[#1f1d1b] border-t border-white/10 flex items-center justify-between gap-2">
          <div className="text-[11px] text-[#a8a49e]">
            مكافأة السرعة + 20 نقطة بدون أخطاء
          </div>
          <button
            type="button"
            onClick={() => sendMsg({ type: 'room:leave' })}
            className="whitespace-nowrap px-2.5 py-1.5 rounded-md bg-[#34312d] hover:bg-[#ca3431]/25 text-xs font-semibold text-[#dcd9d2] border border-white/10 cursor-pointer flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>مغادرة</span>
          </button>
        </div>
      </aside>
    </main>
  );
};
