export function isValidEmail(email: string): boolean {
  const value = email.trim();
  if (!value) return false;

  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

export default isValidEmail;
