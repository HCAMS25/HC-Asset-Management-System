import type { Pool } from "mysql2/promise"
import { BaseRepository, type PaginationParams, type QueryResult } from "./base-repository"

export interface Transfer {
  id: number
  asset_id: number
  asset_name?: string
  asset_code?: string
  old_location_id: number
  old_location_name?: string
  new_location_id: number
  new_location_name?: string
  old_custodian_id: number
  old_custodian_name?: string
  new_custodian_id: number
  new_custodian_name?: string
  transfer_type: "internal" | "inter_mda"
  reason: string
  initiated_by: number
  initiator_name?: string
  initiated_at: Date
  approval_status: "pending" | "approved" | "rejected"
  approved_by?: number
  approver_name?: string
  approved_at?: Date
  completion_status: "pending" | "completed" | "cancelled"
  completed_at?: Date
  supporting_documents?: any
  current_nbv?: number
}

export interface TransferFilters {
  approval_status?: string
  transfer_type?: string
  asset_id?: number
  location_id?: number
  initiated_by?: number
  date_from?: string
  date_to?: string
}

export class TransferRepository extends BaseRepository {
  constructor(pool: Pool) {
    super(pool)
  }

  async getAll(filters: TransferFilters = {}, pagination?: PaginationParams): Promise<QueryResult<Transfer>> {
    const baseQuery = `
      SELECT 
        t.*,
        a.asset_name,
        a.asset_code,
        a.net_book_value as current_nbv,
        ol.location_name as old_location_name,
        nl.location_name as new_location_name,
        oc.full_name as old_custodian_name,
        nc.full_name as new_custodian_name,
        ui.full_name as initiator_name,
        ua.full_name as approver_name
      FROM transfers t
      LEFT JOIN assets a ON t.asset_id = a.id
      LEFT JOIN locations ol ON t.old_location_id = ol.id
      LEFT JOIN locations nl ON t.new_location_id = nl.id
      LEFT JOIN custodians oc ON t.old_custodian_id = oc.id
      LEFT JOIN custodians nc ON t.new_custodian_id = nc.id
      LEFT JOIN users ui ON t.initiated_by = ui.id
      LEFT JOIN users ua ON t.approved_by = ua.id
    `

    const { clause, params } = this.buildWhereClauseFromFilters(filters)
    const query = `${baseQuery} ${clause} ORDER BY t.initiated_at DESC`
    const countQuery = `SELECT COUNT(*) as total FROM transfers t ${clause}`

    if (pagination) {
      return this.executePaginated<Transfer>(query, countQuery, params, pagination)
    }

    const data = await this.executeQuery<Transfer>(query, params)
    return { data }
  }

  async getById(id: number): Promise<Transfer | null> {
    const query = `
      SELECT 
        t.*,
        a.asset_name,
        a.asset_code,
        a.net_book_value as current_nbv,
        a.acquisition_cost,
        a.accumulated_depreciation,
        ol.location_name as old_location_name,
        ol.location_hierarchy as old_location_hierarchy,
        nl.location_name as new_location_name,
        nl.location_hierarchy as new_location_hierarchy,
        oc.full_name as old_custodian_name,
        oc.department_id as old_department_id,
        nc.full_name as new_custodian_name,
        nc.department_id as new_department_id,
        ui.full_name as initiator_name,
        ua.full_name as approver_name
      FROM transfers t
      LEFT JOIN assets a ON t.asset_id = a.id
      LEFT JOIN locations ol ON t.old_location_id = ol.id
      LEFT JOIN locations nl ON t.new_location_id = nl.id
      LEFT JOIN custodians oc ON t.old_custodian_id = oc.id
      LEFT JOIN custodians nc ON t.new_custodian_id = nc.id
      LEFT JOIN users ui ON t.initiated_by = ui.id
      LEFT JOIN users ua ON t.approved_by = ua.id
      WHERE t.id = ?
    `

    const results = await this.executeQuery<Transfer>(query, [id])
    return results.length > 0 ? results[0] : null
  }

  async create(transfer: Partial<Transfer>): Promise<number> {
    const query = `
      INSERT INTO transfers (
        asset_id, old_location_id, new_location_id, old_custodian_id, new_custodian_id,
        transfer_type, reason, initiated_by, supporting_documents
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `

    return this.executeInsert(query, [
      transfer.asset_id,
      transfer.old_location_id,
      transfer.new_location_id,
      transfer.old_custodian_id,
      transfer.new_custodian_id,
      transfer.transfer_type,
      transfer.reason,
      transfer.initiated_by,
      transfer.supporting_documents ? JSON.stringify(transfer.supporting_documents) : null,
    ])
  }

  async approve(id: number, approvedBy: number): Promise<void> {
    await this.executeTransaction(async (connection) => {
      // Call stored procedure to handle transfer approval
      await connection.query("CALL sp_approve_transfer(?, ?)", [id, approvedBy])
    })
  }

  async reject(id: number, approvedBy: number, rejectionReason: string): Promise<void> {
    const query = `
      UPDATE transfers 
      SET approval_status = 'rejected',
          approved_by = ?,
          approved_at = CURRENT_TIMESTAMP,
          completion_status = 'cancelled',
          reason = CONCAT(reason, ' | Rejection Reason: ', ?)
      WHERE id = ?
    `

    await this.executeUpdate(query, [approvedBy, rejectionReason, id])
  }

  async getPendingApprovals(pagination?: PaginationParams): Promise<QueryResult<Transfer>> {
    return this.getAll({ approval_status: "pending" }, pagination)
  }

  private buildWhereClauseFromFilters(filters: TransferFilters): { clause: string; params: any[] } {
    const conditions: string[] = []
    const params: any[] = []

    if (filters.approval_status) {
      conditions.push("t.approval_status = ?")
      params.push(filters.approval_status)
    }
    if (filters.transfer_type) {
      conditions.push("t.transfer_type = ?")
      params.push(filters.transfer_type)
    }
    if (filters.asset_id) {
      conditions.push("t.asset_id = ?")
      params.push(filters.asset_id)
    }
    if (filters.location_id) {
      conditions.push("(t.old_location_id = ? OR t.new_location_id = ?)")
      params.push(filters.location_id, filters.location_id)
    }
    if (filters.initiated_by) {
      conditions.push("t.initiated_by = ?")
      params.push(filters.initiated_by)
    }
    if (filters.date_from) {
      conditions.push("t.initiated_at >= ?")
      params.push(filters.date_from)
    }
    if (filters.date_to) {
      conditions.push("t.initiated_at <= ?")
      params.push(filters.date_to)
    }

    return {
      clause: conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
      params,
    }
  }
}
