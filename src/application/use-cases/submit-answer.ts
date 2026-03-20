import {
  IRoomRepository,
  IPlayerRepository,
  IQuestionRepository,
  IAnswerRepository,
} from '../../domain/repositories';
import { Answer, Question } from '../../domain/entities';
import { RoomCode } from '../../domain/value-objects';

export interface SubmitAnswerInput {
  roomCode: string;
  playerId: string;
  questionId: string;
  selectedIndex: number;
}

export interface SubmitAnswerOutput {
  isCorrect: boolean;
  correctIndex: number;
  selectedIndex: number;
}

export class SubmitAnswerUseCase {
  constructor(
    private readonly roomRepository: IRoomRepository,
    private readonly playerRepository: IPlayerRepository,
    private readonly questionRepository: IQuestionRepository,
    private readonly answerRepository: IAnswerRepository
  ) {}

  async execute(input: SubmitAnswerInput): Promise<SubmitAnswerOutput> {
    const code = RoomCode.fromString(input.roomCode);
    const room = await this.roomRepository.findByCode(code);

    if (!room) {
      throw new Error('Room not found');
    }

    if (room.status !== 'playing') {
      throw new Error('Game not in progress');
    }

    const player = await this.playerRepository.findById(input.playerId);

    if (!player) {
      throw new Error('Player not found');
    }

    if (player.roomCode !== code.toString()) {
      throw new Error('Player not in this room');
    }

    if (!Number.isInteger(input.selectedIndex)) {
      throw new Error('Invalid selectedIndex');
    }

    const questions = this.questionRepository.findAll();
    const question = questions.find((q) => q.id === input.questionId);

    if (!question) {
      throw new Error('Question not found');
    }

    if (input.selectedIndex < 0 || input.selectedIndex >= question.options.length) {
      throw new Error('Selected index out of range');
    }

    const existingAnswer = await this.answerRepository.findByPlayerAndQuestion(
      input.playerId,
      input.questionId
    );

    if (existingAnswer) {
      throw new Error('Player already answered this question');
    }

    const isCorrect = input.selectedIndex === question.correctIndex;

    const answer: Answer = {
      id: crypto.randomUUID(),
      playerId: input.playerId,
      questionId: input.questionId,
      selectedIndex: input.selectedIndex,
      isCorrect,
      submittedAt: new Date(),
    };

    await this.answerRepository.create(answer);

    if (isCorrect) {
      const updatedPlayer = {
        ...player,
        score: player.score + 100,
      };
      await this.playerRepository.update(updatedPlayer);
    }

    return {
      isCorrect,
      correctIndex: question.correctIndex,
      selectedIndex: input.selectedIndex,
    };
  }
}
