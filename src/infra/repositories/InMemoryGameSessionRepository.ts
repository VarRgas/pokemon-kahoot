import { IGameSessionRepository } from '../../domain/repositories';
import { GameSession } from '../../domain/entities';

const sessions = new Map<string, GameSession>();

export class InMemoryGameSessionRepository implements IGameSessionRepository {
  async create(session: GameSession): Promise<GameSession> {
    sessions.set(session.roomCode, session);
    return session;
  }

  async findByRoomCode(roomCode: string): Promise<GameSession | null> {
    return sessions.get(roomCode) ?? null;
  }

  async update(session: GameSession): Promise<GameSession> {
    sessions.set(session.roomCode, session);
    return session;
  }

  async delete(roomCode: string): Promise<void> {
    sessions.delete(roomCode);
  }
}
