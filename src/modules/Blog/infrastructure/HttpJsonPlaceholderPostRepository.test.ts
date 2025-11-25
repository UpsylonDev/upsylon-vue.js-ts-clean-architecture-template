import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { HttpJsonPlaceholderPostRepository } from './HttpJsonPlaceholderPostRepository'
import { ApiError, ValidationError } from '@/shared/errors/ApiError'
import type { Post } from '../domain/Post'

// Mock the env module
vi.mock('@/config/env', () => ({
  env: {
    VITE_API_URL: 'https://jsonplaceholder.typicode.com',
  },
}))

// Mock the logger to avoid console output in tests
vi.mock('@/shared/utils/logger', () => ({
  Logger: {
    error: vi.fn(),
    warn: vi.fn(),
    info: vi.fn(),
    debug: vi.fn(),
    security: vi.fn(),
  },
}))

describe('HttpJsonPlaceholderPostRepository', () => {
  let repository: HttpJsonPlaceholderPostRepository

  beforeEach(() => {
    repository = new HttpJsonPlaceholderPostRepository()
    globalThis.fetch = vi.fn()
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  it('should fetch posts successfully', async () => {
    const mockPosts: Post[] = [
      { id: 1, title: 'Post 1', body: 'Body 1', userId: 1 },
      { id: 2, title: 'Post 2', body: 'Body 2', userId: 1 },
    ]

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockPosts,
    } as Response)

    const posts = await repository.getAll()

    expect(fetch).toHaveBeenCalledWith('https://jsonplaceholder.typicode.com/posts')
    expect(posts).toEqual(mockPosts)
  })

  it('should throw ApiError when fetch fails', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found',
    } as Response)

    await expect(repository.getAll()).rejects.toThrow(ApiError)

    try {
      await repository.getAll()
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError)
      expect((error as ApiError).userMessage).toBe(
        'Impossible de charger les articles. Veuillez réessayer plus tard.'
      )
    }
  })

  it('should throw ValidationError when data is invalid', async () => {
    const invalidData = [
      { id: 'invalid', title: 'Post 1', body: 'Body 1', userId: 1 }, // id should be number
    ]

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => invalidData,
    } as Response)

    await expect(repository.getAll()).rejects.toThrow(ValidationError)
  })

  it('should throw ApiError on network error', async () => {
    vi.mocked(fetch).mockRejectedValue(new Error('Network error'))

    await expect(repository.getAll()).rejects.toThrow(ApiError)

    try {
      await repository.getAll()
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError)
      expect((error as ApiError).userMessage).toBe(
        'Erreur de connexion. Vérifiez votre connexion internet.'
      )
    }
  })

  it('should validate post data constraints', async () => {
    const invalidPosts = [
      {
        id: 1,
        userId: 1,
        title: '', // Empty title should fail
        body: 'Body 1',
      },
    ]

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => invalidPosts,
    } as Response)

    await expect(repository.getAll()).rejects.toThrow(ValidationError)
  })
})
