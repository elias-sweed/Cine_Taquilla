export {
  Ticket,
  type TicketProps,
  TicketSeat,
  type TicketSeatProps,
  Showtime,
  type ShowtimeProps,
  Branch,
  type BranchProps,
  Room,
  type RoomProps,
  Movie,
  type MovieProps,
} from './entities';
export {
  TicketNumber,
  ExternalCode,
  SeatCode,
} from './shared/value-objects';
export {
  DomainError,
  TicketNotFoundError,
  DuplicateTicketError,
  InvalidTicketStateError,
  InvalidShowtimeError,
  SeatAlreadyUsedError,
  InvalidShowtimeCombinationError,
  BusinessRuleViolationError,
  isDomainError,
} from './shared/errors';
export type {
  TicketStatus,
  TICKET_STATUSES,
  TicketSource,
  TICKET_SOURCES,
  UserRole,
  USER_ROLES,
} from './shared/types';

export {
  isValidTicketStatus,
  ticketStatusLabel,
  isValidUserRole,
  userRoleLabel,
  canManageUsers,
  canManageCinema,
  canImportTickets,
  canReviewOCR,
  canManageAccess,
  canReadDashboard,
  canReadReports,
  canReadAuditLogs,
} from './shared/types';
export type {
  TicketRepository,
  TicketSeatRepository,
  ProfileRepository,
  Profile,
  OcrProvider,
  OcrResult,
  QrReader,
} from './interfaces';
export type { Entity } from './shared/types/Entity';
export type { AggregateRoot } from './shared/types/AggregateRoot';
