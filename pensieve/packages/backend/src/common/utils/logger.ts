import { createLogger, format, transports } from 'winston';

const isProd = process.env.NODE_ENV === 'production';

export const winstonLogger = createLogger({
  level: isProd ? 'warn' : 'info',
  format: format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.errors({ stack: true }),
    format.json(),
  ),
  defaultMeta: { service: 'pensieve' },
  transports: [
    new transports.Console({
      format: format.combine(
        format.colorize(),
        format.printf(({ timestamp, level, message, ...meta }) => {
          const traceId = (meta as Record<string, string>).traceId || '-';
          return `[${timestamp}] ${level} [${traceId}]: ${message}`;
        }),
      ),
    }),
  ],
});
