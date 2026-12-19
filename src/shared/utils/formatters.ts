export const formatSeatCode = (code: string): string => {
  return code.trim().toUpperCase();
};

export const formatTicketNumber = (number: string): string => {
  return number.trim();
};

export const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const isValidPhone = (phone: string): boolean => {
  // eslint-disable-next-line no-useless-escape
  return /^[\d\s\-\(\)]+$/.test(phone) && phone.length >= 7;
};
