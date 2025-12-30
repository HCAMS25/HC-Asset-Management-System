import { type NextRequest, NextResponse } from "next/server"
import { getMockAssets, addMockAssets, getMockTags, addMockAssetTag } from "@/lib/mock-data"
import { getAssetClassCodeFromCategory } from "@/lib/asset-id-generator"

export async function POST(request: NextRequest) {
  try {
    console.log("[v0 API] Bulk upload request received")

    const formData = await request.formData()
    const file = formData.get("file") as File
    const category = formData.get("category") as string
    const validateOnly = formData.get("validateOnly") === "true"

    console.log("[v0 API] File:", file?.name, "Category:", category, "Validate only:", validateOnly)

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "MISSING_FILE", message: "No file provided" },
        },
        { status: 400 },
      )
    }

    if (!category) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "MISSING_CATEGORY", message: "Category is required" },
        },
        { status: 400 },
      )
    }

    const content = await file.text()
    console.log("[v0 API] File content length:", content.length)

    const lines = content.split("\n").filter((line) => line.trim())
    const headers = lines[0].split(",").map((h) => h.trim())
    console.log("[v0 API] Headers:", headers.join(", "))
    console.log("[v0 API] Total rows to process:", lines.length - 1)

    const assets = []
    const errors = []
    const assetTagMappings: Array<{ assetId: string; tagNames: string[] }> = []

    const currentAssets = getMockAssets()
    const allTags = getMockTags()

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map((v) => v.trim())

      if (values.length !== headers.length) {
        errors.push({
          row: i + 1,
          message: "Column count mismatch",
        })
        continue
      }

      const csvData: any = {}
      headers.forEach((header, index) => {
        csvData[header] = values[index]
      })

      const requiredFields = [
        "asset_name",
        "category",
        "acquisition_cost",
        "acquisition_cost_basis",
        "acquisition_date",
        "acquisition_date_basis",
        "depreciation_start_date",
        "useful_life_years",
        "residual_value",
        "context_node",
        "premises",
        "custodian",
      ]

      const missingFields = requiredFields.filter((field) => !csvData[field] || csvData[field] === "")
      if (missingFields.length > 0) {
        errors.push({
          row: i + 1,
          message: `Missing required fields: ${missingFields.join(", ")}`,
        })
        continue
      }

      if (csvData.category !== category) {
        errors.push({
          row: i + 1,
          message: `Category mismatch: expected ${category}, got ${csvData.category}`,
        })
        continue
      }

      const assetClassCode = getAssetClassCodeFromCategory(csvData.category)
      const recognitionYear = new Date().getFullYear()
      const assetCount = currentAssets.length + assets.length + 1

      const assetDisplayId = `ASSET-${String(assetCount).padStart(5, "0")}`
      const formattedAssetId = `FHC-${csvData.context_node || "UNK"}-${assetClassCode}-${recognitionYear}-${String(assetCount).padStart(4, "0")}`

      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&ecc=H&qzone=2&data=${encodeURIComponent(`https://v0-hc-asset-management-system.vercel.app/asset-details?id=${assetDisplayId}`)}`

      const newAsset = {
        id: assetDisplayId,
        assetId: formattedAssetId,
        name: csvData.asset_name,
        category: csvData.category,
        acquisitionCost: Number.parseFloat(csvData.acquisition_cost),
        acquisitionCostBasis: csvData.acquisition_cost_basis,
        acquisitionDate: csvData.acquisition_date,
        acquisitionDateBasis: csvData.acquisition_date_basis,
        depreciationStartDate: csvData.depreciation_start_date,
        accumulatedDepreciation: 0,
        netBookValue: Number.parseFloat(csvData.acquisition_cost),
        location: csvData.premises || "Unknown Location",
        location_context: {
          context_node_id: csvData.context_node,
          context_node_name: csvData.context_node,
          context_node_type: "ADMIN_UNIT",
          premises_node_id: csvData.premises,
          premises_node_name: csvData.premises,
          premises_type: "OFFICE",
          location_node_id: csvData.building || csvData.premises,
          location_node_name: csvData.building || csvData.premises,
          location_node_type: csvData.building ? "BUILDING" : "PREMISES",
          full_path: `${csvData.context_node} > ${csvData.premises}${csvData.building ? ` > ${csvData.building}` : ""}`,
        },
        location_node_id: csvData.building || csvData.premises,
        premises_node_id: csvData.premises,
        context_node_id: csvData.context_node,
        custodian: csvData.custodian,
        status: csvData.status || "ACTIVE",
        condition: csvData.condition || "GOOD",
        divisionCode: csvData.context_node || "UNK",
        assetClassCode: assetClassCode,
        recognitionYear: recognitionYear,
        qrCode: qrCodeUrl,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      assets.push(newAsset)

      if (csvData.tags && csvData.tags.trim()) {
        const tagNames = csvData.tags
          .split(";")
          .map((tag: string) => tag.trim())
          .filter((tag: string) => tag.length > 0)

        if (tagNames.length > 0) {
          assetTagMappings.push({
            assetId: assetDisplayId,
            tagNames,
          })
        }
      }
    }

    console.log("[v0 API] Processed", assets.length, "valid assets,", errors.length, "errors")

    if (validateOnly) {
      return NextResponse.json({
        success: errors.length === 0,
        data: {
          validCount: assets.length,
          errorCount: errors.length,
          errors,
        },
      })
    }

    if (errors.length > 0) {
      console.error("[v0 API] Bulk upload had errors:", errors)
      return NextResponse.json(
        {
          success: false,
          data: {
            imported: 0,
            failed: errors.length,
            errors,
          },
        },
        { status: 400 },
      )
    }

    addMockAssets(assets)
    console.log("[v0 API] Successfully persisted", assets.length, "assets to mock data")

    let tagAssignmentCount = 0
    const tagWarnings: string[] = []

    for (const mapping of assetTagMappings) {
      for (const tagName of mapping.tagNames) {
        // Find tag by name (case-insensitive)
        const matchedTag = allTags.find((tag) => tag.tag_name.toLowerCase() === tagName.toLowerCase() && tag.is_active)

        if (matchedTag) {
          addMockAssetTag({
            asset_tag_id: `asset_tag_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            asset_id: mapping.assetId,
            tag_id: matchedTag.tag_id,
            assigned_at: new Date().toISOString(),
            assigned_by: "bulk_upload",
          })
          tagAssignmentCount++
        } else {
          tagWarnings.push(`Tag "${tagName}" not found for asset ${mapping.assetId}`)
        }
      }
    }

    if (tagWarnings.length > 0) {
      console.log("[v0 API] Tag warnings:", tagWarnings)
    }

    console.log("[v0 API] Successfully assigned", tagAssignmentCount, "tags to assets")

    return NextResponse.json({
      success: true,
      data: {
        imported: assets.length,
        failed: 0,
        assets: assets,
        tagAssignments: tagAssignmentCount,
        tagWarnings: tagWarnings.length > 0 ? tagWarnings : undefined,
      },
      message: `Successfully imported ${assets.length} asset${assets.length !== 1 ? "s" : ""} with ${tagAssignmentCount} tag assignments`,
    })
  } catch (error) {
    console.error("[v0 API] Bulk upload error:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "BULK_UPLOAD_ERROR",
          message: error instanceof Error ? error.message : "Failed to process bulk upload",
        },
      },
      { status: 500 },
    )
  }
}
