export type PlayerId = string;

export interface Player {
  id: PlayerId;
  name: string;
  roomCode: string;
  isHost: boolean;
  score: number;
  joinedAt: Date;
}
