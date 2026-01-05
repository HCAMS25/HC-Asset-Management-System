import { BaseRepository, type PaginationParams, type QueryResult } from "./base-repository"
import type { Pool } from "mysql2/promise"

export interface Disposal {
  id: number
  asset_id: number
  asset_code: string
  asset_name: string
  disposal_type: string
  disposal_reason: string
  estimated_proceeds: number
  actual_proceeds?: number
  net_book_value: number
  gain_loss?: number
  approval_status: string
  initiated_at: Date
  initiated_by: number
  initiator_name?: string
  approved_at?: Date
  approved_by?: number
  approver_name?: string
  completed_at?: Date
}

export class DisposalRepository extends BaseRepository {
  constructor(pool: Pool) {
    super(pool)
  }

  /**
   * Get disposals with filters
   */
  async getDisposals(
    filters: {
      status?: string
      disposalType?: string
      assetId?: number
    },
    pagination: PaginationParams,
  ): Promise<QueryResult<Disposal>> {
    const conditions: string[] = ["1=1"]
    const params: any[] = []

    if (filters.status) {
      conditions.push("d.approval_status = ?")
      params.push(filters.status)
    }

    if (filters.disposalType) {
      conditions.push("d.disposal_type = ?")
      params.push(filters.disposalType)
    }

    if (filters.assetId) {
      conditions.push("d.asset_id = ?")
      params.push(filters.assetId)
    }

    const whereClause = conditions.join(" AND ")

    const query = `
      SELECT 
        d.*,
        a.asset_code,
        a.asset_name,
        a.net_book_value,
        fn_get_user_fullname(d.initiated_by) AS initiator_name,
        fn_get_user_fullname(d.approved_by) AS approver_name
      FROM disposals d
      INNER JOIN assets a ON d.asset_id = a.id
      WHERE ${whereClause}
      ORDER BY d.initiated_at DESC
    `

    const countQuery = `
      SELECT COUNT(*) as total
      FROM disposals d
      WHERE ${whereClause}
    `

    return this.executePaginated<Disposal>(query, countQuery, params, pagination)
  }

  /**
   * Get pending disposals for approver queue
   */
  async getPendingDisposals(): Promise<Disposal[]> {
    const query = `
      SELECT * FROM v_pending_approvals
      WHERE approval_type = 'disposal'
      ORDER BY request_date DESC
    `
    return this.executeQuery(query)
  }

  /**
   * Approve disposal
   */
  async approveDisposal(disposalId: number, approverId: number, notes?: string): Promise<void> {
    await this.executeTransaction(async (conn) => {
      // Update disposal status
      await conn.query(
        `UPDATE disposals 
         SET approval_status = 'approved', 
             approved_by = ?, 
             approved_at = CURRENT_TIMESTAMP,
             approval_notes = ?
         WHERE id = ?`,
        [approverId, notes, disposalId],
      )

      // Log audit trail
      await conn.query(
        `INSERT INTO audit_log (user_id, action, module, object_id, changes)
         VALUES (?, 'approved', 'disposals', ?, ?)`,
        [approverId, disposalId, JSON.stringify({ status: "approved", notes })],
      )
    })
  }

  /**
   * Complete disposal (Finance action)
   */
  async completeDisposal(
    disposalId: number,
    actualProceeds: number,
    actualDisposalDate: Date,
    completedBy: number,
  ): Promise<void> {
    await this.executeTransaction(async (conn) => {
      // Get disposal details
      const [disposal] = await conn.query<any[]>("SELECT asset_id, net_book_value FROM disposals WHERE id = ?", [
        disposalId,
      ])

      const gainLoss = actualProceeds - disposal[0].net_book_value

      // Update disposal
      await conn.query(
        `UPDATE disposals 
         SET actual_proceeds = ?,
             actual_disposal_date = ?,
             gain_loss = ?,
             approval_status = 'completed',
             completed_at = CURRENT_TIMESTAMP,
             completed_by = ?
         WHERE id = ?`,
        [actualProceeds, actualDisposalDate, gainLoss, completedBy, disposalId],
      )

      // Update asset status
      await conn.query(
        `UPDATE assets 
         SET status = 'disposed',
             disposal_date = ?,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [actualDisposalDate, disposal[0].asset_id],
      )

      // Log audit trail
      await conn.query(
        `INSERT INTO audit_log (user_id, action, module, object_id, changes)
         VALUES (?, 'completed', 'disposals', ?, ?)`,
        [completedBy, disposalId, JSON.stringify({ actualProceeds, gainLoss })],
      )
    })
  }
}
