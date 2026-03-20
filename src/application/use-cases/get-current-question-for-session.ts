import {
  IGameSessionRepository,
  IQuestionRepository,
  IPlayerRepository,
  IAnswerRepository,
} from '../../domain/repositories';
import { Question } from '../../domain/entities';
import { RoomCode } from '../../domain/value-objects';

export interface GetCurrentQuestionForSessionInput {
  roomCode: string;
}

export interface GetCurrentQuestionForSessionOutput {
  question: Question;
  questionIndex: number;
  totalQuestions: number;
  sessionStatus: 'lobby' | 'playing' | 'finished';
  roundLocked: boolean;
  roundStartedAt: number | null;
  remainingTime: number;
  totalPlayers: number;
  answeredPlayers: number;
}

export class GetCurrentQuestionForSessionUseCase {
  constructor(
    private readonly sessionRepository: IGameSessionRepository,
    private readonly questionRepository: IQuestionRepository,
    private readonly playerRepository: IPlayerRepository,
    private readonly answerRepository: IAnswerRepository
  ) {}

  async execute(input: GetCurrentQuestionForSessionInput): Promise<GetCurrentQuestionForSessionOutput> {
    const session = await this.sessionRepository.findByRoomCode(input.roomCode);

    if (!session) {
      throw new Error('Session not found');
    }

    if (session.status === 'lobby') {
      throw new Error('Game not started');
    }

    const index = session.currentQuestionIndex;
    const total = this.questionRepository.count();
    const question = this.questionRepository.findByIndex(index);

    if (!question) {
      throw new Error('Question not found');
    }

    const roundDuration = question.timeLimit * 1000;
    const elapsed = Date.now() - (session.roundStartedAt?.getTime() ?? Date.now());
    const remainingTime = Math.max(0, Math.ceil((roundDuration - elapsed) / 1000));
    const timeIsUp = remainingTime <= 0;

    const code = RoomCode.fromString(input.roomCode);
    const players = await this.playerRepository.findByRoom(code.toString());
    const answers = await this.answerRepository.findByQuestion(question.id);
    const answerCount = answers.length;

    const allPlayersAnswered = players.length > 0 && answerCount >= players.length;
    const shouldLock = timeIsUp || allPlayersAnswered;

    if (shouldLock && !session.roundLocked) {
      const lockedSession = { ...session, roundLocked: true };
      await this.sessionRepository.update(lockedSession);
    }

    return {
      question,
      questionIndex: index,
      totalQuestions: total,
      sessionStatus: session.status,
      roundLocked: shouldLock,
      roundStartedAt: session.roundStartedAt?.getTime() ?? null,
      remainingTime,
      totalPlayers: players.length,
      answeredPlayers: answerCount,
    };
  }
}
