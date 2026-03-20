import { IAnswerRepository } from '../../domain/repositories';
import { Answer } from '../../domain/entities';

const answers = new Map<string, Answer>();

export class InMemoryAnswerRepository implements IAnswerRepository {
  async create(answer: Answer): Promise<Answer> {
    answers.set(answer.id, answer);
    return answer;
  }

  async findByPlayerAndQuestion(playerId: string, questionId: string): Promise<Answer | null> {
    return Array.from(answers.values()).find(
      (a) => a.playerId === playerId && a.questionId === questionId
    ) ?? null;
  }

  async countByQuestion(questionId: string): Promise<number> {
    return Array.from(answers.values()).filter(
      (a) => a.questionId === questionId
    ).length;
  }

  async findByQuestion(questionId: string): Promise<Answer[]> {
    return Array.from(answers.values()).filter(
      (a) => a.questionId === questionId
    );
  }
}
