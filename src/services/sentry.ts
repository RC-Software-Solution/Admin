// Error reporting with Sentry (go-live O1). OFF unless VITE_SENTRY_DSN is set at build time: without it the
// guarded code below is dead, so the build drops the SDK entirely and nothing is ever sent.
//
// Build-time env: VITE_SENTRY_DSN (empty = off), VITE_SENTRY_ENVIRONMENT (staging or production; default: the
// Vite mode), VITE_SENTRY_RELEASE (e.g. the git SHA). The CSP allows the DSN's ingest host only when it is set
// (deploy/sentryEnv.ts). No session replay, no performance tracing, no DOM-click breadcrumbs, and every event
// goes through the personal-data scrubber (./sentryScrub.ts).
import * as Sentry from "@sentry/react";
import { scrubBreadcrumb, scrubEvent } from "./sentryScrub.ts";

export function initSentry(): boolean {
  if (!import.meta.env.VITE_SENTRY_DSN) return false;
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN.trim(),
    environment: import.meta.env.VITE_SENTRY_ENVIRONMENT || import.meta.env.MODE,
    release: import.meta.env.VITE_SENTRY_RELEASE || undefined,
    // SDK v11 replaced sendDefaultPii with dataCollection, whose defaults collect everything: turn it all off
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: true, // values under sensitive keys (search, email, phone...) are filtered by scrubEvent
      graphQL: { document: false, variables: false },
      genAI: { inputs: false, outputs: false },
      mcp: { inputs: false, outputs: false },
      databaseQueryData: false,
      queues: false,
      stackFrameVariables: false,
    },
    // Replay and tracing integrations are never added; the rates are 0 as a second lock
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
    integrations: (defaults) => [
      ...defaults.filter((i) => i.name !== "Breadcrumbs"),
      // Click breadcrumbs describe the element clicked, which can carry a customer's name (aria-label, title)
      Sentry.breadcrumbsIntegration({ dom: false }),
    ],
    maxBreadcrumbs: 50,
    beforeSend: scrubEvent,
    beforeBreadcrumb: scrubBreadcrumb,
  });
  return true;
}

/** Report an error the app caught itself (the render-error screen). No-op when Sentry is off. */
export function reportError(error: unknown, componentStack?: string | null) {
  if (!import.meta.env.VITE_SENTRY_DSN) return;
  Sentry.captureException(error, componentStack ? { contexts: { react: { componentStack } } } : undefined);
}
