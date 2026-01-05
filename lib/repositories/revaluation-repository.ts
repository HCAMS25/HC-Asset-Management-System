import type { Pool } from "mysql2/promise"
import { BaseRepository, type PaginationParams, type QueryResult } from "./base-repository"

export interface Revaluation {
  id: number
  asset_id: number
  asset_name?: string
  asset_code?: string
  valuation_date: Date
  valuation_method: string
  current_net_book_value: number
  new_fair_value: number
  revaluation_surplus: number
  valuer_id: number
  valuer_name?: string
  valuation_certificate_url?: string
  remaining_useful_life?: number
  initiated_by: number
  initiator_name?: string
  initiated_at: Date
  approval_status: "pending" | "approved" | "rejected"
  approved_by?: number
  approver_name?: string
  approved_at?: Date
  notes?: string
}

export interface RevaluationFilters {
  approval_status?: string
  valuation_method?: string
  asset_id?: number
  valuer_id?: number
  date_from?: string
  date_to?: string
}

export class RevaluationRepository extends BaseRepository {
  constructor(pool: Pool) {
    super(pool)
  }

  async getAll(filters: RevaluationFilters = {}, pagination?: PaginationParams): Promise<QueryResult<Revaluation>> {
    const baseQuery = `
      SELECT 
        r.*,
        a.asset_name,
        a.asset_code,
        v.full_name as valuer_name,
        v.professional_body,
        ui.full_name as initiator_name,
        ua.full_name as approver_name
      FROM revaluations r
      LEFT JOIN assets a ON r.asset_id = a.id
      LEFT JOIN valuers v ON r.valuer_id = v.id
      LEFT JOIN users ui ON r.initiated_by = ui.id
      LEFT JOIN users ua ON r.approved_by = ua.id
    `

    const { clause, params } = this.buildWhereClauseFromFilters(filters)
    const query = `${baseQuery} ${clause} ORDER BY r.valuation_date DESC`
    const countQuery = `SELECT COUNT(*) as total FROM revaluations r ${clause}`

    if (pagination) {
      return this.executePaginated<Revaluation>(query, countQuery, params, pagination)
    }

    const data = await this.executeQuery<Revaluation>(query, params)
    return { data }
  }

  async getById(id: number): Promise<Revaluation | null> {
    const query = `
      SELECT 
        r.*,
        a.asset_name,
        a.asset_code,
        a.category_id,
        a.acquisition_cost,
        a.accumulated_depreciation,
        a.carrying_amount,
        ac.category_name,
        v.full_name as valuer_name,
        v.professional_body,
        v.registration_number as valuer_registration,
        ui.full_name as initiator_name,
        ua.full_name as approver_name
      FROM revaluations r
      LEFT JOIN assets a ON r.asset_id = a.id
      LEFT JOIN asset_categories ac ON a.category_id = ac.id
      LEFT JOIN valuers v ON r.valuer_id = v.id
      LEFT JOIN users ui ON r.initiated_by = ui.id
      LEFT JOIN users ua ON r.approved_by = ua.id
      WHERE r.id = ?
    `

    const results = await this.executeQuery<Revaluation>(query, [id])
    return results.length > 0 ? results[0] : null
  }

  async create(revaluation: Partial<Revaluation>): Promise<number> {
    const query = `
      INSERT INTO revaluations (
        asset_id, valuation_date, valuation_method, current_net_book_value, new_fair_value,
        revaluation_surplus, valuer_id, valuation_certificate_url, remaining_useful_life,
        initiated_by, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `

    return this.executeInsert(query, [
      revaluation.asset_id,
      revaluation.valuation_date,
      revaluation.valuation_method,
      revaluation.current_net_book_value,
      revaluation.new_fair_value,
      revaluation.revaluation_surplus,
      revaluation.valuer_id,
      revaluation.valuation_certificate_url,
      revaluation.remaining_useful_life,
      revaluation.initiated_by,
      revaluation.notes,
    ])
  }

  async approve(id: number, approvedBy: number): Promise<void> {
    await this.executeTransaction(async (connection) => {
      // Call stored procedure to handle revaluation approval
      await connection.query("CALL sp_approve_revaluation(?, ?)", [id, approvedBy])
    })
  }

  async reject(id: number, approvedBy: number, rejectionReason: string): Promise<void> {
    const query = `
      UPDATE revaluations 
      SET approval_status = 'rejected',
          approved_by = ?,
          approved_at = CURRENT_TIMESTAMP,
          notes = CONCAT(COALESCE(notes, ''), ' | Rejection Reason: ', ?)
      WHERE id = ?
    `

    await this.executeUpdate(query, [approvedBy, rejectionReason, id])
  }

  async getPendingApprovals(pagination?: PaginationParams): Promise<QueryResult<Revaluation>> {
    return this.getAll({ approval_status: "pending" }, pagination)
  }

  async calculateProspectiveDepreciation(
    revaluationId: number,
  ): Promise<Array<{ period: number; opening: number; depreciation: number; closing: number }>> {
    const query = `
      SELECT 
        r.new_fair_value,
        r.remaining_useful_life,
        a.depreciation_method,
        ac.default_residual_rate
      FROM revaluations r
      LEFT JOIN assets a ON r.asset_id = a.id
      LEFT JOIN asset_categories ac ON a.category_id = ac.id
      WHERE r.id = ?
    `

    const results = await this.executeQuery<any>(query, [revaluationId])
    if (results.length === 0) return []

    const { new_fair_value, remaining_useful_life, default_residual_rate } = results[0]
    const residualValue = new_fair_value * (default_residual_rate / 100)
    const depreciableAmount = new_fair_value - residualValue
    const annualDepreciation = depreciableAmount / remaining_useful_life

    const schedule = []
    let opening = new_fair_value

    for (let year = 1; year <= Math.min(remaining_useful_life, 5); year++) {
      const depreciation = annualDepreciation
      const closing = opening - depreciation
      schedule.push({
        period: new Date().getFullYear() + year,
        opening: Math.round(opening * 100) / 100,
        depreciation: Math.round(depreciation * 100) / 100,
        closing: Math.round(closing * 100) / 100,
      })
      opening = closing
    }

    return schedule
  }

  private buildWhereClauseFromFilters(filters: RevaluationFilters): { clause: string; params: any[] } {
    const conditions: string[] = []
    const params: any[] = []

    if (filters.approval_status) {
      conditions.push("r.approval_status = ?")
      params.push(filters.approval_status)
    }
    if (filters.valuation_method) {
      conditions.push("r.valuation_method = ?")
      params.push(filters.valuation_method)
    }
    if (filters.asset_id) {
      conditions.push("r.asset_id = ?")
      params.push(filters.asset_id)
    }
    if (filters.valuer_id) {
      conditions.push("r.valuer_id = ?")
      params.push(filters.valuer_id)
    }
    if (filters.date_from) {
      conditions.push("r.valuation_date >= ?")
      params.push(filters.date_from)
    }
    if (filters.date_to) {
      conditions.push("r.valuation_date <= ?")
      params.push(filters.date_to)
    }

    return {
      clause: conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
      params,
    }
  }
}
