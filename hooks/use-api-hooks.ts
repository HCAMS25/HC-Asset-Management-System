"use client"

/**
 * Typed API Hooks for all FAMS endpoints
 * Uses React Query patterns with proper query keys and mutations
 */

import { useQuery, useMutation } from "./use-query-client"
import { ApiService } from "@/lib/api-service"
import type * as API from "@/docs/api-contracts"

// ==================== QUERY KEYS ====================
export const QUERY_KEYS = {
  assets: (filters?: API.GetAssetsRequest) => ["assets", filters] as const,
  assetById: (id: string) => ["assets", id] as const,
  disposals: (filters?: API.GetDisposalsRequest) => ["disposals", filters] as const,
  disposalById: (id: string) => ["disposals", id] as const,
  transfers: (filters?: API.GetTransfersRequest) => ["transfers", filters] as const,
  transferById: (id: string) => ["transfers", id] as const,
  revaluations: (filters?: API.GetRevaluationsRequest) => ["revaluations", filters] as const,
  revaluationById: (id: string) => ["revaluations", id] as const,
  verificationExercises: () => ["verification", "exercises"] as const,
  verificationExerciseById: (id: string) => ["verification", "exercises", id] as const,
  depreciationSchedule: (filters?: API.GetDepreciationScheduleRequest) =>
    ["depreciation", "schedule", filters] as const,
  ipsasPPESchedule: (params: API.GetIPSASPPEScheduleRequest) => ["reports", "ipsas-ppe", params] as const,
  auditLogs: (filters?: API.GetAuditLogsRequest) => ["audit-logs", filters] as const,
  systemSettings: () => ["admin", "settings"] as const,
  lookupValues: (category?: string) => ["admin", "lookup-values", category] as const,
  currentUser: () => ["auth", "me"] as const,
}

// ==================== ASSETS ====================
export function useAssets(filters: API.GetAssetsRequest = {}) {
  return useQuery(QUERY_KEYS.assets(filters), () => ApiService.getAssets(filters), {
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

export function useAssetById(id: string) {
  return useQuery(QUERY_KEYS.assetById(id), () => ApiService.getAssetById(id))
}

export function useCreateAsset() {
  return useMutation((formData: FormData) => ApiService.createAsset(formData), {
    onSuccess: () => console.log("[v0] Asset created successfully"),
    invalidateQueries: [QUERY_KEYS.assets()],
  })
}

export function useUpdateAsset(id: string) {
  return useMutation((data: API.UpdateAssetRequest) => ApiService.updateAsset(id, data), {
    invalidateQueries: [QUERY_KEYS.assetById(id), QUERY_KEYS.assets()],
  })
}

export function useDeleteAsset() {
  return useMutation((id: string) => ApiService.deleteAsset(id), {
    invalidateQueries: [QUERY_KEYS.assets()],
  })
}

export function useBulkUploadAssets() {
  return useMutation(
    ({ file, validateOnly }: { file: File; validateOnly?: boolean }) => ApiService.bulkUploadAssets(file, validateOnly),
    {
      invalidateQueries: [QUERY_KEYS.assets()],
    },
  )
}

// ==================== DEPRECIATION ====================
export function useRunDepreciation() {
  return useMutation((data: API.RunDepreciationRequest) => ApiService.runDepreciation(data), {
    invalidateQueries: [QUERY_KEYS.depreciationSchedule(), QUERY_KEYS.assets()],
  })
}

export function useDepreciationSchedule(filters: API.GetDepreciationScheduleRequest = {}) {
  return useQuery(QUERY_KEYS.depreciationSchedule(filters), () => ApiService.getDepreciationSchedule(filters))
}

// ==================== DISPOSALS ====================
export function useDisposals(filters: API.GetDisposalsRequest = {}) {
  return useQuery(QUERY_KEYS.disposals(filters), () => ApiService.getDisposals(filters))
}

export function useDisposalById(id: string) {
  return useQuery(QUERY_KEYS.disposalById(id), () => ApiService.getDisposalById(id))
}

export function useCreateDisposal() {
  return useMutation((data: API.CreateDisposalRequest) => ApiService.createDisposal(data), {
    invalidateQueries: [QUERY_KEYS.disposals()],
  })
}

export function useApproveDisposal(id: string) {
  return useMutation((data: API.ApproveDisposalRequest) => ApiService.approveDisposal(id, data), {
    invalidateQueries: [QUERY_KEYS.disposalById(id), QUERY_KEYS.disposals()],
  })
}

export function useRejectDisposal(id: string) {
  return useMutation((data: API.RejectDisposalRequest) => ApiService.rejectDisposal(id, data), {
    invalidateQueries: [QUERY_KEYS.disposalById(id), QUERY_KEYS.disposals()],
  })
}

export function useCompleteDisposal(id: string) {
  return useMutation((data: API.CompleteDisposalRequest) => ApiService.completeDisposal(id, data), {
    invalidateQueries: [QUERY_KEYS.disposalById(id), QUERY_KEYS.disposals(), QUERY_KEYS.assets()],
  })
}

// ==================== TRANSFERS ====================
export function useTransfers(filters: API.GetTransfersRequest = {}) {
  return useQuery(QUERY_KEYS.transfers(filters), () => ApiService.getTransfers(filters))
}

export function useCreateTransfer() {
  return useMutation((data: API.CreateTransferRequest) => ApiService.createTransfer(data), {
    invalidateQueries: [QUERY_KEYS.transfers()],
  })
}

export function useApproveTransfer(id: string) {
  return useMutation((data: API.ApproveTransferRequest) => ApiService.approveTransfer(id, data), {
    invalidateQueries: [QUERY_KEYS.transfers()],
  })
}

// ==================== REVALUATIONS ====================
export function useRevaluations(filters: API.GetRevaluationsRequest = {}) {
  return useQuery(QUERY_KEYS.revaluations(filters), () => ApiService.getRevaluations(filters))
}

export function useCreateRevaluation() {
  return useMutation((data: API.CreateRevaluationRequest) => ApiService.createRevaluation(data), {
    invalidateQueries: [QUERY_KEYS.revaluations()],
  })
}

export function useApproveRevaluation(id: string) {
  return useMutation((data: API.ApproveRevaluationRequest) => ApiService.approveRevaluation(id, data), {
    invalidateQueries: [QUERY_KEYS.revaluationById(id), QUERY_KEYS.revaluations(), QUERY_KEYS.assets()],
  })
}

// ==================== VERIFICATION ====================
export function useVerificationExercises() {
  return useQuery(QUERY_KEYS.verificationExercises(), () => ApiService.getVerificationExercises())
}

export function useVerificationExerciseById(id: string) {
  return useQuery(QUERY_KEYS.verificationExerciseById(id), () => ApiService.getVerificationExerciseById(id), {
    refetchInterval: 30000, // Refetch every 30 seconds for real-time updates
  })
}

export function useCreateVerificationExercise() {
  return useMutation((data: API.CreateVerificationExerciseRequest) => ApiService.createVerificationExercise(data), {
    invalidateQueries: [QUERY_KEYS.verificationExercises()],
  })
}

// ==================== AUTH ====================
export function useCurrentUser() {
  return useQuery(QUERY_KEYS.currentUser(), () => ApiService.getCurrentUser(), {
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}
