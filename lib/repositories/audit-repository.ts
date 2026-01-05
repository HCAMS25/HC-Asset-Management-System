import type { Pool } from "mysql2/promise"
import { BaseRepository, type PaginationParams, type QueryResult } from "./base-repository"

export interface AuditLog {
  id: number
  user_id: number
  user_name?: string
  action_type: string
  module: string
  record_id?: number
  old_values?: any
  new_values?: any
  ip_address?: string
  user_agent?: string
  created_at: Date
}

export interface AuditFilters {
  user_id?: number
  action_type?: string
  module?: string
  record_id?: number
  date_from?: string
  date_to?: string
  ip_address?: string
}

export class AuditRepository extends BaseRepository {
  constructor(pool: Pool) {
    super(pool)
  }

  async getAll(filters: AuditFilters = {}, pagination?: PaginationParams): Promise<QueryResult<AuditLog>> {
    const baseQuery = `
      SELECT 
        al.*,
        u.full_name as user_name,
        u.email as user_email
      FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
    `

    const { clause, params } = this.buildWhereClauseFromFilters(filters)
    const query = `${baseQuery} ${clause} ORDER BY al.created_at DESC`
    const countQuery = `SELECT COUNT(*) as total FROM audit_logs al ${clause}`

    if (pagination) {
      return this.executePaginated<AuditLog>(query, countQuery, params, pagination)
    }

    const data = await this.executeQuery<AuditLog>(query, params)
    return { data }
  }

  async getById(id: number): Promise<AuditLog | null> {
    const query = `
      SELECT 
        al.*,
        u.full_name as user_name,
        u.email as user_email,
        u.role_id
      FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
      WHERE al.id = ?
    `

    const results = await this.executeQuery<AuditLog>(query, [id])
    return results.length > 0 ? results[0] : null
  }

  async create(log: Partial<AuditLog>): Promise<number> {
    const query = `
      INSERT INTO audit_logs (
        user_id, action_type, module, record_id, old_values, new_values, ip_address, user_agent
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `

    return this.executeInsert(query, [
      log.user_id,
      log.action_type,
      log.module,
      log.record_id,
      log.old_values ? JSON.stringify(log.old_values) : null,
      log.new_values ? JSON.stringify(log.new_values) : null,
      log.ip_address,
      log.user_agent,
    ])
  }

  async getUserActivity(userId: number, days = 30): Promise<any[]> {
    const query = `
      SELECT 
        DATE(created_at) as activity_date,
        module,
        COUNT(*) as action_count
      FROM audit_logs
      WHERE user_id = ? AND created_at >= DATE_SUB(CURRENT_DATE, INTERVAL ? DAY)
      GROUP BY DATE(created_at), module
      ORDER BY activity_date DESC, action_count DESC
    `

    return this.executeQuery<any>(query, [userId, days])
  }

  async getModuleStats(module: string, days = 30): Promise<any[]> {
    const query = `
      SELECT 
        action_type,
        COUNT(*) as count,
        COUNT(DISTINCT user_id) as unique_users
      FROM audit_logs
      WHERE module = ? AND created_at >= DATE_SUB(CURRENT_DATE, INTERVAL ? DAY)
      GROUP BY action_type
      ORDER BY count DESC
    `

    return this.executeQuery<any>(query, [module, days])
  }

  async getRecentActions(limit = 50): Promise<AuditLog[]> {
    const query = `
      SELECT 
        al.*,
        u.full_name as user_name
      FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
      ORDER BY al.created_at DESC
      LIMIT ?
    `

    return this.executeQuery<AuditLog>(query, [limit])
  }

  private buildWhereClauseFromFilters(filters: AuditFilters): { clause: string; params: any[] } {
    const conditions: string[] = []
    const params: any[] = []

    if (filters.user_id) {
      conditions.push("al.user_id = ?")
      params.push(filters.user_id)
    }
    if (filters.action_type) {
      conditions.push("al.action_type = ?")
      params.push(filters.action_type)
    }
    if (filters.module) {
      conditions.push("al.module = ?")
      params.push(filters.module)
    }
    if (filters.record_id) {
      conditions.push("al.record_id = ?")
      params.push(filters.record_id)
    }
    if (filters.date_from) {
      conditions.push("al.created_at >= ?")
      params.push(filters.date_from)
    }
    if (filters.date_to) {
      conditions.push("al.created_at <= ?")
      params.push(filters.date_to)
    }
    if (filters.ip_address) {
      conditions.push("al.ip_address = ?")
      params.push(filters.ip_address)
    }

    return {
      clause: conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
      params,
    }
  }
}
