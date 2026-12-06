
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { usePathname, useRouter } from "expo-router";
import { supabase } from "@/api/Client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    let mounted = true;
    let authEventVersion = 0;

    const loadUserWithProfile = async (authUser) => {
      if (!authUser) return null;

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .maybeSingle();

      if (error) throw error;

      return {
        ...profile,
        ...authUser,
        role: profile?.role ?? null,
        full_name: profile?.full_name ?? authUser.user_metadata?.full_name ?? "",
        phone: profile?.phone ?? "",
        avatar_url: profile?.avatar_url ?? null,
      };
    };

    const loadInitialSession = async () => {
      const currentVersion = authEventVersion;

      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        if (!session) {
          if (mounted && currentVersion === authEventVersion) {
            setUser(null);
            setAuthError(null);
          }
          return;
        }

        const {
          data: { user: authUser },
          error,
        } = await supabase.auth.getUser();

        if (error) throw error;

        const profileUser = await loadUserWithProfile(authUser);

        if (mounted && currentVersion === authEventVersion) {
          setUser(profileUser);
          setAuthError(null);
        }
      } catch (error) {
        if (mounted && currentVersion === authEventVersion) {
          setUser(null);
          setAuthError({
            type: "unknown",
            message:
              error?.message ||
              "Възникна грешка при проверка на потребителя.",
          });
        }
      } finally {
        if (mounted && currentVersion === authEventVersion) {
          setIsLoadingAuth(false);
        }
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventVersion += 1;
      const currentVersion = authEventVersion;

      setAuthError(null);

      if (!session?.user) {
        setUser(null);
        setIsLoadingAuth(false);
        return;
      }

      setUser(session.user);

      // Зареждаме профила извън callback-а на Supabase Auth.
      Promise.resolve().then(async () => {
        try {
          const profileUser = await loadUserWithProfile(session.user);

          if (mounted && currentVersion === authEventVersion) {
            setUser(profileUser);
            setAuthError(null);
          }
        } catch (error) {
          if (mounted && currentVersion === authEventVersion) {
            setAuthError({
              type: "profile",
              message:
                error?.message ||
                "Неуспешно зареждане на потребителския профил.",
            });
          }
        } finally {
          if (mounted && currentVersion === authEventVersion) {
            setIsLoadingAuth(false);
          }
        }
      });
    });

    loadInitialSession();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const refresh = useCallback(async () => {
    setIsLoadingAuth(true);
    setAuthError(null);

    try {
      const {
        data: { user: authUser },
        error,
      } = await supabase.auth.getUser();

      if (error) throw error;

      if (!authUser) {
        setUser(null);
        return null;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .maybeSingle();

      if (profileError) throw profileError;

      const profileUser = {
        ...profile,
        ...authUser,
        role: profile?.role ?? null,
        full_name:
          profile?.full_name ??
          authUser.user_metadata?.full_name ??
          "",
        phone: profile?.phone ?? "",
        avatar_url: profile?.avatar_url ?? null,
      };

      setUser(profileUser);
      return profileUser;
    } catch (error) {
      setAuthError({
        type: "unknown",
        message:
          error?.message ||
          "Неуспешна проверка на потребителя.",
      });

      throw error;
    } finally {
      setIsLoadingAuth(false);
    }
  }, []);

  const logout = useCallback(async () => {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;

    setUser(null);
    setAuthError(null);
    router.replace("/login");
  }, [router]);

  const navigateToLogin = useCallback(() => {
    router.replace({
      pathname: "/login",
      params: {
        returnTo: pathname || "/",
      },
    });
  }, [router, pathname]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoadingAuth,
      authError,
      refresh,
      logout,
      navigateToLogin,
    }),
    [
      user,
      isLoadingAuth,
      authError,
      refresh,
      logout,
      navigateToLogin,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within <AuthProvider>"
    );
  }

  return context;
}
