import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { isSupabaseConfigured } from '../lib/config';
import {
  DEMO_APPOINTMENTS,
  DEMO_BLOCKED_DATES,
  DEMO_BUSINESS_HOURS,
  DEMO_SERVICES,
  DEMO_SETTINGS,
} from '../lib/demoData';
import {
  Appointment,
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
} from '../types';

interface PublicData {
  services: Service[];
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
  appointments: Appointment[];
  settings: BusinessSettings | null;
  loading: boolean;
  error: string | null;
  /** The tables don't exist yet (a fresh Supabase project). */
  missingTables: boolean;
  isDemo: boolean;
  refresh: () => Promise<void>;
}

export function usePublicData(): PublicData {
  const [services, setServices] = useState<Service[]>(
    isSupabaseConfigured ? [] : DEMO_SERVICES
  );
  const [businessHours, setBusinessHours] = useState<BusinessHour[]>(
    isSupabaseConfigured ? [] : DEMO_BUSINESS_HOURS
  );
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>(
    isSupabaseConfigured ? [] : DEMO_BLOCKED_DATES
  );
  const [appointments] = useState<Appointment[]>(DEMO_APPOINTMENTS);
  const [settings, setSettings] = useState<BusinessSettings | null>(
    isSupabaseConfigured ? null : DEMO_SETTINGS
  );
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);
  const [missingTables, setMissingTables] = useState(false);

  const load = async () => {
    if (!isSupabaseConfigured) {
      setServices(DEMO_SERVICES);
      setBusinessHours(DEMO_BUSINESS_HOURS);
      setBlockedDates(DEMO_BLOCKED_DATES);
      setSettings(DEMO_SETTINGS);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setMissingTables(false);
    try {
      const [servicesRes, hoursRes, blockedRes, settingsRes] = await Promise.all([
        supabase.from('services').select('*').eq('is_active', true).order('price'),
        supabase.from('business_hours').select('*').order('weekday'),
        supabase.from('blocked_dates').select('*'),
        supabase.from('business_settings').select('*').limit(1).maybeSingle(),
      ]);

      if (servicesRes.error) throw servicesRes.error;
      if (hoursRes.error) throw hoursRes.error;
      if (blockedRes.error) throw blockedRes.error;
      if (settingsRes.error) throw settingsRes.error;

      setServices(servicesRes.data ?? []);
      setBusinessHours(hoursRes.data ?? []);
      setBlockedDates(blockedRes.data ?? []);
      setSettings(settingsRes.data ?? null);
    } catch (err: any) {
      setError(err?.message ?? 'Failed to load data');
      setMissingTables(err?.code === 'PGRST205' || err?.code === '42P01');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return {
    services,
    businessHours,
    blockedDates,
    appointments,
    settings,
    loading,
    error,
    missingTables,
    isDemo: !isSupabaseConfigured,
    refresh: load,
  };
}
