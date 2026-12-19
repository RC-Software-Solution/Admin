/**
 * Error reporting (go-live O1): the Sentry ingest origin the CSP must allow, from VITE_SENTRY_DSN.
 * No DSN: [] (Sentry is off and the CSP allows nothing extra). A DSN that is set but not an https:// DSN throws,
 * so a typo can't ship a console whose reports are all blocked.
 */
export function sentryOrigins(env: Record<string, string | undefined>): string[] {
  const dsn = env.VITE_SENTRY_DSN?.trim();
  if (!dsn) return [];
  const url = URL.canParse(dsn) ? new URL(dsn) : null;
  if (!url || url.protocol !== "https:" || !url.username || !/^\/\d+$/.test(url.pathname)) {
    throw new Error("VITE_SENTRY_DSN must be a Sentry DSN like https://<key>@o<org>.ingest.sentry.io/<project>");
  }
  return [url.origin];
}
