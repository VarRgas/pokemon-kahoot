import { InMemoryRoomRepository } from './InMemoryRoomRepository';
import { InMemoryPlayerRepository } from './InMemoryPlayerRepository';
import { InMemoryGameSessionRepository } from './InMemoryGameSessionRepository';
import { InMemoryQuestionRepository } from './InMemoryQuestionRepository';
import { InMemoryAnswerRepository } from './InMemoryAnswerRepository';

export const roomRepository = new InMemoryRoomRepository();
export const playerRepository = new InMemoryPlayerRepository();
export const sessionRepository = new InMemoryGameSessionRepository();
export const questionRepository = new InMemoryQuestionRepository();
export const answerRepository = new InMemoryAnswerRepository();
