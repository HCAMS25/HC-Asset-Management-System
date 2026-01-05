/**
 * Tag System Type Definitions
 * Provides flexible subcategory/tagging for assets without breaking IPSAS structure
 */

export interface Tag {
  id: number
  name: string
  scope_category_id: number | null
  tag_type: "SUBCATEGORY" | "CUSTOM" | "SYSTEM"
  is_active: boolean
  created_at: Date
  created_by: number | null
  updated_at: Date
  updated_by: number | null

  // Virtual fields from joins
  category_name?: string
  asset_count?: number
}

export interface AssetTag {
  asset_id: number
  tag_id: number
  assigned_at: Date
  assigned_by: number | null

  // Virtual fields from joins
  tag_name?: string
  asset_name?: string
}

export interface TagFilter {
  searchQuery?: string
  scope_category_id?: number
  tag_type?: string
  is_active?: boolean
}

export interface CreateTagInput {
  name: string
  scope_category_id?: number | null
  tag_type?: "SUBCATEGORY" | "CUSTOM" | "SYSTEM"
  is_active?: boolean
}

export interface UpdateTagInput {
  name?: string
  is_active?: boolean
}

export interface AssignTagInput {
  asset_id: number
  tag_id: number
}
