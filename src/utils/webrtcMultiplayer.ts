import Peer, { DataConnection } from 'peerjs';
import { Chess } from 'chess.js';
import { PUZZLES } from '../data/puzzles';
import type { ChessPuzzle, SolutionStep, SolutionTree } from '../data/puzzles';
import type {
  ClientToServerMessage,
  MaxPlayersOption,
  PlayerBoardState,
  RoomPlayerView,
  RoomPublicState,
  RoomStatus,
  RoundsOption,
  ServerToClientMessage,
} from '../types/multiplayer';

const ROUND_DURATION_MS = 60_000;
const COUNTDOWN_SECONDS = 3;
const ROUND_INTERMISSION_MS = 4_500;
const CONNECT_TIMEOUT_MS = 12_000;
const ROOM_ID_PREFIX = 'barden-chess-';
const PLAYER_COLORS = ['#81b64c', '#389feb', '#f5a623', '#e05666'];

const PEER_ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
];

export type P2PConnectionStatus =
  | 'idle'
  | 'connecting_signaling'
  | 'ready'
  | 'connecting_peer'
  | 'connected'
  | 'error';

interface HostPlayer {
  id: string;
  name: string;
  avatarColor: string;
  isHost: boolean;
  connected: boolean;
  conn: DataConnection | null;
  score: number;
  solvedCount: number;
  currentFen: string;
  currentNode: SolutionTree | undefined;
  moveHistory: string[];
  lastMove: { from: string; to: string } | null;
  roundProgress: number;
  roundSolved: boolean;
  roundRank: number | null;
  roundSolveTimeMs: number | null;
  roundPointsEarned: number;
  roundMistakes: number;
}

interface HostRoomState {
  code: string;
  status: RoomStatus;
  maxPlayers: MaxPlayersOption;
  totalRounds: RoundsOption;
  puzzleOrder: ChessPuzzle[];
  currentRound: number;
  countdownSeconds: number;
  roundStartedAt: number | null;
  roundEndsAt: number | null;
  players: Map<string, HostPlayer>;
  solveOrderCount: number;
  timer: number | null;
  countdownInterval: number | null;
}

export interface P2PRoomCallbacks {
  onStatusChange: (status: P2PConnectionStatus) => void;
  onMessage: (msg: ServerToClientMessage) => void;
}

function sanitizeName(raw: unknown): string {
  if (typeof raw !== 'string') return 'لاعب';
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 22);
  return cleaned.length > 0 ? cleaned : 'لاعب';
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

function pickPuzzlesForMatch(count: RoundsOption): ChessPuzzle[] {
  const copy = [...PUZZLES];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function getPlayerMoveTotal(puzzle: ChessPuzzle): number {
  return Math.ceil(puzzle.mainLine.length / 2);
}

function normalizeSan(san: string): string {
  return san.replace(/[+#!?]+$/g, '');
}

function matchSolutionStep(
  tree: SolutionTree | undefined,
  san: string
): { key: string; step: SolutionStep } | null {
  if (!tree) return null;
  if (tree[san]) return { key: san, step: tree[san] };
  const clean = normalizeSan(san);
  for (const [k, step] of Object.entries(tree)) {
    if (normalizeSan(k) === clean) {
      return { key: k, step };
    }
  }
  return null;
}

function calculateRoundPoints(
  rank: number,
  solveTimeMs: number,
  mistakes: number
): number {
  const baseByRank: Record<number, number> = {
    1: 100,
    2: 70,
    3: 50,
    4: 35,
  };
  const maxBonusByRank: Record<number, number> = {
    1: 50,
    2: 35,
    3: 20,
    4: 10,
  };
  const base = baseByRank[rank] ?? 30;
  const remainingRatio = Math.max(
    0,
    Math.min(1, (ROUND_DURATION_MS - solveTimeMs) / ROUND_DURATION_MS)
  );
  const speedBonus = Math.round((maxBonusByRank[rank] ?? 10) * remainingRatio);
  const accuracyBonus = mistakes === 0 ? 20 : 0;
  return base + speedBonus + accuracyBonus;
}

function parseIncomingPayload<T>(raw: unknown): T | null {
  if (!raw) return null;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as T) : null;
    } catch {
      return null;
    }
  }
  if (typeof raw === 'object') {
    return raw as T;
  }
  return null;
}

