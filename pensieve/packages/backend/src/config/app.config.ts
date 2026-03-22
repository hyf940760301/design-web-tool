export const APP_CONFIG = {
  port: parseInt(process.env.PORT || '3001', 10),
  isProduction: process.env.NODE_ENV === 'production',

  cors: {
    devOrigins: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  },

  throttle: {
    auth: { ttl: 60_000, limit: 10 },
    fabParse: { ttl: 60_000, limit: 30 },
    aiCoach: { ttl: 60_000, limit: 30 },
    aiGenerate: { ttl: 60_000, limit: 20 },
  },

  timeouts: {
    aiGenerate: 120_000,
    codeExport: 60_000,
    fabParse: 30_000,
  },

  token: {
    ttl: 24 * 60 * 60 * 1000,
  },

  websocket: {
    heartbeatInterval: 15_000,
    heartbeatTimeout: 30_000,
  },

  idempotency: {
    ttl: 10 * 60 * 1000,
  },

  upload: {
    maxFileSize: 10 * 1024 * 1024,
  },
} as const;
