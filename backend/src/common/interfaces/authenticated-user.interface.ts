export interface AuthenticatedUser {
  sub: string;
  id: string;
  email: string;
  fullName: string | null;
  defaultCurrency: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  iat?: number;
  exp?: number;
}
