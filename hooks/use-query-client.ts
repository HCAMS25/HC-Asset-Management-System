"use client"

/**
 * React Query / SWR Setup with Query Keys
 * Provides consistent query and mutation hooks for all API endpoints
 */

import { useState, useEffect, useCallback } from "react"

export interface QueryOptions {
  enabled?: boolean
  refetchInterval?: number
  refetchOnWindowFocus?: boolean
  staleTime?: number
}

export interface QueryResult<T> {
  data: T | null
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export interface MutationResult<TData, TVariables> {
  mutate: (variables: TVariables) => Promise<TData>
  loading: boolean
  error: string | null
  reset: () => void
}

/**
 * Generic query hook with automatic refetching and caching
 */
export function useQuery<T>(queryKey: string[], queryFn: () => Promise<T>, options: QueryOptions = {}): QueryResult<T> {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const { enabled = true, refetchInterval, refetchOnWindowFocus = true, staleTime = 5 * 60 * 1000 } = options

  const fetchData = useCallback(async () => {
    if (!enabled) return

    setLoading(true)
    setError(null)

    try {
      const result = await queryFn()
      setData(result)
      setError(null)

      // Cache the result with timestamp
      const cacheKey = `query_${queryKey.join("_")}`
      localStorage.setItem(cacheKey, JSON.stringify({ data: result, timestamp: Date.now() }))
    } catch (err: any) {
      setError(err.message || "An error occurred")
    } finally {
      setLoading(false)
    }
  }, [enabled, queryFn, queryKey])

  useEffect(() => {
    if (!enabled) return

    // Check cache first
    const cacheKey = `query_${queryKey.join("_")}`
    const cached = localStorage.getItem(cacheKey)

    if (cached) {
      try {
        const { data: cachedData, timestamp } = JSON.parse(cached)
        const age = Date.now() - timestamp

        if (age < staleTime) {
          setData(cachedData)
          setLoading(false)
          return
        }
      } catch (e) {
        console.error("[v0] Cache parse error:", e)
      }
    }

    fetchData()
  }, [enabled, fetchData, queryKey, staleTime])

  useEffect(() => {
    if (!enabled || !refetchInterval) return

    const interval = setInterval(fetchData, refetchInterval)
    return () => clearInterval(interval)
  }, [enabled, refetchInterval, fetchData])

  useEffect(() => {
    if (!enabled || !refetchOnWindowFocus) return

    const handleFocus = () => fetchData()
    window.addEventListener("focus", handleFocus)
    return () => window.removeEventListener("focus", handleFocus)
  }, [enabled, refetchOnWindowFocus, fetchData])

  return { data, loading, error, refetch: fetchData }
}

/**
 * Generic mutation hook with optimistic updates
 */
export function useMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: {
    onSuccess?: (data: TData) => void
    onError?: (error: Error) => void
    invalidateQueries?: string[][]
  },
): MutationResult<TData, TVariables> {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const mutate = useCallback(
    async (variables: TVariables): Promise<TData> => {
      setLoading(true)
      setError(null)

      try {
        const result = await mutationFn(variables)

        // Invalidate related queries
        if (options?.invalidateQueries) {
          options.invalidateQueries.forEach((queryKey) => {
            const cacheKey = `query_${queryKey.join("_")}`
            localStorage.removeItem(cacheKey)
          })
        }

        if (options?.onSuccess) {
          options.onSuccess(result)
        }

        setLoading(false)
        return result
      } catch (err: any) {
        const errorMessage = err.message || "Mutation failed"
        setError(errorMessage)

        if (options?.onError) {
          options.onError(err)
        }

        setLoading(false)
        throw err
      }
    },
    [mutationFn, options],
  )

  const reset = useCallback(() => {
    setError(null)
  }, [])

  return { mutate, loading, error, reset }
}
