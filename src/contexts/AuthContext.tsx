import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { supabase } from '@/src/lib/supabase';
import type { User, Session } from '@supabase/supabase-js';

export type UserRole = 'owner' | 'manager' | 'lead' | 'employee';

export interface UserProfile {
  id: string;
  tenant_id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  is_active: boolean;
  avatar_url: string | null;
  start_date: string | null;
  is_exempt: boolean;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  pay_period_type?: string;
  pay_period_anchor_date?: string;
  parent_tenant_id?: string | null;
}

const ROLE_LEVELS: Record<UserRole, number> = {
  owner: 4,
  manager: 3,
  lead: 2,
  employee: 1,
};

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  tenant: Tenant | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  hasRole: (requiredRole: UserRole) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);
  const fetchInProgressRef = useRef<string | null>(null);

  const fetchUserData = useCallback(async (userId: string): Promise<boolean> => {
    if (fetchInProgressRef.current === userId) return true;
    fetchInProgressRef.current = userId;

    try {
      // Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from('user_profiles')
        .select('id, tenant_id, email, full_name, role, is_active, avatar_url, start_date, is_exempt')
        .eq('id', userId)
        .eq('is_active', true)
        .single();

      if (profileError || !profileData) {
        console.error('Failed to fetch profile:', profileError);
        return false;
      }

      setProfile(profileData as UserProfile);

      // Fetch tenant
      const { data: tenantData, error: tenantError } = await supabase
        .from('tenants')
        .select('id, name, slug, pay_period_type, pay_period_anchor_date, parent_tenant_id')
        .eq('id', profileData.tenant_id)
        .single();

      if (tenantError || !tenantData) {
        console.error('Failed to fetch tenant:', tenantError);
        return false;
      }

      setTenant(tenantData as Tenant);
      return true;
    } catch (err) {
      console.error('Error fetching user data:', err);
      return false;
    } finally {
      fetchInProgressRef.current = null;
    }
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error };
      if (data.user) {
        setUser(data.user);
        setSession(data.session);
        await fetchUserData(data.user.id);
      }
      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  }, [fetchUserData]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
    setTenant(null);
  }, []);

  const hasRole = useCallback((requiredRole: UserRole) => {
    if (!profile) return false;
    return ROLE_LEVELS[profile.role] >= ROLE_LEVELS[requiredRole];
  }, [profile]);

  // Initialize: check for existing session
  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const { data: { session: existingSession } } = await supabase.auth.getSession();
        if (!mounted) return;

        if (existingSession?.user) {
          setUser(existingSession.user);
          setSession(existingSession);
          await fetchUserData(existingSession.user.id);
        }
      } catch (err) {
        console.error('Auth init error:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    init();

    // Listen for auth state changes (token refresh, sign out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (!mounted) return;

      if (event === 'SIGNED_OUT') {
        setUser(null);
        setSession(null);
        setProfile(null);
        setTenant(null);
      } else if (event === 'TOKEN_REFRESHED' && newSession) {
        setSession(newSession);
      } else if (event === 'SIGNED_IN' && newSession?.user) {
        setUser(newSession.user);
        setSession(newSession);
        if (!profile || profile.id !== newSession.user.id) {
          await fetchUserData(newSession.user.id);
        }
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchUserData]);

  // Refresh session when app returns to foreground
  useEffect(() => {
    const subscription = AppState.addEventListener('change', async (nextState: AppStateStatus) => {
      if (nextState === 'active' && user) {
        const { data, error } = await supabase.auth.refreshSession();
        if (data?.session) {
          setSession(data.session);
        }
        if (error) {
          console.error('Session refresh error:', error);
        }
      }
    });
    return () => subscription.remove();
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        tenant,
        loading,
        signIn,
        signOut,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
