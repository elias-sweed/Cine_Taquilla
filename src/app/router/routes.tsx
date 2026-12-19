export const routes = {
  root: '/',
  login: '/login',
  registro: '/registro',
  dashboard: '/dashboard',
  branches: '/branches',
  rooms: '/rooms',
  movies: '/movies',
  showtimes: '/showtimes',
  tickets: '/tickets',
  ticketImport: '/ticket-import',
  ocrReview: '/ocr-review',
  accessControl: '/access-control',
  attendance: '/attendance',
  reports: '/reports',
  users: '/users',
  profile: '/profile',
  notFound: '/not-found',
  config: '/config',
} as const;

/** Pantalla de trabajo inicial según el rol del trabajador. */
export const homeRouteForRole = (role?: string): string => {
  if (role === 'ACCESS_OPERATOR') {
    return routes.attendance;
  }
  return routes.registro;
};
