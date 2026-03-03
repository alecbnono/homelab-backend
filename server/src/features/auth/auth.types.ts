export interface User {
  id: number;
  username: string;
  email: string;
  created_at: Date;
}

export interface LoginResponse {
  user: Omit<User, password_hash>;
  token: string;
}
