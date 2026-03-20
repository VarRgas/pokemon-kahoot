import { IGameSessionRepository, IQuestionRepository } from '../../domain/repositories';
import { Question } from '../../domain/entities';

export interface GetCurrentQuestionForSessionInput {
  roomCode: string;
}

export interface GetCurrentQuestionForSessionOutput {
  question: Question;
  questionIndex: number;
  totalQuestions: number;
  sessionStatus: 'lobby' | 'playing' | 'finished';
}

export class GetCurrentQuestionForSessionUseCase {
  constructor(
    private readonly sessionRepository: IGameSessionRepository,
    private readonly questionRepository: IQuestionRepository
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

    return {
      question,
      questionIndex: index,
      totalQuestions: total,
      sessionStatus: session.status,
    };
  }
}
