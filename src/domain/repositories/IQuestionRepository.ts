import { Question } from '../entities';

export interface IQuestionRepository {
  findAll(): Question[];
  findByIndex(index: number): Question | null;
  count(): number;
}
