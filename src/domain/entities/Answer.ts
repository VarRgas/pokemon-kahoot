export type AnswerId = string;

export interface Answer {
  id: AnswerId;
  playerId: string;
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
  submittedAt: Date;
}
