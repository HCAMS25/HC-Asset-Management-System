/**
 * Enhanced API Service Layer
 * Provides typed methods for all FAMS endpoints with error handling
 */

import { ApiClient } from "./api-client"
import type * as API from "@/docs/api-contracts"

export class ApiService {
  // ==================== ASSETS ====================
  static async getAssets(params: API.GetAssetsRequest): Promise<API.GetAssetsResponse> {
    return ApiClient.get<API.GetAssetsResponse>("/api/assets", params)
  }

  static async getAssetById(id: string): Promise<API.GetAssetByIdResponse> {
    return ApiClient.get<API.GetAssetByIdResponse>(`/api/assets/${id}`)
  }

  static async createAsset(data: FormData): Promise<API.CreateAssetResponse> {
    return ApiClient.uploadFile<API.CreateAssetResponse>("/api/assets", data)
  }

  static async updateAsset(id: string, data: API.UpdateAssetRequest): Promise<API.UpdateAssetResponse> {
    return ApiClient.patch<API.UpdateAssetResponse>(`/api/assets/${id}`, data)
  }

  static async deleteAsset(id: string): Promise<API.DeleteAssetResponse> {
    return ApiClient.delete<API.DeleteAssetResponse>(`/api/assets/${id}`)
  }

  static async bulkUploadAssets(file: File, validateOnly?: boolean): Promise<API.BulkUploadAssetsResponse> {
    const formData = new FormData()
    formData.append("file", file)
    if (validateOnly) formData.append("validateOnly", "true")
    return ApiClient.uploadFile<API.BulkUploadAssetsResponse>("/api/assets/bulk-upload", formData)
  }

  // ==================== DEPRECIATION ====================
  static async runDepreciation(data: API.RunDepreciationRequest): Promise<API.RunDepreciationResponse> {
    return ApiClient.post<API.RunDepreciationResponse>("/api/depreciation/run", data)
  }

  static async getDepreciationSchedule(
    params: API.GetDepreciationScheduleRequest,
  ): Promise<API.GetDepreciationScheduleResponse> {
    return ApiClient.get<API.GetDepreciationScheduleResponse>("/api/depreciation/schedule", params)
  }

  // ==================== DISPOSALS ====================
  static async createDisposal(data: API.CreateDisposalRequest): Promise<API.CreateDisposalResponse> {
    const formData = new FormData()
    formData.append("assetId", data.assetId)
    formData.append("disposalType", data.disposalType)
    formData.append("reason", data.reason)
    formData.append("proposedDate", data.proposedDate)
    if (data.proposedProceeds) formData.append("proposedProceeds", data.proposedProceeds.toString())
    data.attachments.forEach((file) => formData.append("attachments", file))
    return ApiClient.uploadFile<API.CreateDisposalResponse>("/api/disposals", formData)
  }

  static async getDisposals(params: API.GetDisposalsRequest): Promise<API.GetDisposalsResponse> {
    return ApiClient.get<API.GetDisposalsResponse>("/api/disposals", params)
  }

  static async getDisposalById(id: string): Promise<API.GetDisposalByIdResponse> {
    return ApiClient.get<API.GetDisposalByIdResponse>(`/api/disposals/${id}`)
  }

  static async approveDisposal(id: string, data: API.ApproveDisposalRequest): Promise<API.ApproveDisposalResponse> {
    return ApiClient.post<API.ApproveDisposalResponse>(`/api/disposals/${id}/approve`, data)
  }

  static async rejectDisposal(id: string, data: API.RejectDisposalRequest): Promise<API.RejectDisposalResponse> {
    return ApiClient.post<API.RejectDisposalResponse>(`/api/disposals/${id}/reject`, data)
  }

  static async completeDisposal(id: string, data: API.CompleteDisposalRequest): Promise<API.CompleteDisposalResponse> {
    return ApiClient.post<API.CompleteDisposalResponse>(`/api/disposals/${id}/complete`, data)
  }

  // ==================== TRANSFERS ====================
  static async createTransfer(data: API.CreateTransferRequest): Promise<API.CreateTransferResponse> {
    return ApiClient.post<API.CreateTransferResponse>("/api/transfers", data)
  }

  static async getTransfers(params: API.GetTransfersRequest): Promise<API.GetTransfersResponse> {
    return ApiClient.get<API.GetTransfersResponse>("/api/transfers", params)
  }

  static async getTransferById(id: string): Promise<API.GetTransferByIdResponse> {
    return ApiClient.get<API.GetTransferByIdResponse>(`/api/transfers/${id}`)
  }

  static async approveTransfer(id: string, data: API.ApproveTransferRequest): Promise<API.ApproveTransferResponse> {
    return ApiClient.post<API.ApproveTransferResponse>(`/api/transfers/${id}/approve`, data)
  }

  static async rejectTransfer(id: string, data: API.RejectTransferRequest): Promise<API.RejectTransferResponse> {
    return ApiClient.post<API.RejectTransferResponse>(`/api/transfers/${id}/reject`, data)
  }

  // ==================== REVALUATIONS ====================
  static async createRevaluation(data: API.CreateRevaluationRequest): Promise<API.CreateRevaluationResponse> {
    const formData = new FormData()
    formData.append("assetId", data.assetId)
    formData.append("valuationDate", data.valuationDate)
    formData.append("valuationMethod", data.valuationMethod)
    formData.append("newFairValue", data.newFairValue.toString())
    formData.append("valuerName", data.valuerName)
    formData.append("valuationCertificate", data.valuationCertificate)
    return ApiClient.uploadFile<API.CreateRevaluationResponse>("/api/revaluations", formData)
  }

