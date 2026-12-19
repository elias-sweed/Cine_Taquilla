export type UserRole = 'ADMIN' | 'SUPERVISOR' | 'TICKET_OPERATOR' | 'ACCESS_OPERATOR';

export const USER_ROLES: UserRole[] = ['ADMIN', 'SUPERVISOR', 'TICKET_OPERATOR', 'ACCESS_OPERATOR'];

export const isValidUserRole = (role: string): role is UserRole => {
  return USER_ROLES.includes(role as UserRole);
}

export const userRoleLabel = (role: UserRole): string => {
  const labels: Record<UserRole, string> = {
    ADMIN: 'Administrador',
    SUPERVISOR: 'Supervisor',
    TICKET_OPERATOR: 'Operador de boletería',
    ACCESS_OPERATOR: 'Operador de acceso',
  };
  return labels[role];
};

export const canManageUsers = (role: UserRole): boolean => {
  return role === 'ADMIN';
};

export const canManageCinema = (role: UserRole): boolean => {
  return role === 'ADMIN';
};

export const canImportTickets = (role: UserRole): boolean => {
  return role === 'TICKET_OPERATOR' || role === 'SUPERVISOR' || role === 'ADMIN';
};

export const canReviewOCR = (role: UserRole): boolean => {
  return role === 'TICKET_OPERATOR' || role === 'SUPERVISOR' || role === 'ADMIN';
};

export const canManageAccess = (role: UserRole): boolean => {
  return role === 'ACCESS_OPERATOR' || role === 'SUPERVISOR' || role === 'ADMIN';
};

export const canReadDashboard = (role: UserRole): boolean => {
  return role === 'ADMIN' || role === 'SUPERVISOR';
};

export const canReadReports = (role: UserRole): boolean => {
  return role === 'ADMIN' || role === 'SUPERVISOR';
};

export const canReadAuditLogs = (role: UserRole): boolean => {
  return role === 'ADMIN' || role === 'SUPERVISOR';
};
