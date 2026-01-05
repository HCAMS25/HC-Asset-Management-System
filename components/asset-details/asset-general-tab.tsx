"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Upload, Info } from "lucide-react"
import { CURRENCY } from "@/lib/constants"
import { AssetTagManager } from "@/components/tags/asset-tag-manager"

interface AssetGeneralTabProps {
  asset: any
}

const getBasisBadgeColor = (basis: string, type: "cost" | "date") => {
  if (type === "cost") {
    switch (basis) {
      case "ORIGINAL_COST":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "FAIR_VALUE_AT_RECOGNITION":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "DEEMED_COST":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  } else {
    switch (basis) {
      case "ORIGINAL_ACQUISITION_DATE":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "DATE_OF_RECOGNITION":
        return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }
}

const formatBasisLabel = (basis: string) => {
  return basis
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ")
}

export default function AssetGeneralTab({ asset }: AssetGeneralTabProps) {
  return (
    <div className="space-y-4">
      {/* Metadata Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Metadata</CardTitle>
          <CardDescription>Asset information and details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Asset ID</p>
              <p className="text-foreground font-mono text-lg">{asset.id}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Asset Name</p>
              <p className="text-foreground">{asset.name}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Category</p>
              <p className="text-foreground">{asset.category}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Status</p>
              <p className="text-foreground">{asset.status}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Condition</p>
              <p className="text-foreground">{asset.condition}</p>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Acquisition Date</p>
              <div className="flex items-center gap-2">
                <p className="text-foreground">{asset.acquisitionDate}</p>
                {asset.acquisitionDateBasis && (
                  <Badge className={getBasisBadgeColor(asset.acquisitionDateBasis, "date")}>
                    {formatBasisLabel(asset.acquisitionDateBasis)}
                  </Badge>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Acquisition Cost</p>
              <div className="flex items-center gap-2">
                <p className="text-foreground font-semibold">
                  {CURRENCY.SYMBOL}
                  {asset.acquisitionCost.toLocaleString()}
                </p>
                {asset.acquisitionCostBasis && (
                  <Badge className={getBasisBadgeColor(asset.acquisitionCostBasis, "cost")}>
                    {formatBasisLabel(asset.acquisitionCostBasis)}
                  </Badge>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Depreciation Start Date</p>
              <div className="flex items-center gap-2">
                <p className="text-foreground">{asset.depreciationStartDate || asset.acquisitionDate}</p>
                <Info className="w-4 h-4 text-muted-foreground" title="Always equals acquisition date per IPSAS 17" />
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Location</p>
              <p className="text-foreground text-sm">{asset.location}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Custodian</p>
              <p className="text-foreground">{asset.custodian}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tag Management Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Tags</CardTitle>
          <CardDescription>Categorize and organize assets with tags</CardDescription>
        </CardHeader>
        <CardContent>
          <AssetTagManager assetId={asset.id} assetCategory={asset.category} initialTags={asset.tags || []} />
        </CardContent>
      </Card>

      {(asset.acquisitionCostBasis || asset.acquisitionDateBasis) && (
        <Card className="border-blue-200 dark:border-blue-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Info className="w-5 h-5 text-blue-600" />
              Acquisition Basis (IPSAS 17 Compliance)
            </CardTitle>
            <CardDescription>Transparent disclosure of cost and date determination methods</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Cost Basis</p>
                <div className="flex items-center gap-2">
                  <Badge className={getBasisBadgeColor(asset.acquisitionCostBasis, "cost")}>
                    {formatBasisLabel(asset.acquisitionCostBasis)}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {asset.acquisitionCostBasis === "ORIGINAL_COST" &&
                    "This asset's cost represents the actual historical purchase price."}
                  {asset.acquisitionCostBasis === "ESTIMATED_HISTORICAL_COST" &&
                    "Cost estimated based on historical records or comparable assets."}
                  {asset.acquisitionCostBasis === "FAIR_VALUE_AT_RECOGNITION" &&
                    "Cost represents fair market value at initial recognition."}
                  {asset.acquisitionCostBasis === "REPLACEMENT_COST" &&
                    "Cost based on current replacement value of similar asset."}
                  {asset.acquisitionCostBasis === "DEEMED_COST" &&
                    "Cost deemed appropriate for initial recognition (legacy asset onboarding)."}
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Date Basis</p>
                <div className="flex items-center gap-2">
                  <Badge className={getBasisBadgeColor(asset.acquisitionDateBasis, "date")}>
                    {formatBasisLabel(asset.acquisitionDateBasis)}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {asset.acquisitionDateBasis === "ORIGINAL_ACQUISITION_DATE" &&
                    "This date represents the actual historical acquisition/purchase date."}
                  {asset.acquisitionDateBasis === "DATE_OF_RECOGNITION" &&
                    "Date represents when asset was first recognized in the Fixed Asset Register."}
                </p>
              </div>
            </div>

            <div className="bg-muted/50 p-3 rounded-md">
              <p className="text-xs text-muted-foreground">
                <strong>Net Book Value Formula:</strong> NBV = Acquisition Cost - Accumulated Depreciation
                <br />
                <strong>Depreciation Logic:</strong> Depreciation always starts from the acquisition date (
                {asset.depreciationStartDate || asset.acquisitionDate})
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Photo Attachments Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Photo Attachments</CardTitle>
          <CardDescription>Upload or view asset photos</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border-2 border-dashed border-border rounded-lg p-8 flex flex-col items-center justify-center bg-muted/30">
            <Upload className="w-10 h-10 text-muted-foreground mb-3" />
            <p className="text-muted-foreground text-center mb-3">Drag and drop images here or click to upload</p>
            <Button variant="outline">Upload Photo</Button>
          </div>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">{/* Placeholder for photos */}</div>
        </CardContent>
      </Card>
    </div>
  )
}
