export type GameSessionId = string;

export type GameSessionStatus = 'lobby' | 'playing' | 'finished';

export type RoundStatus = 'active' | 'finished';

export interface GameSession {
  id: GameSessionId;
  roomCode: string;
  currentQuestionIndex: number;
  status: GameSessionStatus;
  startedAt: Date | null;
  endedAt: Date | null;
  roundStartedAt: Date | null;
  roundLocked: boolean;
}
