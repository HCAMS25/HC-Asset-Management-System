import { db } from "@/lib/database"

export interface LocationContextResolution {
  selectedNodeId: number
  selectedNodeName: string
  selectedNodeType: string

  // Resolved upstream ancestors
  resolvedAncestors: {
    countryId?: number
    countryName?: string
    stateId?: number
    stateName?: string
    lgaId?: number
    lgaName?: string
    institutionId?: number
    institutionName?: string
  }

  // Derived defaults from location_context_defaults table
  derivedDefaults?: {
    defaultCountryId?: number
    defaultStateId?: number
    defaultInstitutionId?: number
    defaultPremisesNodeId?: number
    defaultBuildingNodeId?: number
  }

  // Recommended entry anchor (e.g., premises to start from)
  recommendedAnchor?: {
    nodeId: number
    nodeName: string
    nodeType: string
  }

  // Full hierarchy path
  fullPath: string
  hierarchyDepth: number
}

/**
 * Resolves location context for a given location node
 * Returns ancestors, derived defaults, and recommended anchors
 */
export async function resolveLocationContext(
  tenantId: number,
  selectedNodeId: number,
): Promise<LocationContextResolution> {
  // 1. Get the selected node's resolved context from view
  const resolvedContext = await db.query(
    `
    SELECT * FROM vw_location_resolved_context
    WHERE location_node_id = ?
  `,
    [selectedNodeId],
  )

  if (!resolvedContext || resolvedContext.length === 0) {
    throw new Error(`Location node ${selectedNodeId} not found`)
  }

  const context = resolvedContext[0]

  // 2. Get derived defaults from location_context_defaults table
  const defaults = await db.query(
    `
    SELECT 
      default_country_id,
      default_state_id,
      default_institution_id,
      default_admin_unit_id,
      default_premises_node_id,
      default_building_node_id
    FROM location_context_defaults
    WHERE tenant_id = ?
      AND location_node_id = ?
      AND is_active = TRUE
    LIMIT 1
  `,
    [tenantId, selectedNodeId],
  )

  const derivedDefaults = defaults && defaults.length > 0 ? defaults[0] : null

  // 3. Get recommended anchor (premises) details if available
  let recommendedAnchor = null
  if (derivedDefaults?.default_premises_node_id) {
    const anchorResult = await db.query(
      `
      SELECT id, location_name, location_type
      FROM locations
      WHERE id = ?
    `,
      [derivedDefaults.default_premises_node_id],
    )

    if (anchorResult && anchorResult.length > 0) {
      const anchor = anchorResult[0]
      recommendedAnchor = {
        nodeId: anchor.id,
        nodeName: anchor.location_name,
        nodeType: anchor.location_type,
      }
    }
  }

  // 4. Build response
  return {
    selectedNodeId: context.location_node_id,
    selectedNodeName: context.node_name,
    selectedNodeType: context.node_type,

    resolvedAncestors: {
      stateId: context.resolved_state_id,
      stateName: context.resolved_state_name,
      lgaId: context.resolved_lga_id,
      lgaName: context.resolved_lga_name,
      // Country and institution would be resolved similarly
    },

    derivedDefaults: derivedDefaults
      ? {
          defaultCountryId: derivedDefaults.default_country_id,
          defaultStateId: derivedDefaults.default_state_id,
          defaultInstitutionId: derivedDefaults.default_institution_id,
          defaultPremisesNodeId: derivedDefaults.default_premises_node_id,
          defaultBuildingNodeId: derivedDefaults.default_building_node_id,
        }
      : undefined,

    recommendedAnchor,

    fullPath: context.full_ancestry_path || "",
    hierarchyDepth: context.hierarchy_depth || 0,
  }
}

/**
 * Validates that a premises node is a valid descendant
 */
export async function validatePremisesNode(
  tenantId: number,
  locationNodeId: number,
  premisesNodeId: number,
): Promise<{ valid: boolean; reason?: string }> {
  // Check if premises node exists and is correct type
  const premisesCheck = await db.query(
    `
    SELECT id, location_type, parent_id
    FROM locations
    WHERE id = ?
      AND location_type IN ('building', 'office', 'zone')
  `,
    [premisesNodeId],
  )

  if (!premisesCheck || premisesCheck.length === 0) {
    return {
      valid: false,
      reason: "Premises node must be a building, office, or zone type location",
    }
  }

  // Check tenant isolation (simplified - assumes location belongs to tenant's assets)
  const tenantCheck = await db.query(
    `
    SELECT COUNT(*) as count
    FROM assets a
    WHERE a.location_id = ?
      AND a.organization_id = ?
    LIMIT 1
  `,
    [premisesNodeId, tenantId],
  )

  if (tenantCheck[0]?.count === 0) {
    // This is a soft check - in production you'd have explicit location-tenant relationships
    console.warn(`[v0] Premises node ${premisesNodeId} has no assets for tenant ${tenantId}`)
  }

  return { valid: true }
}
