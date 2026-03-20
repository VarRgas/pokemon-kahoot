export type QuestionId = string;

export interface Question {
  id: QuestionId;
  text: string;
  options: string[];
  correctIndex: number;
  timeLimit: number;
}