function createPeerOptions() {
  return {
    debug: 0,
    config: {
      iceServers: PEER_ICE_SERVERS,
    },
  };
}

export class P2PRoomClient {
  private callbacks: P2PRoomCallbacks;
  private role: 'none' | 'host' | 'guest' = 'none';
  private peer: Peer | null = null;
  private guestConn: DataConnection | null = null;
  private hostRoom: HostRoomState | null = null;
  private hostPlayerId: string | null = null;
  private connToPlayerId = new Map<DataConnection, string>();
  private connectTimeoutTimer: number | null = null;
  private pingInterval: number | null = null;
  private destroyed = false;

  constructor(callbacks: P2PRoomCallbacks) {
    this.callbacks = callbacks;
  }

  public isHost(): boolean {
    return this.role === 'host';
  }

  public createHostRoom(params: {
    playerId: string;
    playerName: string;
    maxPlayers: MaxPlayersOption;
    totalRounds: RoundsOption;
  }): void {
    this.teardownActiveSession();
    this.destroyed = false;
    this.role = 'host';
    this.hostPlayerId = params.playerId;
    this.callbacks.onStatusChange('connecting_signaling');

    this.tryOpenHostPeer(params, 0);
  }

  private tryOpenHostPeer(
    params: {
      playerId: string;
      playerName: string;
      maxPlayers: MaxPlayersOption;
      totalRounds: RoundsOption;
    },
    attempt: number
  ): void {
    if (this.destroyed || this.role !== 'host') return;

    const code = generateRoomCode();
    const peerId = `${ROOM_ID_PREFIX}${code}`;
    const peer = new Peer(peerId, createPeerOptions());
    this.peer = peer;

    let opened = false;
    const timeoutId = window.setTimeout(() => {
      if (!opened && !this.destroyed) {
        peer.destroy();
        this.callbacks.onStatusChange('error');
        this.callbacks.onMessage({
          type: 'room:error',
          code: 'SIGNALING_TIMEOUT',
          messageAr: 'تعذر الوصول لخادم الربط المجاني (PeerJS). تأكد من اتصال الإنترنت وأعد المحاولة.',
        });
      }
    }, CONNECT_TIMEOUT_MS);

    peer.on('open', () => {
      if (this.destroyed || this.peer !== peer) return;
      opened = true;
      window.clearTimeout(timeoutId);

      const hostPlayer: HostPlayer = {
        id: params.playerId,
        name: sanitizeName(params.playerName),
        avatarColor: PLAYER_COLORS[0],
        isHost: true,
        connected: true,
        conn: null,
        score: 0,
        solvedCount: 0,
        currentFen: '',
        currentNode: undefined,
        moveHistory: [],
        lastMove: null,
        roundProgress: 0,
        roundSolved: false,
        roundRank: null,
        roundSolveTimeMs: null,
        roundPointsEarned: 0,
        roundMistakes: 0,
      };

      this.hostRoom = {
        code,
        status: 'LOBBY',
        maxPlayers: params.maxPlayers,
        totalRounds: params.totalRounds,
        puzzleOrder: pickPuzzlesForMatch(params.totalRounds),
        currentRound: 0,
        countdownSeconds: COUNTDOWN_SECONDS,
        roundStartedAt: null,
        roundEndsAt: null,
        players: new Map([[hostPlayer.id, hostPlayer]]),
        solveOrderCount: 0,
        timer: null,
        countdownInterval: null,
      };

      this.callbacks.onStatusChange('connected');
      this.callbacks.onMessage({
        type: 'room:state',
        room: this.serializeRoomState(this.hostRoom),
        board: null,
      });
    });

    peer.on('connection', (conn) => {
      if (this.destroyed || this.role !== 'host' || !this.hostRoom) {
        conn.close();
        return;
      }
      this.setupHostGuestConnection(conn);
    });

    peer.on('disconnected', () => {
      if (!this.destroyed && this.peer === peer && !peer.destroyed) {
        try {
          peer.reconnect();
        } catch {
          // Ignore signaling reconnect errors while direct DataChannels remain alive
        }
      }
    });

    peer.on('error', (err) => {
      if (this.destroyed || this.peer !== peer) return;
      window.clearTimeout(timeoutId);

      if (!opened && err.type === 'unavailable-id' && attempt < 3) {
        peer.destroy();
        this.tryOpenHostPeer(params, attempt + 1);
        return;
      }

      if (!opened) {
        this.callbacks.onStatusChange('error');
        this.callbacks.onMessage({
          type: 'room:error',
          code: String(err.type || 'PEER_ERROR'),
          messageAr: 'تعذر إنشاء غرفة P2P حالياً. تأكد من اتصالك بالإنترنت وحاول مجدداً.',
        });
      }
    });
  }

