export type RoomStatus = 'lobby' | 'playing' | 'finished';

export interface Room {
  code: string;
  hostId: string;
  status: RoomStatus;
  createdAt: Date;
}
