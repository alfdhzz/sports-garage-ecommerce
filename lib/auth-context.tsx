"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

type AuthUser = {
  id: string;
  email: string;
  role: "user" | "admin";
  balance: number;
};

type AuthContextType = {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  topUpBalance: (amount: number) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function getUserFromSession(session: Session): Promise<AuthUser> {
  const { data, error } = await supabase
    .from("users")
    .select("role, balance")
    .eq("id", session.user.id)
    .maybeSingle();

  if (error) {
    console.error("Error fetching user role:", error);
  }

  return {
    id: session.user.id,
    email: session.user.email || "",
    role: data?.role === "admin" ? "admin" : "user",
    balance: data?.balance || 0,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Check user session on mount
  useEffect(() => {
    let mounted = true;

    const checkUser = async () => {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) throw error;

        if (!mounted) return;

        if (session?.user) {
          setUser(await getUserFromSession(session));
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Error checking user:", error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    checkUser();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setTimeout(async () => {
        if (!mounted) return;

        try {
          if (session?.user) {
            setUser(await getUserFromSession(session));
          } else {
            setUser(null);
          }
        } catch (error) {
          console.error("Error updating auth state:", error);
          setUser(null);
        } finally {
          if (mounted) {
            setLoading(false);
          }
        }
      }, 0);
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
  };

  const register = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) throw error;

    // Create user record with role 'user'
    if (data.user) {
      await supabase.from("users").insert({
        id: data.user.id,
        email,
        role: "user",
      });
    }
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
  };

  const topUpBalance = async (amount: number) => {
    if (!user) return;
    const newBalance = (user.balance || 0) + amount;
    const { data, error } = await supabase
      .from("users")
      .upsert({ 
        id: user.id, 
        email: user.email, 
        role: user.role, 
        balance: newBalance 
      })
      .select()
      .single();
    
    if (error) throw error;
    setUser({ ...user, balance: data.balance });
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, topUpBalance }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