  public joinGuestRoom(params: {
    roomCode: string;
    playerId: string;
    playerName: string;
    isReconnect?: boolean;
  }): void {
    const cleanCode = params.roomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleanCode.length < 4) {
      this.callbacks.onMessage({
        type: 'room:error',
        code: 'INVALID_CODE',
        messageAr: 'أدخل كود الغرفة الصحيح.',
      });
      return;
    }

    this.teardownActiveSession();
    this.destroyed = false;
    this.role = 'guest';
    this.callbacks.onStatusChange('connecting_signaling');

    const peer = new Peer(createPeerOptions());
    this.peer = peer;

    this.connectTimeoutTimer = window.setTimeout(() => {
      if (!this.destroyed && this.peer === peer) {
        this.teardownActiveSession();
        this.callbacks.onStatusChange('error');
        this.callbacks.onMessage({
          type: 'room:error',
          code: 'P2P_TIMEOUT',
          messageAr:
            'انتهت مهلة الاتصال المباشر بالمضيف. تأكد من الكود أو أن المضيف ما زال فاتحاً للغرفة (أو جرّب شبكة أخرى).',
        });
      }
    }, CONNECT_TIMEOUT_MS);

    peer.on('open', () => {
      if (this.destroyed || this.peer !== peer) return;
      this.callbacks.onStatusChange('connecting_peer');

      const conn = peer.connect(`${ROOM_ID_PREFIX}${cleanCode}`, {
        reliable: true,
        serialization: 'json',
      });
      this.guestConn = conn;

      conn.on('open', () => {
        if (this.destroyed || this.guestConn !== conn) return;
        if (this.connectTimeoutTimer) {
          window.clearTimeout(this.connectTimeoutTimer);
          this.connectTimeoutTimer = null;
        }
        this.callbacks.onStatusChange('connected');

        const joinMsg: ClientToServerMessage = params.isReconnect
          ? {
              type: 'room:reconnect',
              roomCode: cleanCode,
              playerId: params.playerId,
            }
          : {
              type: 'room:join',
              roomCode: cleanCode,
              playerId: params.playerId,
              playerName: params.playerName,
            };
        conn.send(joinMsg);

        this.pingInterval = window.setInterval(() => {
          if (conn.open) {
            conn.send({ type: 'ping' } satisfies ClientToServerMessage);
          }
        }, 12_000);
      });

      conn.on('data', (raw) => {
        if (this.destroyed || this.guestConn !== conn) return;
        const msg = parseIncomingPayload<ServerToClientMessage>(raw);
        if (!msg || typeof msg.type !== 'string') return;
        if (msg.type === 'pong') return;
        this.callbacks.onMessage(msg);
      });

      conn.on('close', () => {
        if (this.destroyed || this.guestConn !== conn) return;
        this.teardownActiveSession();
        this.callbacks.onStatusChange('error');
        this.callbacks.onMessage({
          type: 'room:error',
          code: 'HOST_DISCONNECTED',
          messageAr: 'انقطع الاتصال بغرفة المضيف.',
        });
      });

      conn.on('error', () => {
        if (this.destroyed || this.guestConn !== conn) return;
        this.teardownActiveSession();
        this.callbacks.onStatusChange('error');
        this.callbacks.onMessage({
          type: 'room:error',
          code: 'CONN_ERROR',
          messageAr: 'حدث خطأ في الاتصال المباشر مع المضيف.',
        });
      });
    });

