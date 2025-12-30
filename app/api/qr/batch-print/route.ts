import { type NextRequest, NextResponse } from "next/server"
import { generateQRCode } from "@/lib/qr-code-generator"
import { getPool } from "@/lib/database"
import type { RowDataPacket } from "mysql2"

export async function POST(request: NextRequest) {
  try {
    const { assetIds } = await request.json()

    if (!assetIds || !Array.isArray(assetIds) || assetIds.length === 0) {
      return NextResponse.json({ error: "No asset IDs provided" }, { status: 400 })
    }

    const pool = getPool()
    const connection = await pool.getConnection()

    try {
      // Fetch asset details
      const placeholders = assetIds.map(() => "?").join(",")
      const [assets] = await connection.query<RowDataPacket[]>(
        `SELECT asset_id, name, category 
         FROM assets 
         WHERE asset_id IN (${placeholders})`,
        assetIds,
      )

      if (!assets || assets.length === 0) {
        return NextResponse.json({ error: "No assets found" }, { status: 404 })
      }

      // Generate QR codes for all assets
      const qrData = await Promise.all(
        assets.map(async (asset) => {
          const qr = await generateQRCode(asset.asset_id)
          return {
            assetId: asset.asset_id,
            assetName: asset.name,
            category: asset.category,
            qrImageDataUrl: qr.qrImageDataUrl,
          }
        }),
      )

      // Update print status for all assets
      await connection.query(
        `UPDATE assets 
         SET qr_status = 'PRINTED',
             qr_print_count = qr_print_count + 1,
             qr_last_printed_at = CURRENT_TIMESTAMP
         WHERE asset_id IN (${placeholders})`,
        assetIds,
      )

      // Generate HTML for printing
      const html = generateBatchPrintHTML(qrData)

      return new NextResponse(html, {
        headers: {
          "Content-Type": "text/html",
          "Content-Disposition": `attachment; filename="QR_Labels_${new Date().toISOString().split("T")[0]}.html"`,
        },
      })
    } finally {
      connection.release()
    }
  } catch (error) {
    console.error("[Batch Print] Error:", error)
    return NextResponse.json({ error: "Failed to generate batch print" }, { status: 500 })
  }
}

function generateBatchPrintHTML(qrData: any[]): string {
  const labels = qrData
    .map(
      (item) => `
    <div class="label">
      <div class="label-header">Federal High Court of Nigeria</div>
      <div class="label-body">
        <img src="${item.qrImageDataUrl}" alt="QR Code" class="qr-image" />
        <div class="label-info">
          <div class="asset-id">${item.assetId}</div>
          <div class="asset-name">${item.assetName}</div>
          <div class="category">${item.category}</div>
        </div>
      </div>
    </div>
  `,
    )
    .join("")

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>QR Code Labels</title>
  <style>
    @page {
      size: 4in 2in;
      margin: 0;
    }
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: Arial, sans-serif;
    }
    .label {
      width: 4in;
      height: 2in;
      padding: 0.2in;
      page-break-after: always;
      border: 1px solid #ccc;
      display: flex;
      flex-direction: column;
    }
    .label-header {
      font-size: 8pt;
      font-weight: bold;
      text-align: center;
      padding-bottom: 0.1in;
      border-bottom: 1px solid #000;
      margin-bottom: 0.1in;
    }
    .label-body {
      display: flex;
      gap: 0.15in;
      flex: 1;
      align-items: center;
    }
    .qr-image {
      width: 1.3in;
      height: 1.3in;
    }
    .label-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .asset-id {
      font-size: 14pt;
      font-weight: bold;
      font-family: 'Courier New', monospace;
    }
    .asset-name {
      font-size: 9pt;
      margin-top: 0.05in;
      line-height: 1.2;
    }
    .category {
      font-size: 7pt;
      color: #666;
      margin-top: 0.05in;
    }
    @media print {
      body { margin: 0; }
      .label { border: none; }
    }
  </style>
</head>
<body>
  ${labels}
  <script>
    window.onload = function() {
      window.print();
    };
  </script>
</body>
</html>
  `
}
