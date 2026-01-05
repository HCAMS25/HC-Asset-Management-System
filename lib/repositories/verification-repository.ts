import type { Pool } from "mysql2/promise"
import { BaseRepository, type PaginationParams, type QueryResult } from "./base-repository"

export interface VerificationExercise {
  id: number
  exercise_name: string
  scope_filters?: any
  total_assets: number
  verified_count: number
  missing_count: number
  misplaced_count: number
  resolved_exceptions: number
  status: "planning" | "in_progress" | "completed" | "cancelled"
  start_date?: Date
  end_date?: Date
  created_by: number
  coordinator_name?: string
  created_at: Date
}

export interface VerificationException {
  id: number
  exercise_id: number
  asset_id: number
  asset_name?: string
  asset_code?: string
  exception_type: "missing" | "misplaced" | "damaged" | "unverified"
  expected_location_id?: number
  expected_location?: string
  actual_location_id?: number
  actual_location?: string
  reported_by: number
  reporter_name?: string
  reported_at: Date
  resolution_status: "pending" | "resolved" | "escalated"
  resolution_action?: string
  resolved_by?: number
  resolver_name?: string
  resolved_at?: Date
  notes?: string
}

export interface VerificationFilters {
  status?: string
  created_by?: number
  date_from?: string
  date_to?: string
}

export interface ExceptionFilters {
  exercise_id?: number
  exception_type?: string
  resolution_status?: string
  asset_id?: number
}

export class VerificationRepository extends BaseRepository {
  constructor(pool: Pool) {
    super(pool)
  }

  async getAllExercises(
    filters: VerificationFilters = {},
    pagination?: PaginationParams,
  ): Promise<QueryResult<VerificationExercise>> {
    const baseQuery = `
      SELECT 
        ve.*,
        u.full_name as coordinator_name
      FROM verification_exercises ve
      LEFT JOIN users u ON ve.created_by = u.id
    `

    const { clause, params } = this.buildExerciseWhereClause(filters)
    const query = `${baseQuery} ${clause} ORDER BY ve.created_at DESC`
    const countQuery = `SELECT COUNT(*) as total FROM verification_exercises ve ${clause}`

    if (pagination) {
      return this.executePaginated<VerificationExercise>(query, countQuery, params, pagination)
    }

    const data = await this.executeQuery<VerificationExercise>(query, params)
    return { data }
  }

  async getExerciseById(id: number): Promise<VerificationExercise | null> {
    const query = `
      SELECT 
        ve.*,
        u.full_name as coordinator_name,
        u.email as coordinator_email
      FROM verification_exercises ve
      LEFT JOIN users u ON ve.created_by = u.id
      WHERE ve.id = ?
    `

    const results = await this.executeQuery<VerificationExercise>(query, [id])
    return results.length > 0 ? results[0] : null
  }

  async createExercise(exercise: Partial<VerificationExercise>): Promise<number> {
    return this.executeTransaction(async (connection) => {
      const [result] = await connection.query("CALL sp_create_verification_exercise(?, ?, ?, @exercise_id)", [
        exercise.exercise_name,
        exercise.scope_filters ? JSON.stringify(exercise.scope_filters) : null,
        exercise.created_by,
      ])

      const [rows] = await connection.query("SELECT @exercise_id as exercise_id")
      return (rows as any)[0].exercise_id
    })
  }

  async updateExerciseStatus(id: number, status: string): Promise<void> {
    const query = `
      UPDATE verification_exercises 
      SET status = ?,
          ${status === "in_progress" ? "start_date = CURRENT_TIMESTAMP," : ""}
          ${status === "completed" ? "end_date = CURRENT_TIMESTAMP," : ""}
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `

    await this.executeUpdate(query, [status, id])
  }

