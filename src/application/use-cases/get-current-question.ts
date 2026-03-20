import { IQuestionRepository } from '../../domain/repositories';
import { Question } from '../../domain/entities';

export interface GetCurrentQuestionInput {
  roomCode: string;
  questionIndex: number;
}

export interface GetCurrentQuestionOutput {
  question: Question;
  questionIndex: number;
  totalQuestions: number;
}

export class GetCurrentQuestionUseCase {
  constructor(private readonly questionRepository: IQuestionRepository) {}

  execute(input: GetCurrentQuestionInput): GetCurrentQuestionOutput {
    const questionIndex = input.questionIndex;

    if (Number.isNaN(questionIndex)) {
      throw new Error('Invalid question index');
    }

    if (questionIndex < 0) {
      throw new Error('Question index cannot be negative');
    }

    const totalQuestions = this.questionRepository.count();

    if (questionIndex >= totalQuestions) {
      throw new Error('Question index out of range');
    }

    const question = this.questionRepository.findByIndex(questionIndex);

    if (!question) {
      throw new Error('Question not found');
    }

    return {
      question,
      questionIndex,
      totalQuestions,
    };
  }
}
