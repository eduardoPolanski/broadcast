import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "../../lib/firebase";
import { getFirebaseErrorMessage } from "../../utils/firebaseErrorMessage";
import { registerWithEmailPassword, signInWithEmailPassword, signOutUser } from "./authService";

type AuthContextValue = {
  user: User | null;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  firebaseConfigured: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setUser(null);
      setAuthLoading(false);
      return;
    }

    const auth = getFirebaseAuth();
    const unsub = onAuthStateChanged(auth, (next) => {
      setUser(next);
      setAuthLoading(false);
    });

    return () => unsub();
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const login = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    try {
      await signInWithEmailPassword(email, password);
    } catch (e) {
      setAuthError(getFirebaseErrorMessage(e, "Não foi possível entrar."));
      throw e;
    }
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    try {
      await registerWithEmailPassword(email, password);
    } catch (e) {
      setAuthError(getFirebaseErrorMessage(e, "Não foi possível criar a conta."));
      throw e;
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);
    await signOutUser();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      authLoading,
      authError,
      clearAuthError,
      login,
      register,
      logout,
      firebaseConfigured: isFirebaseConfigured,
    }),
    [user, authLoading, authError, clearAuthError, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  return ctx;
};
