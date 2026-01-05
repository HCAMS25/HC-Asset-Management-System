import type { Pool, PoolConnection, RowDataPacket } from "mysql2/promise"

export interface PaginationParams {
  page: number
  pageSize: number
}

export interface PaginationResult {
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface QueryResult<T> {
  data: T[]
  pagination?: PaginationResult
}

export abstract class BaseRepository {
  protected pool: Pool

  constructor(pool: Pool) {
    this.pool = pool
  }

  /**
   * Execute paginated query
   */
  protected async executePaginated<T>(
    query: string,
    countQuery: string,
    params: any[],
    pagination: PaginationParams,
  ): Promise<QueryResult<T>> {
    const connection = await this.pool.getConnection()

    try {
      // Get total count
      const [countRows] = await connection.query<RowDataPacket[]>(countQuery, params)
      const totalCount = countRows[0]?.total || 0

      // Calculate pagination
      const offset = (pagination.page - 1) * pagination.pageSize
      const totalPages = Math.ceil(totalCount / pagination.pageSize)

      // Execute main query with pagination
      const paginatedQuery = `${query} LIMIT ? OFFSET ?`
      const [rows] = await connection.query<RowDataPacket[]>(paginatedQuery, [...params, pagination.pageSize, offset])

      return {
        data: rows as T[],
        pagination: {
          page: pagination.page,
          pageSize: pagination.pageSize,
          totalCount,
          totalPages,
        },
      }
    } finally {
      connection.release()
    }
  }

  /**
   * Execute single query
   */
  protected async executeQuery<T>(query: string, params: any[] = []): Promise<T[]> {
    const connection = await this.pool.getConnection()

    try {
      const [rows] = await connection.query<RowDataPacket[]>(query, params)
      return rows as T[]
    } finally {
      connection.release()
    }
  }

  /**
   * Execute insert query
   */
  protected async executeInsert(query: string, params: any[]): Promise<number> {
    const connection = await this.pool.getConnection()

    try {
      const [result] = await connection.query(query, params)
      return (result as any).insertId
    } finally {
      connection.release()
    }
  }

  /**
   * Execute update query
   */
  protected async executeUpdate(query: string, params: any[]): Promise<number> {
    const connection = await this.pool.getConnection()

    try {
      const [result] = await connection.query(query, params)
      return (result as any).affectedRows
    } finally {
      connection.release()
    }
  }

  /**
   * Execute transaction
   */
  protected async executeTransaction<T>(callback: (connection: PoolConnection) => Promise<T>): Promise<T> {
    const connection = await this.pool.getConnection()

    try {
      await connection.beginTransaction()
      const result = await callback(connection)
      await connection.commit()
      return result
    } catch (error) {
      await connection.rollback()
      throw error
    } finally {
      connection.release()
    }
  }

  /**
   * Build WHERE clause from filters
   */
  protected buildWhereClause(filters: Record<string, any>): { clause: string; params: any[] } {
    const conditions: string[] = []
    const params: any[] = []

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        conditions.push(`${key} = ?`)
        params.push(value)
      }
    })

    return {
      clause: conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
      params,
    }
  }
}
