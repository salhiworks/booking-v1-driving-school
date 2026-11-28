/** Shown instead of the site in a production build without Supabase settings. */
export function SetupScreen() {
  return (
    <div className="grid min-h-screen place-items-center bg-ink-50 p-6">
      <div className="max-w-lg rounded-3xl border border-ink-100 bg-white p-10 text-center shadow-elevated">
        <h1 className="display-font text-2xl font-bold text-ink-900">
          This website isn't connected to its database yet.
        </h1>
        <p className="mt-3 text-sm text-ink-600">
          Site owner: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your hosting environment
          variables, then redeploy.
        </p>
      </div>
    </div>
  );
}
