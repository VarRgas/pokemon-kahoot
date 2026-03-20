import { IQuestionRepository } from '../../domain/repositories';
import { Question } from '../../domain/entities';
import { mockQuestions } from '../data/mock-questions';

const QUESTIONS_PER_GAME = 6;

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

let gameQuestions: Question[] = [];
let questionsInitialized = false;

function initializeGameQuestions(): void {
  if (!questionsInitialized) {
    const shuffled = shuffleArray(mockQuestions);
    gameQuestions = shuffled.slice(0, QUESTIONS_PER_GAME);
    questionsInitialized = true;
  }
}

export function resetGameQuestions(): void {
  questionsInitialized = false;
  gameQuestions = [];
}

export class InMemoryQuestionRepository implements IQuestionRepository {
  findAll(): Question[] {
    initializeGameQuestions();
    return gameQuestions;
  }

  findByIndex(index: number): Question | null {
    initializeGameQuestions();
    return gameQuestions[index] ?? null;
  }

  count(): number {
    initializeGameQuestions();
    return gameQuestions.length;
  }
}
