import type { Pool } from "mysql2/promise"
import { BaseRepository } from "./base-repository"

export interface ReportExecution {
  id: number
  report_config_id: number
  report_name?: string
  executed_by: number
  executor_name?: string
  parameters?: any
  execution_time_ms?: number
  row_count?: number
  file_path?: string
  status: "running" | "completed" | "failed"
  error_message?: string
  executed_at: Date
}

export class ReportRepository extends BaseRepository {
  constructor(pool: Pool) {
    super(pool)
  }

  async executeIPSASPPESchedule(financialYear: number, scope?: string): Promise<any[]> {
    const query = `
      SELECT * FROM v_ipsas_ppe_schedule
      WHERE 1=1
      ${scope ? "AND category_name = ?" : ""}
      ORDER BY category_name
    `

    return this.executeQuery<any>(query, scope ? [scope] : [])
  }

  async getAssetRegisterReport(filters: {
    category?: string
    location?: string
    status?: string
    date_from?: string
    date_to?: string
  }): Promise<any[]> {
    let query = `
      SELECT 
        a.asset_code,
        a.asset_name,
        ac.category_name,
        l.location_name,
        c.full_name as custodian_name,
        a.acquisition_date,
        a.acquisition_cost,
        a.net_book_value,
        a.status,
        a.condition_rating
      FROM assets a
      LEFT JOIN asset_categories ac ON a.category_id = ac.id
      LEFT JOIN locations l ON a.location_id = l.id
      LEFT JOIN custodians c ON a.custodian_id = c.id
      WHERE 1=1
    `

    const params: any[] = []

    if (filters.category) {
      query += " AND ac.category_name = ?"
      params.push(filters.category)
    }
    if (filters.location) {
      query += " AND l.location_name = ?"
      params.push(filters.location)
    }
    if (filters.status) {
      query += " AND a.status = ?"
      params.push(filters.status)
    }
    if (filters.date_from) {
      query += " AND a.acquisition_date >= ?"
      params.push(filters.date_from)
    }
    if (filters.date_to) {
      query += " AND a.acquisition_date <= ?"
      params.push(filters.date_to)
    }

    query += " ORDER BY a.asset_code"

    return this.executeQuery<any>(query, params)
  }

  async getDepreciationScheduleReport(financialYear: number, method?: string): Promise<any[]> {
    const query = `
      SELECT 
        a.asset_code,
        a.asset_name,
        ac.category_name,
        a.acquisition_cost,
        a.accumulated_depreciation,
        a.net_book_value,
        a.depreciation_method,
        ds.period_start_date,
        ds.period_end_date,
        ds.depreciation_amount,
        ds.opening_nbv,
        ds.closing_nbv
      FROM assets a
      LEFT JOIN asset_categories ac ON a.category_id = ac.id
      LEFT JOIN depreciation_schedule ds ON a.id = ds.asset_id
      WHERE a.is_depreciable = TRUE
        AND YEAR(ds.period_start_date) = ?
        ${method ? "AND a.depreciation_method = ?" : ""}
      ORDER BY ac.category_name, a.asset_code, ds.period_start_date
    `

    return this.executeQuery<any>(query, method ? [financialYear, method] : [financialYear])
  }

  async getDisposalRegisterReport(dateFrom: string, dateTo: string, disposalType?: string): Promise<any[]> {
    const query = `
      SELECT 
        d.id as disposal_id,
        a.asset_code,
        a.asset_name,
        ac.category_name,
        d.disposal_type,
        d.disposal_reason,
        d.net_book_value,
        d.disposal_proceeds,
        d.gain_loss,
        d.disposal_date,
        d.approval_status,
        u.full_name as initiated_by_name
      FROM disposals d
      LEFT JOIN assets a ON d.asset_id = a.id
      LEFT JOIN asset_categories ac ON a.category_id = ac.id
      LEFT JOIN users u ON d.initiated_by = u.id
      WHERE d.disposal_date BETWEEN ? AND ?
        ${disposalType ? "AND d.disposal_type = ?" : ""}
      ORDER BY d.disposal_date DESC
    `

    return this.executeQuery<any>(query, disposalType ? [dateFrom, dateTo, disposalType] : [dateFrom, dateTo])
  }

  async getVerificationExceptionReport(exerciseId?: number): Promise<any[]> {
    const query = `
      SELECT 
        ve.exercise_name,
        a.asset_code,
        a.asset_name,
        ac.category_name,
        vex.exception_type,
        el.location_name as expected_location,
        al.location_name as actual_location,
        vex.resolution_status,
        u.full_name as reported_by_name,
        vex.reported_at
      FROM verification_exceptions vex
      LEFT JOIN verification_exercises ve ON vex.exercise_id = ve.id
      LEFT JOIN assets a ON vex.asset_id = a.id
      LEFT JOIN asset_categories ac ON a.category_id = ac.id
      LEFT JOIN locations el ON vex.expected_location_id = el.id
      LEFT JOIN locations al ON vex.actual_location_id = al.id
      LEFT JOIN users u ON vex.reported_by = u.id
      ${exerciseId ? "WHERE vex.exercise_id = ?" : ""}
      ORDER BY vex.reported_at DESC
    `

    return this.executeQuery<any>(query, exerciseId ? [exerciseId] : [])
  }

  async logReportExecution(execution: Partial<ReportExecution>): Promise<number> {
    const query = `
      INSERT INTO report_executions (
        report_config_id, executed_by, parameters, execution_time_ms, row_count, status
      ) VALUES (?, ?, ?, ?, ?, ?)
    `

    return this.executeInsert(query, [
      execution.report_config_id,
      execution.executed_by,
      execution.parameters ? JSON.stringify(execution.parameters) : null,
      execution.execution_time_ms,
      execution.row_count,
      execution.status,
    ])
  }
}
