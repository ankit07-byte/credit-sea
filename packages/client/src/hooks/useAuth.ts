import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import * as authService from '../services/auth';
import type { User } from '../services/auth';

export const useAuth = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  
  // Get current user
  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: ['user'],
    queryFn: authService.getCurrentUser,
    enabled: authService.isAuthenticated(),
    retry: false,
  });
  
  // Login mutation
  const loginMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authService.login(email, password),
    onSuccess: (data) => {
      queryClient.setQueryData(['user'], data.data.user);
      navigate('/');
    },
  });
  
  // Register mutation
  const registerMutation = useMutation({
    mutationFn: ({
      email,
      password,
      name,
    }: {
      email: string;
      password: string;
      name: string;
    }) => authService.register(email, password, name),
    onSuccess: (data) => {
      queryClient.setQueryData(['user'], data.data.user);
      navigate('/');
    },
  });
  
  // Logout function
  const logoutFn = () => {
    authService.logout();
    queryClient.setQueryData(['user'], null);
    queryClient.clear();
    navigate('/login');
  };
  
  return {
    user,
    isLoading,
    isAuthenticated: authService.isAuthenticated(),
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    logout: logoutFn,
    loginError: loginMutation.error,
    registerError: registerMutation.error,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
  };
};

