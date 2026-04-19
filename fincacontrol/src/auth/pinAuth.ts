import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import database from '@/db';
import User from '@/db/models/User';
import type { UserRole } from '@/constants/enums';

const SESSION_KEY = 'fincacontrol_session';

export interface SessionData {
  userId: string;
  role: UserRole;
  name: string;
}

export async function hashPin(pin: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, pin);
}

export async function validatePin(pin: string): Promise<SessionData | null> {
  const hash = await hashPin(pin);
  const users = await database.get<User>('users').query().fetch();
  const match = users.find((u) => u.pinHash === hash);
  if (!match) return null;
  return { userId: match.id, role: match.role, name: match.name };
}

export async function saveSession(session: SessionData): Promise<void> {
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
}

export async function loadSession(): Promise<SessionData | null> {
  try {
    const raw = await SecureStore.getItemAsync(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SessionData;
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}
