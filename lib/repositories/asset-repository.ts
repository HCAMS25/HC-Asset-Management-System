import { BaseRepository, type PaginationParams, type QueryResult } from "./base-repository"
import type { Pool } from "mysql2/promise"

export interface Asset {
  id: number
  asset_code: string
  asset_name: string
  category_id: number
  category_name?: string
  location_id: number
  location_hierarchy?: string
  custodian_id: number
  custodian_name?: string
  acquisition_cost: number
  acquisition_cost_basis?: string
  acquisition_date_basis?: string
  accumulated_depreciation: number
  net_book_value: number
  status: string
  condition: string
  acquisition_date: Date
  depreciation_start_date?: Date
  serial_number?: string
  description?: string
}

export interface AssetFilters {
  searchQuery?: string
  category?: string
  location?: string
  status?: string
  condition?: string
  custodian?: string
  minCost?: number
  maxCost?: number
}

export class AssetRepository extends BaseRepository {
  constructor(pool: Pool) {
    super(pool)
  }

  /**
   * Get assets with filters and pagination (optimized for frontend grid)
   */
  async getAssets(
    filters: AssetFilters,
    pagination: PaginationParams,
    sortBy = "asset_code",
    sortOrder: "asc" | "desc" = "asc",
  ): Promise<QueryResult<Asset>> {
    const conditions: string[] = ["1=1"]
    const params: any[] = []

    // Full-text search on name and code
    if (filters.searchQuery) {
      conditions.push(
        "(MATCH(a.asset_name, a.asset_code) AGAINST (? IN BOOLEAN MODE) OR a.asset_code LIKE ? OR a.asset_name LIKE ?)",
      )
      params.push(filters.searchQuery, `%${filters.searchQuery}%`, `%${filters.searchQuery}%`)
    }

    if (filters.category) {
      conditions.push("ac.category_name = ?")
      params.push(filters.category)
    }

    if (filters.location) {
      conditions.push("l.location_hierarchy LIKE ?")
      params.push(`%${filters.location}%`)
    }

    if (filters.status) {
      conditions.push("a.status = ?")
      params.push(filters.status)
    }

    if (filters.condition) {
      conditions.push("a.condition = ?")
      params.push(filters.condition)
    }

    if (filters.custodian) {
      conditions.push('CONCAT(c.first_name, " ", c.last_name) LIKE ?')
      params.push(`%${filters.custodian}%`)
    }

    if (filters.minCost) {
      conditions.push("a.acquisition_cost >= ?")
      params.push(filters.minCost)
    }

    if (filters.maxCost) {
      conditions.push("a.acquisition_cost <= ?")
      params.push(filters.maxCost)
    }

    const whereClause = conditions.join(" AND ")

    const query = `
      SELECT 
        a.id,
        a.asset_code,
        a.asset_name,
        a.category_id,
        ac.category_name,
        a.location_id,
        l.location_hierarchy,
        a.custodian_id,
        CONCAT(c.first_name, ' ', c.last_name) AS custodian_name,
        a.acquisition_cost,
        a.acquisition_cost_basis,
        a.acquisition_date_basis,
        a.accumulated_depreciation,
        a.net_book_value,
        a.status,
        a.condition,
        a.acquisition_date,
        a.depreciation_start_date,
        a.serial_number,
        a.description
      FROM assets a
      LEFT JOIN asset_categories ac ON a.category_id = ac.id
      LEFT JOIN locations l ON a.location_id = l.id
      LEFT JOIN custodians c ON a.custodian_id = c.id
      WHERE ${whereClause}
      ORDER BY ${sortBy} ${sortOrder}
    `

    const countQuery = `
      SELECT COUNT(*) as total
      FROM assets a
      LEFT JOIN asset_categories ac ON a.category_id = ac.id
      LEFT JOIN locations l ON a.location_id = l.id
      LEFT JOIN custodians c ON a.custodian_id = c.id
      WHERE ${whereClause}
    `

    return this.executePaginated<Asset>(query, countQuery, params, pagination)
  }