  static async getRevaluations(params: API.GetRevaluationsRequest): Promise<API.GetRevaluationsResponse> {
    return ApiClient.get<API.GetRevaluationsResponse>("/api/revaluations", params)
  }

  static async getRevaluationById(id: string): Promise<API.GetRevaluationByIdResponse> {
    return ApiClient.get<API.GetRevaluationByIdResponse>(`/api/revaluations/${id}`)
  }

  static async approveRevaluation(
    id: string,
    data: API.ApproveRevaluationRequest,
  ): Promise<API.ApproveRevaluationResponse> {
    return ApiClient.post<API.ApproveRevaluationResponse>(`/api/revaluations/${id}/approve`, data)
  }

  static async rejectRevaluation(
    id: string,
    data: API.RejectRevaluationRequest,
  ): Promise<API.RejectRevaluationResponse> {
    return ApiClient.post<API.RejectRevaluationResponse>(`/api/revaluations/${id}/reject`, data)
  }

  // ==================== VERIFICATION ====================
  static async createVerificationExercise(
    data: API.CreateVerificationExerciseRequest,
  ): Promise<API.CreateVerificationExerciseResponse> {
    return ApiClient.post<API.CreateVerificationExerciseResponse>("/api/verification/exercises", data)
  }

  static async getVerificationExercises(): Promise<API.GetVerificationExercisesResponse> {
    return ApiClient.get<API.GetVerificationExercisesResponse>("/api/verification/exercises")
  }

  static async getVerificationExerciseById(id: string): Promise<API.GetVerificationExerciseByIdResponse> {
    return ApiClient.get<API.GetVerificationExerciseByIdResponse>(`/api/verification/exercises/${id}`)
  }

  static async verifyAsset(
    exerciseId: string,
    assetId: string,
    data: API.VerifyAssetRequest,
  ): Promise<API.VerifyAssetResponse> {
    const formData = new FormData()
    formData.append("status", data.status)
    if (data.actualLocation) formData.append("actualLocation", data.actualLocation)
    if (data.condition) formData.append("condition", data.condition)
    if (data.notes) formData.append("notes", data.notes)
    formData.append("verifiedBy", data.verifiedBy)
    if (data.photos) {
      data.photos.forEach((photo) => formData.append("photos", photo))
    }
    return ApiClient.uploadFile<API.VerifyAssetResponse>(
      `/api/verification/exercises/${exerciseId}/assets/${assetId}/verify`,
      formData,
    )
  }

  static async resolveException(
    exerciseId: string,
    exceptionId: string,
    data: API.ResolveExceptionRequest,
  ): Promise<API.ResolveExceptionResponse> {
    return ApiClient.post<API.ResolveExceptionResponse>(
      `/api/verification/exercises/${exerciseId}/exceptions/${exceptionId}/resolve`,
      data,
    )
  }

  static async closeVerificationExercise(
    id: string,
    data: API.CloseVerificationExerciseRequest,
  ): Promise<API.CloseVerificationExerciseResponse> {
    return ApiClient.post<API.CloseVerificationExerciseResponse>(`/api/verification/exercises/${id}/close`, data)
  }

  // ==================== REPORTS ====================
  static async generateReport(data: API.GenerateReportRequest): Promise<API.GenerateReportResponse> {
    return ApiClient.post<API.GenerateReportResponse>("/api/reports/generate", data)
  }

  static async getIPSASPPESchedule(params: API.GetIPSASPPEScheduleRequest): Promise<API.GetIPSASPPEScheduleResponse> {
    return ApiClient.get<API.GetIPSASPPEScheduleResponse>("/api/reports/ipsas-ppe-schedule", params)
  }

  // ==================== AUDIT ====================
  static async getAuditLogs(params: API.GetAuditLogsRequest): Promise<API.GetAuditLogsResponse> {
    return ApiClient.get<API.GetAuditLogsResponse>("/api/audit-logs", params)
  }

  static async getAuditLogById(id: string): Promise<API.GetAuditLogByIdResponse> {
    return ApiClient.get<API.GetAuditLogByIdResponse>(`/api/audit-logs/${id}`)
  }

  // ==================== ADMIN ====================
  static async getSystemSettings(): Promise<API.GetSystemSettingsResponse> {
    return ApiClient.get<API.GetSystemSettingsResponse>("/api/admin/settings")
  }

  static async updateSystemSettings(data: API.UpdateSystemSettingsRequest): Promise<API.UpdateSystemSettingsResponse> {
    return ApiClient.patch<API.UpdateSystemSettingsResponse>("/api/admin/settings", data)
  }

  static async getLookupValues(category?: string): Promise<API.GetLookupValuesResponse> {
    return ApiClient.get<API.GetLookupValuesResponse>("/api/admin/lookup-values", { category })
  }

  static async createLookupValue(data: API.CreateLookupValueRequest): Promise<API.CreateLookupValueResponse> {
    return ApiClient.post<API.CreateLookupValueResponse>("/api/admin/lookup-values", data)
  }

  static async updateLookupValue(
    id: string,
    data: API.UpdateLookupValueRequest,
  ): Promise<API.UpdateLookupValueResponse> {
    return ApiClient.patch<API.UpdateLookupValueResponse>(`/api/admin/lookup-values/${id}`, data)
  }

  // ==================== AUTH ====================
  static async login(credentials: API.LoginRequest): Promise<API.LoginResponse> {
    return ApiClient.post<API.LoginResponse>("/api/auth/login", credentials)
  }

  static async logout(): Promise<API.LogoutResponse> {
    return ApiClient.post<API.LogoutResponse>("/api/auth/logout", {})
  }

  static async getCurrentUser(): Promise<API.GetUserProfileResponse> {
    return ApiClient.get<API.GetUserProfileResponse>("/api/users/me")
  }
}
