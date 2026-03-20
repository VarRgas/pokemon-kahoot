import { IRoomRepository, IGameSessionRepository } from '../../domain/repositories';
import { Room, GameSession } from '../../domain/entities';
import { RoomCode } from '../../domain/value-objects';

export interface StartGameInput {
  roomCode: string;
  playerId: string;
}

export interface StartGameOutput {
  roomCode: string;
  playerId: string;
}

export class StartGameUseCase {
  constructor(
    private readonly roomRepository: IRoomRepository,
    private readonly sessionRepository: IGameSessionRepository
  ) {}

  async execute(input: StartGameInput): Promise<StartGameOutput> {
    const code = RoomCode.fromString(input.roomCode);
    const room = await this.roomRepository.findByCode(code);

    if (!room) {
      throw new Error('Room not found');
    }

    if (room.hostId !== input.playerId) {
      throw new Error('Only host can start the game');
    }

    if (room.status !== 'lobby') {
      throw new Error('Game already started');
    }

    let session = await this.sessionRepository.findByRoomCode(code.toString());

    if (!session) {
      session = {
        id: crypto.randomUUID(),
        roomCode: code.toString(),
        currentQuestionIndex: 0,
        status: 'playing',
        startedAt: new Date(),
        endedAt: null,
        roundStartedAt: new Date(),
        roundLocked: false,
      } as GameSession;

      await this.sessionRepository.create(session);
    } else {
      const updatedSession: GameSession = {
        ...session,
        currentQuestionIndex: 0,
        status: 'playing',
        startedAt: new Date(),
        endedAt: null,
        roundStartedAt: new Date(),
        roundLocked: false,
      };

      await this.sessionRepository.update(updatedSession);
    }

    const updatedRoom: Room = {
      ...room,
      status: 'playing',
    };

    await this.roomRepository.update(updatedRoom);

    return {
      roomCode: code.toString(),
      playerId: input.playerId,
    };
  }
}
