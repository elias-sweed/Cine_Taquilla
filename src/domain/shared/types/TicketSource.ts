export type TicketSource = 'PHYSICAL' | 'ONLINE';

export const TICKET_SOURCES: TicketSource[] = ['PHYSICAL', 'ONLINE'];

export const isValidTicketSource = (source: string): source is TicketSource => {
  return TICKET_SOURCES.includes(source as TicketSource);
};

export const ticketSourceLabel = (source: TicketSource): string => {
  const labels: Record<TicketSource, string> = {
    PHYSICAL: 'Física',
    ONLINE: 'Online',
  };
  return labels[source];
};
