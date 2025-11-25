import { z } from 'zod'

/**
 * Environment variables schema
 * Validates all required environment variables at application startup
 */
const envSchema = z.object({
  // Application
  VITE_APP_TITLE: z.string().default('Upsylon Vue.js 3 DDD Template'),

  // API Configuration
  VITE_API_URL: z.string().url().default('https://jsonplaceholder.typicode.com'),
  VITE_API_TIMEOUT: z.coerce.number().default(30000),

  // Feature Flags
  VITE_ENABLE_ANALYTICS: z
    .enum(['true', 'false'])
    .default('false')
    .transform((val) => val === 'true'),
  VITE_ENABLE_DEBUG: z
    .enum(['true', 'false'])
    .default('false')
    .transform((val) => val === 'true'),
})

export type Env = z.infer<typeof envSchema>

/**
 * Validates environment variables
 * Throws an error if validation fails
 */
function validateEnv(): Env {
  const result = envSchema.safeParse(import.meta.env)

  if (!result.success) {
    console.error('❌ Invalid environment variables:', result.error.format())
    throw new Error(
      'Invalid environment configuration. Please check your .env file and ensure all required variables are set correctly.'
    )
  }

  // Log successful validation in development
  if (import.meta.env.DEV) {
    console.log('✅ Environment variables validated successfully')
  }

  return result.data
}

/**
 * Validated environment variables
 * Use this throughout the application instead of import.meta.env
 */
export const env = validateEnv()
