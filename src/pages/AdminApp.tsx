import { useEffect, useState } from 'react';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { Login } from '../components/admin/Login';
import { Unauthorized } from '../components/admin/Unauthorized';
import { AdminLayout, AdminTab } from '../components/admin/AdminLayout';
import { Overview } from '../components/admin/Overview';
import { Appointments } from '../components/admin/Appointments';
import { ServicesAdmin } from '../components/admin/ServicesAdmin';
import { BusinessHoursAdmin } from '../components/admin/BusinessHoursAdmin';
import { BlockedDatesAdmin } from '../components/admin/BlockedDatesAdmin';
import { BusinessSettingsAdmin } from '../components/admin/BusinessSettingsAdmin';
import { Logo } from '../components/ui/Logo';
import { Spinner } from '../components/ui/Spinner';
import { SupabaseSetupBanner } from '../components/ui/SupabaseSetupBanner';
import { supabase } from '../lib/supabase';
import { isSupabaseConfigured } from '../lib/config';
import { BusinessSettings } from '../types';
import { DEMO_SETTINGS } from '../lib/demoData';
import { resolveTimeZone } from '../lib/businessTime';

export function AdminApp() {
  const { state, signIn, signOut } = useAdminAuth();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [settings, setSettings] = useState<BusinessSettings | null>(
    isSupabaseConfigured ? null : DEMO_SETTINGS
  );

  useEffect(() => {
    if (state.status !== 'admin') return;
    let alive = true;
    (async () => {
      const { data } = await supabase
        .from('business_settings')
        .select('*')
        .limit(1)
        .maybeSingle();
      if (alive && data) setSettings(data as BusinessSettings);
    })();
    return () => {
      alive = false;
    };
  }, [state.status]);

  if (state.status === 'loading') {
    return (
      <div className="grid min-h-screen place-items-center bg-ink-50 p-6">
        <div className="rounded-3xl border border-ink-100 bg-white p-10 text-center shadow-elevated">
          <div className="mb-4 flex justify-center">
            <Logo />
          </div>
          <Spinner className="h-5 w-5 text-navy-800" />
          <div className="mt-4 text-sm font-semibold text-ink-900">Verifying access…</div>
          <div className="mt-1 text-xs text-ink-500">
            Checking your staff permissions for the driving school workspace.
          </div>
        </div>
      </div>
    );
  }

  // When Supabase isn't connected, surface a clear preview state with the setup banner.
  if (state.status === 'unconfigured') {
    return (
      <div className="min-h-screen bg-ink-50">
        <div className="pt-6">
          <SupabaseSetupBanner variant="admin" />
        </div>
        <Login onSubmit={signIn} />
      </div>
    );
  }

  if (state.status === 'unauthenticated') {
    return <Login onSubmit={signIn} />;
  }

  if (state.status === 'unauthorized') {
    return <Unauthorized email={state.user.email ?? ''} onSignOut={signOut} />;
  }

  // "Today" in the dashboard is the business's day (device date only if the zone is invalid).
  const timeZone = resolveTimeZone(settings);

  return (
    <AdminLayout
      tab={tab}
      setTab={setTab}
      email={state.user.email ?? ''}
      onSignOut={signOut}
      businessName={settings?.business_name}
    >
      {tab === 'overview' && <Overview onJumpTab={(t) => setTab(t)} timeZone={timeZone} />}
      {tab === 'appointments' && <Appointments />}
      {tab === 'services' && <ServicesAdmin />}
      {tab === 'hours' && <BusinessHoursAdmin />}
      {tab === 'blocked' && <BlockedDatesAdmin timeZone={timeZone} />}
      {tab === 'settings' && (
        <BusinessSettingsAdmin onUpdated={(s) => setSettings(s)} />
      )}
    </AdminLayout>
  );
}
