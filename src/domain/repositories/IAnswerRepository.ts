import { Answer } from '../entities';

export interface IAnswerRepository {
  create(answer: Answer): Promise<Answer>;
  findByPlayerAndQuestion(playerId: string, questionId: string): Promise<Answer | null>;
}
