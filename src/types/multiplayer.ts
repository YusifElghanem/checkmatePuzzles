export type RoomStatus =
  | 'LOBBY'
  | 'COUNTDOWN'
  | 'PLAYING_ROUND'
  | 'ROUND_END'
  | 'MATCH_OVER';

export type MaxPlayersOption = 2 | 3 | 4;
export type RoundsOption = 3 | 5 | 10;

export interface RoomPlayerView {
  id: string;
  name: string;
  avatarColor: string;
  isHost: boolean;
  connected: boolean;
  score: number;
  solvedCount: number;
  roundProgress: number;
  roundTotalSteps: number;
  roundSolved: boolean;
  roundRank: number | null;
  roundSolveTimeMs: number | null;
  roundPointsEarned: number;
  roundMistakes: number;
}

export interface RoomPublicState {
  code: string;
  status: RoomStatus;
  maxPlayers: MaxPlayersOption;
  totalRounds: RoundsOption;
  currentRound: number;
  puzzleId: string | null;
  countdownSeconds: number;
  roundEndsAt: number | null;
  serverNow: number;
  players: RoomPlayerView[];
}

export interface PlayerBoardState {
  fen: string;
  stepIndex: number;
  moveHistory: string[];
  lastMove: { from: string; to: string } | null;
  finished: boolean;
}

export type ClientToServerMessage =
  | {
      type: 'room:create';
      playerId: string;
      playerName: string;
      maxPlayers: MaxPlayersOption;
      totalRounds: RoundsOption;
    }
  | {
      type: 'room:join';
      roomCode: string;
      playerId: string;
      playerName: string;
    }
  | {
      type: 'room:reconnect';
      roomCode: string;
      playerId: string;
    }
  | {
      type: 'room:leave';
    }
  | {
      type: 'match:start';
    }
  | {
      type: 'match:restart';
    }
  | {
      type: 'puzzle:move';
      from: string;
      to: string;
      promotion?: 'q' | 'r' | 'b' | 'n';
    }
  | {
      type: 'ping';
    };

export type ServerToClientMessage =
  | {
      type: 'room:state';
      room: RoomPublicState;
      board: PlayerBoardState | null;
    }
  | {
      type: 'room:error';
      code: string;
      messageAr: string;
    }
  | {
      type: 'player:move_result';
      ok: boolean;
      finished: boolean;
      wrongReason?: string;
      san?: string;
      from?: string;
      to?: string;
      nextFen?: string;
      replySan?: string;
      replyFrom?: string;
      replyTo?: string;
      replyFen?: string;
      stepIndex?: number;
      pointsEarned?: number;
      rank?: number | null;
      solveTimeMs?: number | null;
    }
  | {
      type: 'room:left';
    }
  | {
      type: 'pong';
    };
