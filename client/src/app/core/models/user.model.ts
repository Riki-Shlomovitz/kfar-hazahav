export interface User {
  id: number;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string; // JWT, תקף 7 ימים
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  name: string;
}