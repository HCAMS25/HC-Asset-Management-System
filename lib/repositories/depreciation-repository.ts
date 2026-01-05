import { BaseRepository } from "./base-repository"
import type { Pool } from "mysql2/promise"

export class DepreciationRepository extends BaseRepository {
  constructor(pool: Pool) {
    super(pool)
  }

  /**
   * Run monthly depreciation (calls stored procedure)
   */
  async runMonthlyDepreciation(periodYear: number, periodMonth: number): Promise<any> {
    const connection = await this.pool.getConnection()

    try {
      await connection.query("CALL sp_calculate_depreciation(?, ?)", [periodYear, periodMonth])

      // Get summary
      const [summary] = await connection.query(
        `
        SELECT 
          COUNT(*) as assets_depreciated,
          SUM(depreciation_amount) as total_depreciation
        FROM depreciation_schedule
        WHERE period_year = ? AND period_month = ?
      `,
        [periodYear, periodMonth],
      )

      return summary[0]
    } finally {
      connection.release()
    }
  }

  /**
   * Get depreciation schedule
   */
  async getDepreciationSchedule(
    filters: { year?: number; assetId?: number },
    pagination: { page: number; pageSize: number },
  ): Promise<any> {
    const conditions: string[] = ["1=1"]
    const params: any[] = []

    if (filters.year) {
      conditions.push("ds.period_year = ?")
      params.push(filters.year)
    }

    if (filters.assetId) {
      conditions.push("ds.asset_id = ?")
      params.push(filters.assetId)
    }

    const whereClause = conditions.join(" AND ")

    const query = `
      SELECT 
        ds.*,
        a.asset_code,
        a.asset_name,
        ac.category_name
      FROM depreciation_schedule ds
      INNER JOIN assets a ON ds.asset_id = a.id
      INNER JOIN asset_categories ac ON a.category_id = ac.id
      WHERE ${whereClause}
      ORDER BY ds.period_year DESC, ds.period_month DESC, a.asset_code
    `

    const countQuery = `
      SELECT COUNT(*) as total
      FROM depreciation_schedule ds
      WHERE ${whereClause}
    `

    return this.executePaginated(query, countQuery, params, pagination)
  }

  /**
   * Get depreciation summary
   */
  async getDepreciationSummary(): Promise<any> {
    const query = "SELECT * FROM v_depreciation_by_category"
    return this.executeQuery(query)
  }
}
