export interface BranchDTO {
  id: string;
  name: string;
  code: string;
  address: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RoomDTO {
  id: string;
  branchId: string;
  branchName?: string;
  number: string;
  name: string | null;
  capacity: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MovieDTO {
  id: string;
  title: string;
  originalTitle: string | null;
  durationMinutes: number | null;
  classification: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ShowtimeDTO {
  id: string;
  movieId: string;
  movieTitle?: string;
  roomId: string;
  roomNumber?: string;
  showDate: string;
  showTime: string;
  endTime: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBranchInput {
  name: string;
  code: string;
  address?: string | null;
}

export interface UpdateBranchInput {
  id: string;
  name?: string;
  code?: string;
  address?: string | null;
  isActive?: boolean;
}

export interface CreateRoomInput {
  branchId: string;
  number: string;
  name?: string | null;
  capacity: number;
}

export interface UpdateRoomInput {
  id: string;
  branchId?: string;
  number?: string;
  name?: string | null;
  capacity?: number;
  isActive?: boolean;
}

export interface CreateMovieInput {
  title: string;
  originalTitle?: string | null;
  durationMinutes?: number | null;
  classification?: string | null;
}

export interface UpdateMovieInput {
  id: string;
  title?: string;
  originalTitle?: string | null;
  durationMinutes?: number | null;
  classification?: string | null;
  isActive?: boolean;
}

export interface CreateShowtimeInput {
  movieId: string;
  roomId: string;
  showDate: string;
  showTime: string;
}

export interface UpdateShowtimeInput {
  id: string;
  movieId?: string;
  roomId?: string;
  showDate?: string;
  showTime?: string;
  isActive?: boolean;
}

export interface ShowtimeConflictCheck {
  hasConflict: boolean;
  conflictingShowtime?: ShowtimeDTO;
}
