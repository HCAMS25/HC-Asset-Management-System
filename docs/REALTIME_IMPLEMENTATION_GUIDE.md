# Real-Time Features Implementation Guide

## Overview

The FAMS application includes comprehensive real-time features using WebSocket (Socket.io) for instant updates across all modules.

## Architecture

### Server-Side Components

1. **RealtimeServer** (`lib/realtime-server.ts`)
   - WebSocket server with Socket.io
   - Authentication middleware
   - Channel-based subscription management
   - User connection tracking

2. **RealtimeEmitter** (`lib/realtime-emitter.ts`)
   - Utility for emitting events from API routes
   - Pre-configured methods for common events
   - Automatic notification delivery

3. **Emit API** (`app/api/realtime/emit/route.ts`)
   - HTTP endpoint for server-side event emission
   - Used by repositories and server actions

### Client-Side Hooks

1. **useRealtimeConnection**
   - Manages WebSocket connection lifecycle
   - Auto-reconnection with exponential backoff
   - Connection status tracking

2. **useRealtimeEvent**
   - Subscribe to specific events
   - Type-safe event handling
   - Automatic cleanup

3. **useRealtimeChannel**
   - Subscribe to event channels
   - Automatic subscription management

4. **Specialized Hooks**
   - `useRealtimeDashboard` - Dashboard metrics updates
   - `useRealtimeNotifications` - User notifications
   - `useRealtimeVerification` - Verification progress
   - `useRealtimeApprovals` - Approval queue updates

## Real-Time Events

### Asset Events
- `ASSET_CREATED` - New asset registered
- `ASSET_UPDATED` - Asset details modified
- `ASSET_DELETED` - Asset removed

### Approval Workflow Events
- `DISPOSAL_SUBMITTED` - Disposal request submitted
- `DISPOSAL_APPROVED` - Disposal approved
- `TRANSFER_SUBMITTED` - Transfer request submitted
- `REVALUATION_SUBMITTED` - Revaluation submitted

### Verification Events
- `VERIFICATION_PROGRESS` - Exercise progress updated
- `VERIFICATION_ASSET_SCANNED` - Asset scanned in field
- `VERIFICATION_EXCEPTION_RAISED` - Exception found

### System Events
- `NOTIFICATION_NEW` - New user notification
- `DASHBOARD_METRICS_UPDATE` - Dashboard data refreshed
- `AUDIT_LOG_ADDED` - New audit entry
- `USER_ONLINE/OFFLINE` - User presence status

## Usage Examples

### Subscribe to Real-Time Updates

```typescript
import { useRealtimeEvent, RealtimeEvent } from "@/hooks/use-realtime"

function MyComponent() {
  useRealtimeEvent(RealtimeEvent.ASSET_CREATED, (asset) => {
    console.log("New asset created:", asset)
    // Update local state or refetch data
  })
}
```

### Emit Events from API Routes

```typescript
import { RealtimeEmitter } from "@/lib/realtime-emitter"

export async function POST(request: NextRequest) {
  // Create asset
  const asset = await createAsset(data)
  
  // Emit real-time event
  await RealtimeEmitter.assetCreated(asset)
  
  return NextResponse.json(asset)
}
```

### Real-Time Verification Progress

```typescript
import { useRealtimeVerification } from "@/hooks/use-realtime"

function VerificationDashboard({ exerciseId }) {
  const { progress, recentScans } = useRealtimeVerification(exerciseId)
  
  return (
    <div>
      <p>Verified: {progress.verified}/{progress.total}</p>
      <ul>
        {recentScans.map(scan => (
          <li key={scan.id}>{scan.asset.name} - {scan.officer.name}</li>
        ))}
      </ul>
    </div>
  )
}
```

## Setup Instructions

### 1. Environment Variables

Add to `.env`:
```
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

### 2. Server Initialization

Initialize WebSocket server in your main server file:

```typescript
import { createServer } from "http"
import { RealtimeServer } from "@/lib/realtime-server"

const httpServer = createServer(app)
const realtimeServer = new RealtimeServer(httpServer)

// Store globally for access in API routes
(global as any).realtimeServer = realtimeServer

httpServer.listen(3001)
```

### 3. Client Setup

Wrap your app with auth provider (already done in layout.tsx):

```typescript
import { AuthProvider } from "@/lib/auth-context"

export default function RootLayout({ children }) {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  )
}
```

## Best Practices

1. **Always clean up subscriptions** - Hooks handle this automatically
2. **Use typed events** - Leverage RealtimeEvent enum for type safety
3. **Channel organization** - Subscribe to specific channels, not global
4. **Error handling** - Check connection status before critical operations
5. **Debounce rapid updates** - Use debouncing for high-frequency events

## Performance Considerations

- WebSocket connections are reused across components
- Automatic reconnection prevents dropped connections
- Channel-based subscriptions reduce unnecessary data transfer
- Connection pooling on server manages many concurrent users

## Security

- JWT authentication required for WebSocket connections
- User-specific events only sent to authenticated users
- Channel subscriptions validated against user permissions
- All events logged in audit trail