    peer.on('error', (err) => {
      if (this.destroyed || this.peer !== peer) return;
      if (this.connectTimeoutTimer) {
        window.clearTimeout(this.connectTimeoutTimer);
        this.connectTimeoutTimer = null;
      }

      const errorType = String(err.type || '');
      let messageAr = 'تعذر الاتصال بالغرفة حالياً.';
      if (errorType === 'peer-unavailable') {
        messageAr = 'لم يتم العثور على غرفة نشطة بهذا الكود (ربما أغلق المضيف الصفحة).';
      } else if (errorType === 'webrtc' || errorType === 'network') {
        messageAr =
          'تعذر إنشاء اتصال WebRTC مباشر (قد يكون بسبب جدار حماية أو شبكة مقيدة).';
      }

      this.teardownActiveSession();
      this.callbacks.onStatusChange('error');
      this.callbacks.onMessage({
        type: 'room:error',
        code: errorType || 'PEER_ERROR',
        messageAr,
      });
    });
  }

  public sendAction(msg: ClientToServerMessage): boolean {
    if (this.role === 'host') {
      if (msg.type === 'room:leave') {
        this.leaveRoom();
        return true;
      }
      if (!this.hostRoom || !this.hostPlayerId) return false;
      this.handleHostMessage(this.hostPlayerId, null, msg);
      return true;
    }

    if (this.role === 'guest') {
      if (msg.type === 'room:leave') {
        if (this.guestConn && this.guestConn.open) {
          try {
            this.guestConn.send(msg);
          } catch {
            // Ignore send failure during leave
          }
        }
        this.leaveRoom();
        return true;
      }

      if (!this.guestConn || !this.guestConn.open) {
        this.callbacks.onMessage({
          type: 'room:error',
          code: 'NOT_CONNECTED',
          messageAr: 'لا يوجد اتصال نشط مع المضيف.',
        });
        return false;
      }
      this.guestConn.send(msg);
      return true;
    }

    return false;
  }

  public leaveRoom(): void {
    this.teardownActiveSession();
    this.callbacks.onStatusChange('idle');
    this.callbacks.onMessage({ type: 'room:left' });
  }

  public destroy(): void {
    this.destroyed = true;
    this.teardownActiveSession();
  }

  private teardownActiveSession(): void {
    if (this.connectTimeoutTimer) {
      window.clearTimeout(this.connectTimeoutTimer);
      this.connectTimeoutTimer = null;
    }
    if (this.pingInterval) {
      window.clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
    if (this.hostRoom) {
      this.clearRoomTimers(this.hostRoom);
      for (const p of this.hostRoom.players.values()) {
        if (p.conn) {
          try {
            p.conn.close();
          } catch {
            // Ignore close error
          }
        }
      }
      this.hostRoom = null;
    }
    this.connToPlayerId.clear();
    if (this.guestConn) {
      try {
        this.guestConn.close();
      } catch {
        // Ignore close error
      }
      this.guestConn = null;
    }
    if (this.peer) {
      try {
        this.peer.destroy();
      } catch {
        // Ignore peer destroy error
      }
      this.peer = null;
    }
    this.hostPlayerId = null;
    this.role = 'none';
  }

  // ---------------- Host Authoritative Engine ----------------

  private setupHostGuestConnection(conn: DataConnection): void {
    conn.on('data', (raw) => {
      if (this.destroyed || !this.hostRoom) return;
      const msg = parseIncomingPayload<ClientToServerMessage>(raw);
      if (!msg || typeof msg.type !== 'string') return;

      if (msg.type === 'ping') {
        this.sendToConn(conn, { type: 'pong' });
        return;
      }

      if (msg.type === 'room:join' || msg.type === 'room:reconnect') {
        this.handleHostJoinOrReconnect(conn, msg);
        return;
      }

      const mappedPlayerId = this.connToPlayerId.get(conn);
      if (!mappedPlayerId) return;

      if (msg.type === 'room:leave') {
        this.removeGuestPlayer(mappedPlayerId, conn);
        return;
      }

      this.handleHostMessage(mappedPlayerId, conn, msg);
    });

    conn.on('close', () => {
      const mappedPlayerId = this.connToPlayerId.get(conn);
      this.connToPlayerId.delete(conn);
      if (!mappedPlayerId || !this.hostRoom) return;
      const player = this.hostRoom.players.get(mappedPlayerId);
      if (player && player.conn === conn) {
        player.connected = false;
        player.conn = null;
        this.broadcastRoomState(this.hostRoom, false);
      }
    });
  }

  private handleHostJoinOrReconnect(
    conn: DataConnection,
    msg: Extract<ClientToServerMessage, { type: 'room:join' | 'room:reconnect' }>
  ): void {
    const room = this.hostRoom;
    if (!room) return;

    const code = typeof msg.roomCode === 'string' ? msg.roomCode.trim().toUpperCase() : '';
    const playerId = typeof msg.playerId === 'string' ? msg.playerId.trim().slice(0, 64) : '';
    if (!playerId || code !== room.code) {
      this.sendToConn(conn, {
        type: 'room:error',
        code: 'ROOM_NOT_FOUND',
        messageAr: 'كود الغرفة غير مطابق.',
      });
      return;
    }

    const existing = room.players.get(playerId);
    if (existing) {
      if (existing.isHost) {
        this.sendToConn(conn, {
          type: 'room:error',
          code: 'HOST_CONFLICT',
          messageAr: 'لا يمكن الانضمام بنفس معرف المضيف.',
        });
        return;
      }
      if (existing.conn && existing.conn !== conn) {
        this.connToPlayerId.delete(existing.conn);
        try {
          existing.conn.close();
        } catch {
          // Ignore stale connection close error
        }
      }
      if (msg.type === 'room:join') {
        existing.name = sanitizeName(msg.playerName);
      }
      existing.connected = true;
      existing.conn = conn;
      this.connToPlayerId.set(conn, existing.id);

      this.sendToConn(conn, {
        type: 'room:state',
        room: this.serializeRoomState(room),
        board: this.serializePlayerBoard(existing),
      });
      this.broadcastRoomState(room, false);
      return;
    }

    if (msg.type === 'room:reconnect') {
      this.sendToConn(conn, {
        type: 'room:error',
        code: 'PLAYER_NOT_IN_ROOM',
        messageAr: 'انتهت جلستك في هذه الغرفة.',
      });
      return;
    }

    if (room.players.size >= room.maxPlayers) {
      this.sendToConn(conn, {
        type: 'room:error',
        code: 'ROOM_FULL',
        messageAr: 'عذراً، الغرفة مكتملة العدد.',
      });
      return;
    }

    if (room.status !== 'LOBBY') {
      this.sendToConn(conn, {
        type: 'room:error',
        code: 'MATCH_IN_PROGRESS',
        messageAr: 'المباراة بدأت بالفعل في هذه الغرفة.',
      });
      return;
    }

    const colorIdx = room.players.size % PLAYER_COLORS.length;
    const newPlayer: HostPlayer = {
      id: playerId,
      name: sanitizeName(msg.playerName),
      avatarColor: PLAYER_COLORS[colorIdx],
      isHost: false,
      connected: true,
      conn,
      score: 0,
      solvedCount: 0,
      currentFen: '',
      currentNode: undefined,
      moveHistory: [],
      lastMove: null,
      roundProgress: 0,
      roundSolved: false,
      roundRank: null,
      roundSolveTimeMs: null,
      roundPointsEarned: 0,
      roundMistakes: 0,
    };

    room.players.set(newPlayer.id, newPlayer);
    this.connToPlayerId.set(conn, newPlayer.id);
    this.broadcastRoomState(room, false);
  }

  private removeGuestPlayer(playerId: string, conn: DataConnection): void {
    const room = this.hostRoom;
    if (!room) return;
    this.connToPlayerId.delete(conn);
    const player = room.players.get(playerId);
    if (!player || player.isHost) return;
    room.players.delete(playerId);
    this.sendToConn(conn, { type: 'room:left' });
    window.setTimeout(() => {
      try {
        conn.close();
      } catch {
        // Ignore close error
      }
    }, 100);
    this.broadcastRoomState(room, false);
  }

  private handleHostMessage(
    playerId: string,
    conn: DataConnection | null,
    msg: ClientToServerMessage
  ): void {
    const room = this.hostRoom;
    if (!room) return;
    const player = room.players.get(playerId);
    if (!player) return;

    if (msg.type === 'match:start') {
      if (!player.isHost || room.status !== 'LOBBY') return;
      if (room.players.size < 2) {
        this.sendToPlayer(player, {
          type: 'room:error',
          code: 'NEED_MORE_PLAYERS',
          messageAr: 'يجب انضمام لاعبين اثنين على الأقل لبدء التحدي.',
        });
        return;
      }
      this.startCountdown(room);
      return;
    }

    if (msg.type === 'match:restart') {
      if (!player.isHost || room.status !== 'MATCH_OVER') return;
      room.puzzleOrder = pickPuzzlesForMatch(room.totalRounds);
      room.currentRound = 0;
      for (const p of room.players.values()) {
        p.score = 0;
        p.solvedCount = 0;
        p.currentFen = '';
        p.currentNode = undefined;
        p.moveHistory = [];
        p.lastMove = null;
        p.roundProgress = 0;
        p.roundSolved = false;
        p.roundRank = null;
        p.roundSolveTimeMs = null;
        p.roundPointsEarned = 0;
        p.roundMistakes = 0;
      }
      this.startCountdown(room);
      return;
    }

    if (msg.type === 'puzzle:move') {
      if (room.status !== 'PLAYING_ROUND' || player.roundSolved) return;
      const puzzle = this.getCurrentPuzzle(room);
      if (!puzzle || !player.currentFen) return;

      const from = typeof msg.from === 'string' ? msg.from : '';
      const to = typeof msg.to === 'string' ? msg.to : '';
      const promotion =
        msg.promotion === 'q' ||
        msg.promotion === 'r' ||
        msg.promotion === 'b' ||
        msg.promotion === 'n'
          ? msg.promotion
          : 'q';

      const game = new Chess(player.currentFen);
      let moveResult;
      try {
        moveResult = game.move({ from, to, promotion });
      } catch {
        return;
      }
      if (!moveResult) return;

      const matched = matchSolutionStep(player.currentNode, moveResult.san);
      const isImmediateMate = Boolean(puzzle.acceptImmediateCheckmate && game.isCheckmate());

      if (!matched && !isImmediateMate) {
        player.roundMistakes += 1;
        this.sendToPlayer(player, {
          type: 'player:move_result',
          ok: false,
          finished: false,
          wrongReason: 'نقلة غير صحيحة — حاول البحث عن فكرة أقوى!',
        });
        this.broadcastRoomState(room, false);
        return;
      }

      const nextFen = game.fen();
      player.currentFen = nextFen;
      player.moveHistory = [...player.moveHistory, moveResult.san];
      player.lastMove = { from: moveResult.from, to: moveResult.to };
      player.roundProgress += 1;

      const step = matched?.step;
      const hasFollowUp = Boolean(step?.reply && step?.next);

      if (!hasFollowUp || isImmediateMate) {
        room.solveOrderCount += 1;
        const rank = room.solveOrderCount;
        const solveTimeMs = Math.max(200, Date.now() - (room.roundStartedAt ?? Date.now()));
        const earned = calculateRoundPoints(rank, solveTimeMs, player.roundMistakes);

        player.roundSolved = true;
        player.roundRank = rank;
        player.roundSolveTimeMs = solveTimeMs;
        player.roundPointsEarned = earned;
        player.score += earned;
        player.solvedCount += 1;
        player.currentNode = undefined;

        this.sendToPlayer(player, {
          type: 'player:move_result',
          ok: true,
          finished: true,
          san: moveResult.san,
          from: moveResult.from,
          to: moveResult.to,
          nextFen,
          stepIndex: player.roundProgress,
          pointsEarned: earned,
          rank,
          solveTimeMs,
        });

        this.broadcastRoomState(room, false);

        const connectedPlayers = Array.from(room.players.values()).filter((p) => p.connected);
        if (connectedPlayers.length > 0 && connectedPlayers.every((p) => p.roundSolved)) {
          if (room.timer) {
            window.clearTimeout(room.timer);
            room.timer = null;
          }
          room.timer = window.setTimeout(() => {
            this.finishRound(room);
          }, 1500);
        }
        return;
      }

      const replyChess = new Chess(nextFen);
      const replyMove = replyChess.move(step!.reply!);
      if (!replyMove) return;

      const replyFen = replyChess.fen();
      player.currentFen = replyFen;
      player.currentNode = step!.next;
      player.moveHistory = [...player.moveHistory, replyMove.san];
      player.lastMove = { from: replyMove.from, to: replyMove.to };

      this.sendToPlayer(player, {
        type: 'player:move_result',
        ok: true,
        finished: false,
        san: moveResult.san,
        from: moveResult.from,
        to: moveResult.to,
        nextFen,
        replySan: replyMove.san,
        replyFrom: replyMove.from,
        replyTo: replyMove.to,
        replyFen,
        stepIndex: player.roundProgress,
      });

      this.broadcastRoomState(room, false);
    }

    void conn;
  }

  private getCurrentPuzzle(room: HostRoomState): ChessPuzzle | null {
    if (room.currentRound <= 0 || room.currentRound > room.puzzleOrder.length) {
      return null;
    }
    return room.puzzleOrder[room.currentRound - 1] ?? null;
  }

  private serializeRoomState(room: HostRoomState): RoomPublicState {
    const puzzle = this.getCurrentPuzzle(room);
    const roundTotalSteps = puzzle ? getPlayerMoveTotal(puzzle) : 0;
    const players: RoomPlayerView[] = Array.from(room.players.values()).map((p) => ({
      id: p.id,
      name: p.name,
      avatarColor: p.avatarColor,
      isHost: p.isHost,
      connected: p.connected,
      score: p.score,
      solvedCount: p.solvedCount,
      roundProgress: p.roundProgress,
      roundTotalSteps,
      roundSolved: p.roundSolved,
      roundRank: p.roundRank,
      roundSolveTimeMs: p.roundSolveTimeMs,
      roundPointsEarned: p.roundPointsEarned,
      roundMistakes: p.roundMistakes,
    }));

    return {
      code: room.code,
      status: room.status,
      maxPlayers: room.maxPlayers,
      totalRounds: room.totalRounds,
      currentRound: room.currentRound,
      puzzleId: puzzle ? puzzle.id : null,
      countdownSeconds: room.countdownSeconds,
      roundEndsAt: room.roundEndsAt,
      serverNow: Date.now(),
      players,
    };
  }

  private serializePlayerBoard(player: HostPlayer): PlayerBoardState | null {
    if (!player.currentFen) return null;
    return {
      fen: player.currentFen,
      stepIndex: player.roundProgress,
      moveHistory: player.moveHistory,
      lastMove: player.lastMove,
      finished: player.roundSolved,
    };
  }

  private sendToConn(conn: DataConnection | null, payload: ServerToClientMessage): void {
    if (!conn || !conn.open) return;
    try {
      conn.send(payload);
    } catch {
      // Ignore send failure
    }
  }

  private sendToPlayer(player: HostPlayer, payload: ServerToClientMessage): void {
    if (player.isHost) {
      this.callbacks.onMessage(payload);
      return;
    }
    if (player.connected && player.conn) {
      this.sendToConn(player.conn, payload);
    }
  }

  private broadcastRoomState(room: HostRoomState, includeBoards: boolean): void {
    const state = this.serializeRoomState(room);
    for (const player of room.players.values()) {
      this.sendToPlayer(player, {
        type: 'room:state',
        room: state,
        board: includeBoards ? this.serializePlayerBoard(player) : null,
      });
    }
  }

  private clearRoomTimers(room: HostRoomState): void {
    if (room.timer) {
      window.clearTimeout(room.timer);
      room.timer = null;
    }
    if (room.countdownInterval) {
      window.clearInterval(room.countdownInterval);
      room.countdownInterval = null;
    }
  }

  private startCountdown(room: HostRoomState): void {
    this.clearRoomTimers(room);
    room.status = 'COUNTDOWN';
    room.countdownSeconds = COUNTDOWN_SECONDS;
    this.broadcastRoomState(room, false);

    room.countdownInterval = window.setInterval(() => {
      if (this.destroyed || this.hostRoom !== room) {
        this.clearRoomTimers(room);
        return;
      }
      room.countdownSeconds -= 1;
      if (room.countdownSeconds <= 0) {
        this.clearRoomTimers(room);
        this.startRound(room, 1);
      } else {
        this.broadcastRoomState(room, false);
      }
    }, 1000);
  }

  private startRound(room: HostRoomState, roundNumber: number): void {
    this.clearRoomTimers(room);
    room.currentRound = roundNumber;
    const puzzle = this.getCurrentPuzzle(room);
    if (!puzzle) {
      room.status = 'MATCH_OVER';
      this.broadcastRoomState(room, false);
      return;
    }

    room.status = 'PLAYING_ROUND';
    room.solveOrderCount = 0;
    room.roundStartedAt = Date.now();
    room.roundEndsAt = room.roundStartedAt + ROUND_DURATION_MS;

    for (const player of room.players.values()) {
      player.currentFen = puzzle.fen;
      player.currentNode = puzzle.solutionTree;
      player.moveHistory = [];
      player.lastMove = null;
      player.roundProgress = 0;
      player.roundSolved = false;
      player.roundRank = null;
      player.roundSolveTimeMs = null;
      player.roundPointsEarned = 0;
      player.roundMistakes = 0;
    }

    this.broadcastRoomState(room, true);

    room.timer = window.setTimeout(() => {
      this.finishRound(room);
    }, ROUND_DURATION_MS);
  }

  private finishRound(room: HostRoomState): void {
    if (room.status !== 'PLAYING_ROUND') return;
    this.clearRoomTimers(room);

    if (room.currentRound >= room.totalRounds) {
      room.status = 'MATCH_OVER';
      room.roundEndsAt = null;
      this.broadcastRoomState(room, false);
      return;
    }

    room.status = 'ROUND_END';
    room.roundEndsAt = Date.now() + ROUND_INTERMISSION_MS;
    this.broadcastRoomState(room, false);

    room.timer = window.setTimeout(() => {
      this.startRound(room, room.currentRound + 1);
    }, ROUND_INTERMISSION_MS);
  }
}
