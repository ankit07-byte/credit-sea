import api from './api';

const TOKEN_KEY = 'creditsea_token';

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface LoginResponse {
  success: boolean;
  data: {
    user: User;
    token: string;
  };
}

export interface RegisterResponse {
  success: boolean;
  data: {
    user: User;
    token: string;
  };
}

export const getToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

export const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const removeToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};

export const login = async (email: string, password: string): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>('/api/auth/login', { email, password });
  if (response.data.data.token) {
    setToken(response.data.data.token);
  }
  return response.data;
};

export const register = async (
  email: string,
  password: string,
  name: string
): Promise<RegisterResponse> => {
  const response = await api.post<RegisterResponse>('/api/auth/register', {
    email,
    password,
    name,
  });
  if (response.data.data.token) {
    setToken(response.data.data.token);
  }
  return response.data;
};

export const logout = (): void => {
  removeToken();
};

export const getCurrentUser = async (): Promise<User | null> => {
  try {
    const response = await api.get<{ success: boolean; data: { user: User } }>(
      '/api/auth/me'
    );
    return response.data.data.user;
  } catch (error) {
    return null;
  }
};

export const isAuthenticated = (): boolean => {
  return !!getToken();
};

