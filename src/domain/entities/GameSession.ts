import { Room } from './Room';
import { Question } from './Question';

export type GameSessionId = string;

export type GameSessionStatus = 'lobby' | 'playing' | 'finished';

export interface GameSession {
  id: GameSessionId;
  roomCode: string;
  currentQuestionIndex: number;
  status: GameSessionStatus;
  startedAt: Date | null;
  endedAt: Date | null;
}
