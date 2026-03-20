import { IQuestionRepository } from '../../domain/repositories';
import { Question } from '../../domain/entities';
import { mockQuestions } from '../data/mock-questions';

export class InMemoryQuestionRepository implements IQuestionRepository {
  findAll(): Question[] {
    return mockQuestions;
  }

  findByIndex(index: number): Question | null {
    return mockQuestions[index] ?? null;
  }

  count(): number {
    return mockQuestions.length;
  }
}
