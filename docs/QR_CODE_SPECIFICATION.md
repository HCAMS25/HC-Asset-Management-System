# QR Code Implementation Specification

## QR Code Generation - GoQR.me API

The FAMS application uses the GoQR.me API (https://api.qrserver.com) to generate QR codes for asset labels.

### API Endpoint
```
https://api.qrserver.com/v1/create-qr-code/
```

### Parameters Used

| Parameter | Value | Description |
|-----------|-------|-------------|
| `size` | `400x400` | QR code image dimensions (pixels) |
| `ecc` | `H` | Error Correction Level - HIGH (30% recovery) |
| `qzone` | `2` | Quiet zone (margin) around QR code in modules |
| `data` | `https://fams.fhc.gov.ng/a/{ASSET_ID}` | The URL encoded in the QR code |

### Error Correction Levels

GoQR.me supports four error correction levels:

- **L (Low)** - 7% damage recovery
- **M (Medium)** - 15% damage recovery
- **Q (Quartile)** - 25% damage recovery
- **H (High)** - 30% damage recovery ✓ **Selected**

We use **Level H** for maximum durability in field conditions where labels may experience:
- Physical wear and tear
- Dirt and smudges
- Partial damage
- Poor lighting conditions

### Label Format

**Physical Dimensions:** 4 inches × 2 inches

**Label Components:**
1. **Header** (Fixed Text)
   - "PROPERTY OF THE FEDERAL HIGH COURT OF NIGERIA"
   - Uppercase, bold, centered
   
2. **QR Code**
   - 250×250 pixels when displayed
   - High error correction (H)
   - 2-module quiet zone for scanning reliability
   - Centered with adequate spacing
   
3. **Asset ID** (Human-Readable)
   - Format: `ASSET ID: FHC-{DIVISION}-{CLASS}-{YEAR}-{SEQUENCE}`
   - Bold text for easy reading
   
4. **Optional Information**
   - Division code (if not obvious from Asset ID)
   - Asset name (truncated to 40 characters)
   
5. **Warning Text**
   - "DO NOT REMOVE"
   - Red text, bold, prominent

### QR Code Content

The QR code encodes a URL in the following format:
```
https://fams.fhc.gov.ng/a/{ASSET_ID}
```

**Example:**
```
https://fams.fhc.gov.ng/a/FHC-ABJ01-ITA-2025-00013
```

When scanned, this URL:
1. Opens the asset's public detail page
2. Logs the scan event with GPS coordinates
3. Allows verification officers to record asset status
4. Displays asset information to authorized users

### Testing QR Codes

All QR codes in the mock data are **real and scannable**. You can test them by:

1. Opening the Asset Register page
2. Clicking on any asset's "QR Code" button
3. Scanning the displayed QR code with your phone camera
4. The code will redirect to `/a/{ASSET_ID}` route

### Example QR Code URLs

**Asset:** FHC-FHC-LAN-2020-0001
```
https://api.qrserver.com/v1/create-qr-code/?size=400x400&ecc=H&qzone=2&data=https%3A%2F%2Ffams.fhc.gov.ng%2Fa%2FFHC-FHC-LAN-2020-0001
```

**Asset:** FHC-CAD-BLD-2021-0002
```
https://api.qrserver.com/v1/create-qr-code/?size=400x400&ecc=H&qzone=2&data=https%3A%2F%2Ffams.fhc.gov.ng%2Fa%2FFHC-CAD-BLD-2021-0002
```

### Print Specifications

- **Paper:** Durable adhesive label stock
- **Printer:** Thermal transfer or laser printer recommended
- **Resolution:** Minimum 300 DPI for sharp QR codes
- **Lamination:** Optional weather-resistant lamination for outdoor assets

### Scanning Requirements

**Minimum Device Requirements:**
- Any smartphone with camera (2015 or newer)
- Built-in QR code reader (iOS 11+, Android 8+)
- No special app required

**Optimal Scanning Distance:** 4-8 inches from camera

**Lighting:** Works in normal indoor/outdoor lighting; flash may be needed in very dark conditions

### Audit Trail

Every QR code interaction is logged:
- Scan timestamp
- GPS coordinates (if available)
- Device information
- User ID (if authenticated)
- Action taken (view, verify, report issue)
