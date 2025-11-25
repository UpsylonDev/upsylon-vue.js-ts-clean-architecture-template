import type { Post } from '../domain/Post'
import type { PostRepository } from '../domain/PostRepository'
import { PostArraySchema } from '@/shared/validation/schemas'
import { ApiError, ValidationError } from '@/shared/errors/ApiError'
import { Logger } from '@/shared/utils/logger'
import { env } from '@/config/env'

export class HttpJsonPlaceholderPostRepository implements PostRepository {
  private readonly baseUrl = env.VITE_API_URL

  async getAll(): Promise<Post[]> {
    try {
      const response = await fetch(`${this.baseUrl}/posts`)

      if (!response.ok) {
        // Log technical details
        Logger.error('API request failed', {
          url: `${this.baseUrl}/posts`,
          status: response.status,
          statusText: response.statusText,
        })

        // Throw user-friendly error
        throw new ApiError(
          `HTTP ${response.status}: ${response.statusText}`,
          response.status,
          'Impossible de charger les articles. Veuillez réessayer plus tard.'
        )
      }

      const rawData = await response.json()

      // Validate data with Zod
      const validationResult = PostArraySchema.safeParse(rawData)

      if (!validationResult.success) {
        Logger.error('API validation error', {
          error: validationResult.error.format(),
        })

        throw new ValidationError(
          'Invalid data format received from API',
          'Les données reçues sont invalides.'
        )
      }

      return validationResult.data
    } catch (error) {
      // Re-throw ApiError and ValidationError as-is
      if (error instanceof ApiError || error instanceof ValidationError) {
        throw error
      }

      // Handle network errors
      Logger.error('Network error', { error })
      throw new ApiError(
        'Network error',
        0,
        'Erreur de connexion. Vérifiez votre connexion internet.'
      )
    }
  }
}
