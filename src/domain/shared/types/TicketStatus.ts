export type TicketStatus = 'REGISTERED' | 'PENDING' | 'CHECKED_IN' | 'REJECTED' | 'CANCELLED';

export const TICKET_STATUSES: TicketStatus[] = [
  'REGISTERED',
  'PENDING',
  'CHECKED_IN',
  'REJECTED',
  'CANCELLED',
];

export const isValidTicketStatus = (status: string): status is TicketStatus => {
  return TICKET_STATUSES.includes(status as TicketStatus);
};

export const ticketStatusLabel = (status: TicketStatus): string => {
  const labels: Record<TicketStatus, string> = {
    REGISTERED: 'Registrado',
    PENDING: 'Pendiente de ingreso',
    CHECKED_IN: 'Ingresado',
    REJECTED: 'Rechazado',
    CANCELLED: 'Cancelado',
  };
  return labels[status];
};
