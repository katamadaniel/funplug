import * as Sentry from "@sentry/react";

function sampleRate(value, fallback) {
  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(1, Math.max(0, parsed));
}

function redactSensitiveValues(value) {
  if (!value || typeof value !== "object") return;

  for (const [key, nestedValue] of Object.entries(value)) {
    if (/authorization|cookie|password|pass|secret|token|api[-_]?key|client[-_]?secret|private[-_]?key/i.test(key)) {
      value[key] = "[Redacted]";
    } else if (typeof nestedValue === "string") {
      value[key] = redactSensitiveText(nestedValue);
    } else if (typeof nestedValue === "object") {
      redactSensitiveValues(nestedValue);
    }
  }
}

function redactSensitiveText(text) {
  if (typeof text !== "string") return text;

  return text
    .replace(/\bhttps?:\/\/[^\s"',)\]}]+/gi, "[Redacted URL]")
    .replace(/(bearer\s+)[^\s"',)]+/gi, "$1[Redacted]")
    .replace(/((?:api[-_]?key|token|secret|password|authorization)=)[^&\s"',)]+/gi, "$1[Redacted]");
}

const dsn = process.env.REACT_APP_SENTRY_DSN;
const environment =
  process.env.REACT_APP_SENTRY_ENVIRONMENT ||
  process.env.NODE_ENV ||
  "development";

const integrations = [Sentry.browserTracingIntegration()];

if (process.env.REACT_APP_SENTRY_REPLAY_ENABLED === "true") {
  integrations.push(
    Sentry.replayIntegration({
      maskAllText: true,
      blockAllMedia: true,
      maskAllInputs: true,
    }),
  );
}

Sentry.init({
  dsn,
  enabled: Boolean(dsn),
  environment,
  release: process.env.REACT_APP_SENTRY_RELEASE,
  sendDefaultPii: false,
  enableLogs: true,
  integrations,
  tracesSampleRate: sampleRate(
    process.env.REACT_APP_SENTRY_TRACES_SAMPLE_RATE,
    process.env.NODE_ENV === "production" ? 0.1 : 1,
  ),
  replaysSessionSampleRate: 0,
  replaysOnErrorSampleRate: sampleRate(
    process.env.REACT_APP_SENTRY_REPLAY_ERROR_SAMPLE_RATE,
    0.1,
  ),
  beforeSend(event) {
    redactSensitiveValues(event);

    redactSensitiveValues(event.request?.headers);
    redactSensitiveValues(event.request?.cookies);
    redactSensitiveValues(event.request?.data);
    redactSensitiveValues(event.extra);
    redactSensitiveValues(event.contexts);

    for (const breadcrumb of event.breadcrumbs || []) {
      redactSensitiveValues(breadcrumb.data);
      if (breadcrumb.url) breadcrumb.url = "[Redacted URL]";
    }

    if (event.request?.headers) {
      delete event.request.headers.authorization;
      delete event.request.headers.cookie;
    }

    if (event.request?.url) {
      event.request.url = "[Redacted URL]";
    }

    return event;
  },
  beforeSendLog(log) {
    if (typeof log.message === "string") {
      log.message = redactSensitiveText(log.message);
    }
    redactSensitiveValues(log.attributes);
    return log;
  },
  beforeSendMetric(metric) {
    redactSensitiveValues(metric.attributes);
    return metric;
  },
});