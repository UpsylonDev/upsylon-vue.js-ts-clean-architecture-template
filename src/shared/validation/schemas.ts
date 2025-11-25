import { z } from 'zod'

/**
 * Validation schema for Post entity
 * Ensures data from external APIs matches expected format
 */
export const PostSchema = z.object({
  id: z.number().int().positive(),
  userId: z.number().int().positive(),
  title: z.string().min(1).max(200),
  body: z.string().min(1).max(5000),
})

/**
 * Validation schema for array of Posts
 */
export const PostArraySchema = z.array(PostSchema)

/**
 * Type inference from schema
 */
export type ValidatedPost = z.infer<typeof PostSchema>
