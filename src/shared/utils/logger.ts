/**
 * Centralized logging utility
 * Handles different log levels and environments
 */
export class Logger {
  /**
   * Log error messages
   * In production, these should be sent to a monitoring service (e.g., Sentry)
   */
  static error(message: string, context?: Record<string, unknown>): void {
    if (import.meta.env.PROD) {
      // In production, send to monitoring service
      // Example: Sentry.captureException(new Error(message), { extra: context })
      console.error(message, context)
    } else {
      // In development, log to console with full context
      console.error(`[ERROR] ${message}`, context)
    }
  }

  /**
   * Log warning messages
   */
  static warn(message: string, context?: Record<string, unknown>): void {
    if (import.meta.env.DEV) {
      console.warn(`[WARN] ${message}`, context)
    }
  }

  /**
   * Log info messages (development only)
   */
  static info(message: string, context?: Record<string, unknown>): void {
    if (import.meta.env.DEV) {
      console.info(`[INFO] ${message}`, context)
    }
  }

  /**
   * Log debug messages (development only)
   */
  static debug(message: string, context?: Record<string, unknown>): void {
    if (import.meta.env.DEV) {
      console.debug(`[DEBUG] ${message}`, context)
    }
  }

  /**
   * Log security-related events
   * These should always be logged and monitored
   */
  static security(event: string, details?: Record<string, unknown>): void {
    const logEntry = {
      type: 'security',
      event,
      timestamp: new Date().toISOString(),
      ...details,
    }

    if (import.meta.env.PROD) {
      // In production, send to security monitoring service
      console.warn('[SECURITY]', logEntry)
    } else {
      console.warn('[SECURITY]', logEntry)
    }
  }
}
