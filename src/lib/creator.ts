export const CREATOR_EMAIL = 'antoine.fabrowski@gmail.com';

export function isCreatorAccount(email?: string | null): boolean {
  return email === CREATOR_EMAIL;
}
