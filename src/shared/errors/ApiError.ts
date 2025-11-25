/**
 * Custom error class for API-related errors
 * Separates technical details from user-facing messages
 */
export class ApiError extends Error {
  public readonly statusCode: number
  public readonly userMessage: string

  constructor(message: string, statusCode: number, userMessage: string) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.userMessage = userMessage
  }
}

/**
 * Custom error class for validation errors
 */
export class ValidationError extends Error {
  public readonly userMessage: string

  constructor(message: string, userMessage: string = 'Les données reçues sont invalides.') {
    super(message)
    this.name = 'ValidationError'
    this.userMessage = userMessage
  }
}
