export type { TicketStatus } from './TicketStatus';
export { TICKET_STATUSES, isValidTicketStatus, ticketStatusLabel } from './TicketStatus';
export type { TicketSource } from './TicketSource';
export { TICKET_SOURCES, isValidTicketSource, ticketSourceLabel } from './TicketSource';
export type { UserRole } from './UserRole';
export {
  USER_ROLES,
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
} from './UserRole';

export type { Entity } from './Entity';
export type { AggregateRoot } from './AggregateRoot';
