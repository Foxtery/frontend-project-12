import * as Sentry from '@sentry/react'

const dsn = import.meta.env.VITE_SENTRY_DSN?.trim()
const environment = import.meta.env.MODE

// Текст ошибки, URL и контекст могут содержать данные чата.
function beforeSend({ event_id, timestamp, exception }) {
  const values = exception?.values?.map(({ type, stacktrace }) => ({
    type: /^(Type|Range|Reference|Syntax|URI|Eval)?Error$/.test(type) ? type : 'Error',
    value: '[Filtered]',
    stacktrace: {
      frames: stacktrace?.frames?.map(({ lineno, colno }) => ({
        filename: 'app.js', lineno, colno,
      })),
    },
  }))
  if (!values?.length) return null
  return { event_id, timestamp, environment, platform: 'javascript', exception: { values } }
}

if (dsn) {
  Sentry.init({
    dsn,
    environment,
    sendDefaultPii: false,
    defaultIntegrations: false,
    integrations: [Sentry.globalHandlersIntegration(), Sentry.dedupeIntegration()],
    sendClientReports: false,
    maxBreadcrumbs: 0,
    beforeSend,
  })
}

export const rootOptions = dsn ? {
  onUncaughtError: Sentry.reactErrorHandler(),
  onCaughtError: Sentry.reactErrorHandler(),
  onRecoverableError: Sentry.reactErrorHandler(),
} : undefined
