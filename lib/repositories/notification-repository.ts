import type { Pool } from "mysql2/promise"
import { BaseRepository, type PaginationParams, type QueryResult } from "./base-repository"

export interface Notification {
  id: number
  user_id: number
  title: string
  message: string
  notification_type: "info" | "warning" | "error" | "success"
  related_module?: string
  related_record_id?: number
  is_read: boolean
  read_at?: Date
  created_at: Date
}

export interface NotificationFilters {
  user_id?: number
  is_read?: boolean
  notification_type?: string
  related_module?: string
}

export class NotificationRepository extends BaseRepository {
  constructor(pool: Pool) {
    super(pool)
  }

  async getAll(filters: NotificationFilters = {}, pagination?: PaginationParams): Promise<QueryResult<Notification>> {
    const baseQuery = `SELECT * FROM notifications`

    const { clause, params } = this.buildWhereClauseFromFilters(filters)
    const query = `${baseQuery} ${clause} ORDER BY created_at DESC`
    const countQuery = `SELECT COUNT(*) as total FROM notifications ${clause}`

    if (pagination) {
      return this.executePaginated<Notification>(query, countQuery, params, pagination)
    }

    const data = await this.executeQuery<Notification>(query, params)
    return { data }
  }

  async create(notification: Partial<Notification>): Promise<number> {
    const query = `
      INSERT INTO notifications (
        user_id, title, message, notification_type, related_module, related_record_id
      ) VALUES (?, ?, ?, ?, ?, ?)
    `

    return this.executeInsert(query, [
      notification.user_id,
      notification.title,
      notification.message,
      notification.notification_type,
      notification.related_module,
      notification.related_record_id,
    ])
  }

  async markAsRead(id: number): Promise<void> {
    const query = `UPDATE notifications SET is_read = TRUE, read_at = CURRENT_TIMESTAMP WHERE id = ?`
    await this.executeUpdate(query, [id])
  }

  async markAllAsRead(userId: number): Promise<void> {
    const query = `UPDATE notifications SET is_read = TRUE, read_at = CURRENT_TIMESTAMP WHERE user_id = ? AND is_read = FALSE`
    await this.executeUpdate(query, [userId])
  }

  async getUnreadCount(userId: number): Promise<number> {
    const query = `SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE`
    const results = await this.executeQuery<any>(query, [userId])
    return results.length > 0 ? results[0].count : 0
  }

  async deleteOld(daysOld: number): Promise<void> {
    const query = `DELETE FROM notifications WHERE created_at < DATE_SUB(CURRENT_DATE, INTERVAL ? DAY)`
    await this.executeUpdate(query, [daysOld])
  }

  private buildWhereClauseFromFilters(filters: NotificationFilters): { clause: string; params: any[] } {
    const conditions: string[] = []
    const params: any[] = []

    if (filters.user_id) {
      conditions.push("user_id = ?")
      params.push(filters.user_id)
    }
    if (filters.is_read !== undefined) {
      conditions.push("is_read = ?")
      params.push(filters.is_read)
    }
    if (filters.notification_type) {
      conditions.push("notification_type = ?")
      params.push(filters.notification_type)
    }
    if (filters.related_module) {
      conditions.push("related_module = ?")
      params.push(filters.related_module)
    }

    return {
      clause: conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
      params,
    }
  }
}
