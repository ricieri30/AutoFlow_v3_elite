let secret: string | null = null;

export function setJwtSecret(value: string): void {
  secret = value;
}

export function getJwtSecret(): string {
  if (!secret) throw new Error('JWT secret nao inicializado');
  return secret;
}
