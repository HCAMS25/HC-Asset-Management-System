import { type NextRequest, NextResponse } from "next/server"
import { logQRCodeScan } from "@/lib/qr-code-generator"
import { findMockAssetById } from "@/lib/mock-data"

/**
 * GET /a/:assetId
 * Asset lookup by scanning QR code
 * This route is encoded in QR codes and handles scan authentication
 */
export async function GET(request: NextRequest, { params }: { params: { assetId: string } }) {
  try {
    const { assetId } = params

    const authHeader = request.headers.get("authorization")
    const userId = authHeader ? "USER_ID_FROM_TOKEN" : null // TODO: Extract from JWT

    if (userId) {
      await logQRCodeScan(assetId, userId, {
        deviceType: request.headers.get("user-agent") || undefined,
        ipAddress: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || undefined,
        userAgent: request.headers.get("user-agent") || undefined,
        actionContext: "VIEW",
      })
    }

    const mockAsset = findMockAssetById(assetId)

    if (!mockAsset) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "ASSET_NOT_FOUND",
            message: `Asset with ID "${assetId}" could not be found in the system.`,
          },
        },
        { status: 404 },
      )
    }

    if (!userId) {
      return NextResponse.json({
        success: true,
        data: {
          assetId: mockAsset.assetId,
          assetName: mockAsset.name,
          requiresAuth: true,
          message: "Please login to view full asset details",
        },
      })
    }

    const assetData = {
      assetId: mockAsset.assetId,
      assetName: mockAsset.name,
      assetClass: mockAsset.category,
      division: `${mockAsset.divisionCode} Division`,
      currentLocation: {
        state: mockAsset.location.split(" - ")[0] || "FCT Abuja",
        lga: "Municipal Area Council",
        facility: mockAsset.location.split(" - ")[1] || "Main Building",
        room: mockAsset.location,
      },
      custodian: {
        name: mockAsset.custodian,
        department: "Asset Management",
        email: `${mockAsset.custodian.toLowerCase().replace(/\s+/g, ".")}@fhc.gov.ng`,
      },
      status: mockAsset.status,
      condition: mockAsset.condition,
      acquisitionCost: mockAsset.acquisitionCost,
      acquisitionCostBasis: mockAsset.acquisitionCostBasis,
      acquisitionDate: mockAsset.acquisitionDate,
      acquisitionDateBasis: mockAsset.acquisitionDateBasis,
      valuationDate: mockAsset.acquisitionDate,
      netBookValue: mockAsset.netBookValue,
      accumulatedDepreciation: mockAsset.accumulatedDepreciation,
      depreciationMethod: "Straight-Line",
      usefulLifeYears: 5,
    }

    if (mockAsset.status === "DISPOSED") {
      return NextResponse.json({
        success: true,
        data: {
          ...assetData,
          disposalBanner: {
            message: "DISPOSED on 2024-12-01 – Record retained for audit",
            allowedActions: [],
          },
        },
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        ...assetData,
        allowedActions: ["VERIFY_TAG", "REPORT_ISSUE", "INITIATE_TRANSFER", "ADD_NOTE"],
      },
    })
  } catch (error) {
    console.error("[API] Asset scan error:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "SCAN_ERROR",
          message: error.message || "Failed to retrieve asset details",
        },
      },
      { status: 500 },
    )
  }
}
