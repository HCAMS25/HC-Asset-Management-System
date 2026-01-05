# Location Session Lock Mode

## Overview

The Session Lock Mode feature allows users to "lock" a location for their current session, automatically pre-filling location fields for all new assets created during that session. This dramatically speeds up bulk data entry when creating multiple assets in the same location.

## Features

### Session Lock Toggle

Located in the asset creation modal's location section:
- **Toggle Switch**: "Lock location for this session"
- **Visual Indicators**: Lock/Unlock icons
- **Status Banner**: Shows locked location details when active

### User Experience

**When Unlocked (Default)**:
- Users select location normally via templates, recent shortcuts, or manual entry
- Each asset creation requires location selection

**When Locked**:
- Location fields are pre-filled with the locked location
- Location controls are visually disabled (greyed out)
- Users cannot change the location unless they unlock
- Banner displays the locked location path
- Lock persists across multiple asset creations

### Locking Process

1. User selects a location via any method (template, recent, manual)
2. User toggles "Lock location for this session" switch
3. System stores the location in session storage
4. Success toast: "Location locked for this session"
5. Location fields become pre-filled and locked for subsequent creates

### Unlocking Process

1. User toggles the switch off
2. System clears the session lock
3. Success toast: "Location unlocked for this session"
4. Location fields become editable again

## Technical Implementation

### Backend API

**Endpoint**: `/api/location-history/session-lock`

**GET** - Retrieve current session lock
```typescript
Query params: ?context=asset_create
Response: { success: true, data: { locationNodeId, fullPath, timestamp } }
```

**POST** - Set session lock
```typescript
Body: { context, locationNodeId, fullPath }
Response: { success: true, message: "Session locked" }
```

**DELETE** - Clear session lock
```typescript
Query params: ?context=asset_create
Response: { success: true, message: "Session unlocked" }
```

### Session Storage

- **Storage**: In-memory Map (production should use Redis)
- **Key Format**: `${userId}:${context}`
- **TTL**: 24 hours auto-expiry
- **Scope**: Per user, per context

### Frontend State

```typescript
const [isSessionLocked, setIsSessionLocked] = useState(false)
const [sessionLockedLocation, setSessionLockedLocation] = useState<{
  locationNodeId: number
  fullPath: string
} | null>(null)
```

## Use Cases

### Bulk Asset Registration

**Scenario**: ICT Officer registering 50 new laptops delivered to the Abuja Main Registry

**Without Session Lock**:
- 50 × location selections = 250+ clicks (5 levels each)
- High error risk from repetitive entry
- 15-20 minutes for location entry alone

**With Session Lock**:
1. Create first laptop, select location: Nigeria → Abuja → Main Registry → Ground Floor → ICT Store
2. Enable session lock
3. Create remaining 49 laptops: Location pre-filled, only enter asset details
4. Total time saved: ~12 minutes

### Annual Verification Data Entry

**Scenario**: Entering verification results for 100+ assets in Building A

**Workflow**:
1. Start verification entry for Building A, Floor 3, Room 301
2. Lock session to that location
3. Process all assets found in that room
4. Move to next room, update lock
5. Continue room by room

### Transfer Processing

**Scenario**: Transferring 30 computers from old office to new office

**Workflow**:
1. Create transfer batch
2. Lock destination: New Office location
3. Add 30 assets to transfer - destination pre-filled
4. Submit batch transfer

## Best Practices

### When to Use Session Lock

✅ **Good Use Cases**:
- Creating multiple assets in the same location
- Bulk data entry sessions
- Verification exercise data capture
- Transfer batch processing
- Physical inventory counting

❌ **Poor Use Cases**:
- Creating assets in different locations
- One-off asset registrations
- Mixed-location scenarios

### Workflow Tips

1. **Start with Templates**: Use location templates for first asset, then lock
2. **Unlock When Changing Locations**: Don't forget to unlock when moving to new area
3. **Visual Confirmation**: Always verify the locked location banner before bulk entry
4. **Session Expiry**: Locks expire after 24 hours for security

## Security & Permissions

### Access Control

- Session locks are **user-specific** - no cross-user interference
- Session locks are **tenant-isolated** - multi-tenant safe
- Users can only lock locations they have access to
- RBAC permissions still apply to asset creation

### Data Privacy

- Session storage does not persist sensitive data
- Only location references (IDs and paths) are stored
- Automatic cleanup after 24 hours
- Session clears on logout (if implemented)

## Future Enhancements

### Planned Features

1. **Multi-Location Lock**: Lock multiple locations for complex workflows
2. **Lock Templates**: Save commonly used lock configurations
3. **Team Locks**: Share locked locations with team members
4. **Analytics**: Track time saved via session locks
5. **Smart Unlock**: Auto-suggest unlock when pattern changes detected

### Integration Points

- **Bulk Upload**: Apply session locks to CSV imports
- **Mobile App**: Session locks for field data capture
- **Verification Module**: Automatic location locking per room
- **Transfer Module**: Lock source/destination separately

## Troubleshooting

### Lock Not Persisting

**Issue**: Lock clears after each asset creation
**Solution**: Check browser session storage, verify API responses

### Cannot Unlock

**Issue**: Switch toggle doesn't respond
**Solution**: Refresh page, session will auto-clear after 24h

### Wrong Location Locked

**Issue**: Locked location doesn't match selection
**Solution**: Unlock, verify location selection, re-lock

## Testing

### Manual Test Scenarios

1. **Lock/Unlock Cycle**: Toggle on/off multiple times
2. **Multi-Asset Creation**: Create 5 assets with locked location
3. **Session Persistence**: Lock, close modal, reopen - should remain locked
4. **Expiry Test**: Wait 24h, verify auto-clear
5. **Context Isolation**: Lock in asset_create, verify asset_edit is independent

### Automated Tests

```typescript
describe("Location Session Lock", () => {
  it("locks location and pre-fills on subsequent creates")
  it("unlocks location and re-enables fields")
  it("persists lock across modal open/close")
  it("expires lock after 24 hours")
  it("isolates locks by user and context")
})
```

## Analytics & Metrics

### Tracking

- Lock usage frequency
- Average time saved per locked session
- Most commonly locked locations
- Lock duration before unlock
- Assets created per locked session

### Success Metrics

- Reduced data entry time for bulk operations
- Decreased location selection errors
- Increased user satisfaction scores
- Higher throughput during bulk registration
