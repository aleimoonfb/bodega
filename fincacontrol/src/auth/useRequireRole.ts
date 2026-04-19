import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from './AuthContext';
import type { UserRole } from '@/constants/enums';

export function useRequireRole(allowed: UserRole[]) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace('/(auth)/pin');
      return;
    }
    if (!allowed.includes(user.role)) {
      router.back();
    }
  }, [user, isLoading]);
}
