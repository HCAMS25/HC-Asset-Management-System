"use client"

/**
 * Example: Custom React Hook for Asset Management
 * Demonstrates the loading state pattern for all API calls
 */

import { useState, useEffect, useCallback } from "react"
import { ApiClient } from "@/lib/api-client"
import type { Asset, GetAssetsRequest, GetAssetsResponse } from "@/docs/api-contracts"

interface UseAssetsState {
  assets: Asset[]
  loading: boolean
  error: string | null
  pagination: {
    page: number
    pageSize: number
    totalCount: number
    totalPages: number
  } | null
  refetch: () => Promise<void>
}

export function useAssets(filters: GetAssetsRequest) {
  const [state, setState] = useState<UseAssetsState>({
    assets: [],
    loading: true,
    error: null,
    pagination: null,
    refetch: async () => {},
  })

  const fetchAssets = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }))

    try {
      const response = await ApiClient.get<GetAssetsResponse>("/assets", filters)

      setState({
        assets: response.data,
        pagination: response.pagination,
        loading: false,
        error: null,
        refetch: fetchAssets,
      })
    } catch (error: any) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: error.message || "Failed to fetch assets",
      }))
    }
  }, [JSON.stringify(filters)])

  useEffect(() => {
    fetchAssets()
  }, [fetchAssets])

  return state
}

/**
 * Hook for creating a new asset
 */
export function useCreateAsset() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createAsset = async (data: FormData) => {
    setLoading(true)
    setError(null)

    try {
      const response = await ApiClient.uploadFile("/assets", data)
      setLoading(false)
      return response
    } catch (error: any) {
      setError(error.message || "Failed to create asset")
      setLoading(false)
      throw error
    }
  }

  return { createAsset, loading, error }
}

/**
 * Hook for updating an asset
 */
export function useUpdateAsset(assetId: string) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updateAsset = async (data: any) => {
    setLoading(true)
    setError(null)

    try {
      const response = await ApiClient.patch(`/assets/${assetId}`, data)
      setLoading(false)
      return response
    } catch (error: any) {
      setError(error.message || "Failed to update asset")
      setLoading(false)
      throw error
    }
  }

  return { updateAsset, loading, error }
}
