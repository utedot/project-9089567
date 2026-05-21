import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from "react";

const API_BASE = "http://localhost:4000/api";
const TOKEN_KEY = "oripa-token";

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  isAdmin: boolean;
  points: number;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  addPoints: (amount: number) => void;
  deductPoints: (amount: number) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const pointsKey = (userId: string) => `oripa-points-${userId}`;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [points, setPoints] = useState(0);
  const [ready, setReady] = useState(false);
  const userRef = useRef<User | null>(null);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // 起動時にトークンが残っていればユーザー情報を復元
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setReady(true);
      return;
    }

    fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          const userData: User = { id: data.id, email: data.email, name: data.name, createdAt: data.createdAt };
          setUser(userData);
          setIsAdmin(data.isAdmin === true);
          setPoints(parseInt(localStorage.getItem(pointsKey(data.id)) ?? "0", 10));
        } else {
          localStorage.removeItem(TOKEN_KEY);
        }
      })
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setReady(true));
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
      try {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) return { success: false, error: data.error ?? "ログインに失敗しました" };

        localStorage.setItem(TOKEN_KEY, data.token);
        const userData: User = { id: data.user.id, email: data.user.email, name: data.user.name, createdAt: data.user.createdAt };
        setUser(userData);
        setIsAdmin(data.user.isAdmin === true);
        setPoints(parseInt(localStorage.getItem(pointsKey(userData.id)) ?? "0", 10));
        return { success: true };
      } catch {
        return { success: false, error: "サーバーに接続できません。APIサーバーが起動しているか確認してください。" };
      }
    },
    []
  );

  const signup = useCallback(
    async (name: string, email: string, password: string): Promise<{ success: boolean; error?: string }> => {
      if (!name.trim() || !email.trim() || !password.trim()) {
        return { success: false, error: "全ての項目を入力してください" };
      }
      if (password.length < 6) {
        return { success: false, error: "パスワードは6文字以上で入力してください" };
      }
      try {
        const res = await fetch(`${API_BASE}/auth/signup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) return { success: false, error: data.error ?? "登録に失敗しました" };

        localStorage.setItem(TOKEN_KEY, data.token);
        const userData: User = { id: data.user.id, email: data.user.email, name: data.user.name, createdAt: data.user.createdAt };
        setUser(userData);
        setIsAdmin(false);
        setPoints(0);
        return { success: true };
      } catch {
        return { success: false, error: "サーバーに接続できません。APIサーバーが起動しているか確認してください。" };
      }
    },
    []
  );

  const logout = useCallback(() => {
    setUser(null);
    setPoints(0);
    setIsAdmin(false);
    localStorage.removeItem(TOKEN_KEY);
  }, []);

  const addPoints = useCallback((amount: number) => {
    const current = userRef.current;
    if (!current) return;
    const key = pointsKey(current.id);
    const prev = parseInt(localStorage.getItem(key) ?? "0", 10);
    const next = prev + amount;
    localStorage.setItem(key, String(next));
    setPoints(next);
  }, []);

  const deductPoints = useCallback((amount: number): boolean => {
    const current = userRef.current;
    if (!current) return false;
    const key = pointsKey(current.id);
    const prev = parseInt(localStorage.getItem(key) ?? "0", 10);
    if (prev < amount) return false;
    const next = prev - amount;
    localStorage.setItem(key, String(next));
    setPoints(next);
    return true;
  }, []);

  if (!ready) return null;

  return (
    <AuthContext.Provider value={{ user, isLoggedIn: !!user, isAdmin, points, login, signup, logout, addPoints, deductPoints }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
