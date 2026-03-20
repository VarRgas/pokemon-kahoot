import {
  IRoomRepository,
  IPlayerRepository,
  IGameSessionRepository,
  IQuestionRepository,
} from '../../domain/repositories';
import { GameSession } from '../../domain/entities';
import { RoomCode } from '../../domain/value-objects';

export interface NextQuestionInput {
  roomCode: string;
  playerId: string;
}

export interface NextQuestionOutput {
  roomCode: string;
  currentQuestionIndex: number;
  status: 'lobby' | 'playing' | 'finished';
}

export class NextQuestionUseCase {
  constructor(
    private readonly roomRepository: IRoomRepository,
    private readonly playerRepository: IPlayerRepository,
    private readonly sessionRepository: IGameSessionRepository,
    private readonly questionRepository: IQuestionRepository
  ) {}

  async execute(input: NextQuestionInput): Promise<NextQuestionOutput> {
    const code = RoomCode.fromString(input.roomCode);
    const room = await this.roomRepository.findByCode(code);

    if (!room) {
      throw new Error('Room not found');
    }

    const player = await this.playerRepository.findById(input.playerId);

    if (!player || player.roomCode !== code.toString()) {
      throw new Error('Player not in room');
    }

    if (room.hostId !== input.playerId) {
      throw new Error('Only host can advance the game');
    }

    const session = await this.sessionRepository.findByRoomCode(code.toString());

    if (!session) {
      throw new Error('Session not found');
    }

    if (session.status !== 'playing') {
      throw new Error('Game not in progress');
    }

    const totalQuestions = this.questionRepository.count();
    const nextIndex = session.currentQuestionIndex + 1;

    let updatedSession: GameSession;

    if (nextIndex >= totalQuestions) {
      updatedSession = {
        ...session,
        currentQuestionIndex: totalQuestions - 1,
        status: 'finished',
        endedAt: new Date(),
      };
    } else {
      updatedSession = {
        ...session,
        currentQuestionIndex: nextIndex,
      };
    }

    await this.sessionRepository.update(updatedSession);

    return {
      roomCode: code.toString(),
      currentQuestionIndex: updatedSession.currentQuestionIndex,
      status: updatedSession.status,
    };
  }
}
