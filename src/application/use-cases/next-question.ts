import {
  IRoomRepository,
  IPlayerRepository,
  IGameSessionRepository,
  IQuestionRepository,
  IAnswerRepository,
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
  roundLocked: boolean;
}

export class NextQuestionUseCase {
  constructor(
    private readonly roomRepository: IRoomRepository,
    private readonly playerRepository: IPlayerRepository,
    private readonly sessionRepository: IGameSessionRepository,
    private readonly questionRepository: IQuestionRepository,
    private readonly answerRepository: IAnswerRepository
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

    const questions = this.questionRepository.findAll();
    const question = questions[session.currentQuestionIndex];
    const players = await this.playerRepository.findByRoom(code.toString());
    const answers = question ? await this.answerRepository.findByQuestion(question.id) : [];
    const answerCount = answers.length;

    const roundDuration = question ? question.timeLimit * 1000 : 0;
    const elapsed = Date.now() - (session.roundStartedAt?.getTime() ?? Date.now());
    const timeIsUp = elapsed >= roundDuration;

    const allPlayersAnswered = players.length > 0 && answerCount >= players.length;
    const canAdvance = session.roundLocked || timeIsUp || allPlayersAnswered;

    if (!canAdvance) {
      throw new Error('Cannot advance. Current round is still active. Wait for all players or time to run out.');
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
        roundLocked: true,
      };
    } else {
      updatedSession = {
        ...session,
        currentQuestionIndex: nextIndex,
        roundStartedAt: new Date(),
        roundLocked: false,
      };
    }

    await this.sessionRepository.update(updatedSession);

    return {
      roomCode: code.toString(),
      currentQuestionIndex: updatedSession.currentQuestionIndex,
      status: updatedSession.status,
      roundLocked: updatedSession.roundLocked,
    };
  }
}
