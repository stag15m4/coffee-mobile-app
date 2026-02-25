import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useAuth } from '@/src/contexts/AuthContext';

export interface Shift {
  id: string;
  tenant_id: string;
  employee_id: string | null;
  employee_name: string | null;
  date: string;
  start_time: string;
  end_time: string;
  position: string | null;
  notes: string | null;
  status: 'draft' | 'published' | 'cancelled';
  acceptance: 'accepted' | 'declined' | null;
  accepted_at: string | null;
  decline_reason: string | null;
  created_at: string;
  updated_at: string;
}

/** Get the next upcoming shift for the current user. */
export function useNextShift() {
  const { tenant, user } = useAuth();
  const today = new Date().toISOString().split('T')[0];

  return useQuery({
    queryKey: ['next-shift', tenant?.id, user?.id, today],
    queryFn: async () => {
      if (!tenant?.id || !user?.id) return null;
      const { data, error } = await supabase
        .from('shifts')
        .select('*')
        .eq('tenant_id', tenant.id)
        .eq('employee_id', user.id)
        .gte('date', today)
        .neq('status', 'cancelled')
        .order('date', { ascending: true })
        .order('start_time', { ascending: true })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data as Shift | null;
    },
    enabled: !!tenant?.id && !!user?.id,
    staleTime: 2 * 60_000,
  });
}