  async getExceptions(
    filters: ExceptionFilters = {},
    pagination?: PaginationParams,
  ): Promise<QueryResult<VerificationException>> {
    const baseQuery = `
      SELECT 
        vex.*,
        a.asset_name,
        a.asset_code,
        el.location_name as expected_location,
        al.location_name as actual_location,
        ur.full_name as reporter_name,
        us.full_name as resolver_name
      FROM verification_exceptions vex
      LEFT JOIN assets a ON vex.asset_id = a.id
      LEFT JOIN locations el ON vex.expected_location_id = el.id
      LEFT JOIN locations al ON vex.actual_location_id = al.id
      LEFT JOIN users ur ON vex.reported_by = ur.id
      LEFT JOIN users us ON vex.resolved_by = us.id
    `

    const { clause, params } = this.buildExceptionWhereClause(filters)
    const query = `${baseQuery} ${clause} ORDER BY vex.reported_at DESC`
    const countQuery = `SELECT COUNT(*) as total FROM verification_exceptions vex ${clause}`

    if (pagination) {
      return this.executePaginated<VerificationException>(query, countQuery, params, pagination)
    }

    const data = await this.executeQuery<VerificationException>(query, params)
    return { data }
  }

  async createException(exception: Partial<VerificationException>): Promise<number> {
    const query = `
      INSERT INTO verification_exceptions (
        exercise_id, asset_id, exception_type, expected_location_id, actual_location_id,
        reported_by, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `

    return this.executeInsert(query, [
      exception.exercise_id,
      exception.asset_id,
      exception.exception_type,
      exception.expected_location_id,
      exception.actual_location_id,
      exception.reported_by,
      exception.notes,
    ])
  }

  async resolveException(id: number, resolvedBy: number, resolutionAction: string, notes?: string): Promise<void> {
    const query = `
      UPDATE verification_exceptions 
      SET resolution_status = 'resolved',
          resolution_action = ?,
          resolved_by = ?,
          resolved_at = CURRENT_TIMESTAMP,
          notes = CONCAT(COALESCE(notes, ''), ' | Resolution: ', ?)
      WHERE id = ?
    `

    await this.executeUpdate(query, [resolutionAction, resolvedBy, notes || "", id])
  }

  async getExerciseProgress(exerciseId: number): Promise<any> {
    const query = `
      SELECT * FROM v_verification_progress WHERE exercise_id = ?
    `

    const results = await this.executeQuery<any>(query, [exerciseId])
    return results.length > 0 ? results[0] : null
  }

  async getTeamActivity(exerciseId: number, limit = 10): Promise<any[]> {
    const query = `
      SELECT 
        u.full_name as team_member,
        COUNT(vex.id) as exceptions_reported,
        MAX(vex.reported_at) as last_activity
      FROM verification_exceptions vex
      LEFT JOIN users u ON vex.reported_by = u.id
      WHERE vex.exercise_id = ?
      GROUP BY vex.reported_by, u.full_name
      ORDER BY last_activity DESC
      LIMIT ?
    `

    return this.executeQuery<any>(query, [exerciseId, limit])
  }

  private buildExerciseWhereClause(filters: VerificationFilters): { clause: string; params: any[] } {
    const conditions: string[] = []
    const params: any[] = []

    if (filters.status) {
      conditions.push("ve.status = ?")
      params.push(filters.status)
    }
    if (filters.created_by) {
      conditions.push("ve.created_by = ?")
      params.push(filters.created_by)
    }
    if (filters.date_from) {
      conditions.push("ve.created_at >= ?")
      params.push(filters.date_from)
    }
    if (filters.date_to) {
      conditions.push("ve.created_at <= ?")
      params.push(filters.date_to)
    }

    return {
      clause: conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
      params,
    }
  }

  private buildExceptionWhereClause(filters: ExceptionFilters): { clause: string; params: any[] } {
    const conditions: string[] = []
    const params: any[] = []

    if (filters.exercise_id) {
      conditions.push("vex.exercise_id = ?")
      params.push(filters.exercise_id)
    }
    if (filters.exception_type) {
      conditions.push("vex.exception_type = ?")
      params.push(filters.exception_type)
    }
    if (filters.resolution_status) {
      conditions.push("vex.resolution_status = ?")
      params.push(filters.resolution_status)
    }
    if (filters.asset_id) {
      conditions.push("vex.asset_id = ?")
      params.push(filters.asset_id)
    }

    return {
      clause: conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
      params,
    }
  }
}