  /**
   * Autocomplete search for asset names (optimized for typeahead)
   */
  async searchAssetNames(query: string, limit = 10): Promise<{ id: number; asset_code: string; asset_name: string }[]> {
    const sql = `
      SELECT id, asset_code, asset_name
      FROM assets
      WHERE MATCH(asset_name, asset_code) AGAINST (? IN BOOLEAN MODE)
         OR asset_code LIKE ?
         OR asset_name LIKE ?
      LIMIT ?
    `
    return this.executeQuery(sql, [query, `${query}%`, `%${query}%`, limit])
  }

  /**
   * Get asset by ID with full details
   */
  async getAssetById(id: number): Promise<Asset | null> {
    const query = `
      SELECT 
        a.*,
        ac.category_name,
        ac.depreciation_method,
        ac.useful_life_years,
        l.location_hierarchy,
        CONCAT(c.first_name, ' ', c.last_name) AS custodian_name,
        c.email AS custodian_email,
        c.phone AS custodian_phone,
        d.department_name
      FROM assets a
      LEFT JOIN asset_categories ac ON a.category_id = ac.id
      LEFT JOIN locations l ON a.location_id = l.id
      LEFT JOIN custodians c ON a.custodian_id = c.id
      LEFT JOIN departments d ON c.department_id = d.id
      WHERE a.id = ?
    `

    const results = await this.executeQuery<Asset>(query, [id])
    return results.length > 0 ? results[0] : null
  }

  /**
   * Get dashboard metrics (optimized with view)
   */
  async getDashboardMetrics(): Promise<any> {
    const query = "SELECT * FROM v_financial_dashboard"
    const results = await this.executeQuery(query)
    return results[0] || {}
  }

  /**
   * Get assets by category for chart (optimized)
   */
  async getAssetsByCategory(): Promise<{ category_name: string; count: number; total_value: number }[]> {
    const query = `
      SELECT 
        ac.category_name,
        COUNT(a.id) as count,
        SUM(a.net_book_value) as total_value
      FROM assets a
      INNER JOIN asset_categories ac ON a.category_id = ac.id
      WHERE a.status IN ('active', 'in_use')
      GROUP BY ac.category_name
      ORDER BY total_value DESC
    `
    return this.executeQuery(query)
  }

  /**
   * Get assets by location for chart
   */
  async getAssetsByLocation(): Promise<{ location: string; count: number }[]> {
    const query = `
      SELECT 
        l.location_hierarchy as location,
        COUNT(a.id) as count
      FROM assets a
      INNER JOIN locations l ON a.location_id = l.id
      WHERE a.status IN ('active', 'in_use')
      GROUP BY l.location_hierarchy
      ORDER BY count DESC
      LIMIT 10
    `
    return this.executeQuery(query)
  }

  /**
   * Create new asset
   */
  async createAsset(assetData: Partial<Asset>): Promise<number> {
    const query = `
      INSERT INTO assets (
        asset_code, asset_name, category_id, location_id, custodian_id,
        acquisition_cost, acquisition_cost_basis, acquisition_date, 
        acquisition_date_basis, depreciation_start_date, status, condition, 
        serial_number, description, is_depreciable, net_book_value, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `

    return this.executeInsert(query, [
      assetData.asset_code,
      assetData.asset_name,
      assetData.category_id,
      assetData.location_id,
      assetData.custodian_id,
      assetData.acquisition_cost,
      assetData.acquisition_cost_basis,
      assetData.acquisition_date,
      assetData.acquisition_date_basis,
      assetData.acquisition_date, // depreciation_start_date = acquisition_date
      assetData.status || "active",
      assetData.condition || "good",
      assetData.serial_number,
      assetData.description,
      true,
      assetData.acquisition_cost, // Initial NBV = cost
      1, // TODO: Get from session
    ])
  }

  /**
   * Update asset
   */
  async updateAsset(id: number, assetData: Partial<Asset>): Promise<number> {
    const query = `
      UPDATE assets
      SET 
        asset_name = COALESCE(?, asset_name),
        category_id = COALESCE(?, category_id),
        location_id = COALESCE(?, location_id),
        custodian_id = COALESCE(?, custodian_id),
        status = COALESCE(?, status),
        condition = COALESCE(?, condition),
        description = COALESCE(?, description),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `

    return this.executeUpdate(query, [
      assetData.asset_name,
      assetData.category_id,
      assetData.location_id,
      assetData.custodian_id,
      assetData.status,
      assetData.condition,
      assetData.description,
      id,
    ])
  }
}
