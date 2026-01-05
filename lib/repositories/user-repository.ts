import type { Pool } from "mysql2/promise"
import { BaseRepository, type PaginationParams, type QueryResult } from "./base-repository"

export interface User {
  id: number
  username: string
  email: string
  full_name: string
  role_id: number
  role_name?: string
  department_id?: number
  department_name?: string
  is_active: boolean
  last_login?: Date
  created_at: Date
}

export interface UserFilters {
  role_id?: number
  department_id?: number
  is_active?: boolean
  search?: string
}

export class UserRepository extends BaseRepository {
  constructor(pool: Pool) {
    super(pool)
  }

  async getAll(filters: UserFilters = {}, pagination?: PaginationParams): Promise<QueryResult<User>> {
    const baseQuery = `
      SELECT 
        u.*,
        r.role_name,
        d.department_name
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      LEFT JOIN departments d ON u.department_id = d.id
    `

    const { clause, params } = this.buildWhereClauseFromFilters(filters)
    const query = `${baseQuery} ${clause} ORDER BY u.full_name`
    const countQuery = `SELECT COUNT(*) as total FROM users u ${clause}`

    if (pagination) {
      return this.executePaginated<User>(query, countQuery, params, pagination)
    }

    const data = await this.executeQuery<User>(query, params)
    return { data }
  }

  async getById(id: number): Promise<User | null> {
    const query = `
      SELECT 
        u.*,
        r.role_name,
        r.permissions,
        d.department_name
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      LEFT JOIN departments d ON u.department_id = d.id
      WHERE u.id = ?
    `

    const results = await this.executeQuery<User>(query, [id])
    return results.length > 0 ? results[0] : null
  }

  async getByEmail(email: string): Promise<User | null> {
    const query = `
      SELECT 
        u.*,
        r.role_name,
        r.permissions
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      WHERE u.email = ? AND u.is_active = TRUE
    `

    const results = await this.executeQuery<User>(query, [email])
    return results.length > 0 ? results[0] : null
  }

  async create(user: Partial<User>): Promise<number> {
    const query = `
      INSERT INTO users (
        username, email, password_hash, full_name, role_id, department_id
      ) VALUES (?, ?, ?, ?, ?, ?)
    `

    return this.executeInsert(query, [
      user.username,
      user.email,
      "", // password_hash should be hashed before calling this
      user.full_name,
      user.role_id,
      user.department_id,
    ])
  }

  async update(id: number, user: Partial<User>): Promise<void> {
    const fields: string[] = []
    const params: any[] = []

    if (user.full_name) {
      fields.push("full_name = ?")
      params.push(user.full_name)
    }
    if (user.role_id) {
      fields.push("role_id = ?")
      params.push(user.role_id)
    }
    if (user.department_id) {
      fields.push("department_id = ?")
      params.push(user.department_id)
    }
    if (user.is_active !== undefined) {
      fields.push("is_active = ?")
      params.push(user.is_active)
    }

    if (fields.length === 0) return

    params.push(id)
    const query = `UPDATE users SET ${fields.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`

    await this.executeUpdate(query, params)
  }

  async updateLastLogin(id: number): Promise<void> {
    const query = `UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?`
    await this.executeUpdate(query, [id])
  }

  async search(searchTerm: string, limit = 10): Promise<User[]> {
    const query = `
      SELECT 
        u.id,
        u.full_name,
        u.email,
        r.role_name
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      WHERE u.is_active = TRUE
        AND (u.full_name LIKE ? OR u.email LIKE ? OR u.username LIKE ?)
      ORDER BY u.full_name
      LIMIT ?
    `

    const searchPattern = `%${searchTerm}%`
    return this.executeQuery<User>(query, [searchPattern, searchPattern, searchPattern, limit])
  }

  private buildWhereClauseFromFilters(filters: UserFilters): { clause: string; params: any[] } {
    const conditions: string[] = []
    const params: any[] = []

    if (filters.role_id) {
      conditions.push("u.role_id = ?")
      params.push(filters.role_id)
    }
    if (filters.department_id) {
      conditions.push("u.department_id = ?")
      params.push(filters.department_id)
    }
    if (filters.is_active !== undefined) {
      conditions.push("u.is_active = ?")
      params.push(filters.is_active)
    }
    if (filters.search) {
      conditions.push("(u.full_name LIKE ? OR u.email LIKE ? OR u.username LIKE ?)")
      const searchPattern = `%${filters.search}%`
      params.push(searchPattern, searchPattern, searchPattern)
    }

    return {
      clause: conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
      params,
    }
  }
}
