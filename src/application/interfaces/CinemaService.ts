import type {
  BranchDTO,
  RoomDTO,
  MovieDTO,
  ShowtimeDTO,
  CreateBranchInput,
  UpdateBranchInput,
  CreateRoomInput,
  UpdateRoomInput,
  CreateMovieInput,
  UpdateMovieInput,
  CreateShowtimeInput,
  UpdateShowtimeInput,
  ShowtimeConflictCheck,
} from '../shared/types/CinemaTypes';

export interface BranchService {
  getBranches(): Promise<BranchDTO[]>;
  getBranchById(id: string): Promise<BranchDTO | null>;
  createBranch(input: CreateBranchInput, createdBy: string): Promise<BranchDTO>;
  updateBranch(input: UpdateBranchInput): Promise<BranchDTO>;
  deleteBranch(id: string): Promise<void>;
  activateBranch(id: string): Promise<BranchDTO>;
  deactivateBranch(id: string): Promise<BranchDTO>;
}

export interface RoomService {
  getRooms(): Promise<RoomDTO[]>;
  getRoomById(id: string): Promise<RoomDTO | null>;
  createRoom(input: CreateRoomInput, createdBy: string): Promise<RoomDTO>;
  updateRoom(input: UpdateRoomInput): Promise<RoomDTO>;
  deleteRoom(id: string): Promise<void>;
  activateRoom(id: string): Promise<RoomDTO>;
  deactivateRoom(id: string): Promise<RoomDTO>;
}

export interface MovieService {
  getMovies(): Promise<MovieDTO[]>;
  getMovieById(id: string): Promise<MovieDTO | null>;
  createMovie(input: CreateMovieInput, createdBy: string): Promise<MovieDTO>;
  updateMovie(input: UpdateMovieInput): Promise<MovieDTO>;
  deleteMovie(id: string): Promise<void>;
  activateMovie(id: string): Promise<MovieDTO>;
  deactivateMovie(id: string): Promise<MovieDTO>;
}

export interface ShowtimeService {
  getShowtimes(): Promise<ShowtimeDTO[]>;
  getShowtimeById(id: string): Promise<ShowtimeDTO | null>;
  getShowtimesByDate(showDate: string): Promise<ShowtimeDTO[]>;
  getShowtimesByRoom(roomId: string): Promise<ShowtimeDTO[]>;
  getShowtimesByMovie(movieId: string): Promise<ShowtimeDTO[]>;
  createShowtime(input: CreateShowtimeInput, createdBy: string): Promise<ShowtimeDTO>;
  updateShowtime(input: UpdateShowtimeInput): Promise<ShowtimeDTO>;
  deleteShowtime(id: string): Promise<void>;
  checkConflict(
    roomId: string,
    showDate: string,
    showTime: string,
    durationMinutes: number,
    excludeId?: string
  ): Promise<ShowtimeConflictCheck>;
}
