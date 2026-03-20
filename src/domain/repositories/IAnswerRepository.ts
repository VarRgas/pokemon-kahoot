import { Answer } from '../entities';

export interface IAnswerRepository {
  create(answer: Answer): Promise<Answer>;
  findByPlayerAndQuestion(playerId: string, questionId: string): Promise<Answer | null>;
  countByQuestion(questionId: string): Promise<number>;
  findByQuestion(questionId: string): Promise<Answer[]>;
}
