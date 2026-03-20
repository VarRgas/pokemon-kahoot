import {
  IGameSessionRepository,
  IQuestionRepository,
  IPlayerRepository,
  IAnswerRepository,
} from '../../domain/repositories';
import { RoomCode } from '../../domain/value-objects';

export interface LockRoundInput {
  roomCode: string;
}

export interface LockRoundOutput {
  locked: boolean;
  reason: 'all_answered' | 'time_up' | 'still_active';
}

export class LockRoundUseCase {
  constructor(
    private readonly sessionRepository: IGameSessionRepository,
    private readonly questionRepository: IQuestionRepository,
    private readonly playerRepository: IPlayerRepository,
    private readonly answerRepository: IAnswerRepository
  ) {}

  async execute(input: LockRoundInput): Promise<LockRoundOutput> {
    const code = RoomCode.fromString(input.roomCode);
    const session = await this.sessionRepository.findByRoomCode(code.toString());

    if (!session) {
      throw new Error('Session not found');
    }

    if (session.status !== 'playing') {
      return { locked: true, reason: 'still_active' };
    }

    if (session.roundLocked) {
      return { locked: true, reason: 'still_active' };
    }

    const questions = this.questionRepository.findAll();
    const currentQuestion = questions[session.currentQuestionIndex];

    if (!currentQuestion) {
      return { locked: false, reason: 'still_active' };
    }

    const roundDuration = currentQuestion.timeLimit * 1000;
    const elapsed = Date.now() - (session.roundStartedAt?.getTime() ?? Date.now());

    if (elapsed >= roundDuration) {
      const updatedSession = { ...session, roundLocked: true };
      await this.sessionRepository.update(updatedSession);
      return { locked: true, reason: 'time_up' };
    }

    const players = await this.playerRepository.findByRoom(code.toString());
    const answerCount = await this.answerRepository.countByQuestion(currentQuestion.id);

    if (answerCount >= players.length) {
      const updatedSession = { ...session, roundLocked: true };
      await this.sessionRepository.update(updatedSession);
      return { locked: true, reason: 'all_answered' };
    }

    return { locked: false, reason: 'still_active' };
  }
}
