# Location Recent/Frequent Shortcuts

## Overview

The Recent/Frequent Shortcuts feature tracks user location usage patterns and provides quick access to commonly used locations, dramatically reducing data entry time for repetitive asset creation tasks.

## Features

### 1. **Dual View Tabs**
- **Recent**: Last 5 locations used (chronological)
- **Frequent**: Top 5 most-used locations (by count)

### 2. **Context-Aware History**
- Separate tracking for different contexts:
  - `asset_create`: Asset creation forms
  - `asset_edit`: Asset editing forms
  - `transfer`: Transfer workflows
  - `verification`: Verification exercises

### 3. **One-Click Selection**
- Click any shortcut to instantly populate location fields
- Automatic mode switching from template to manual
- Full path display for context

### 4. **Automatic Recording**
- Location usage recorded on successful asset creation/edit
- Usage count incremented for repeated selections
- Timestamp updated for recency sorting

## Database Schema

```sql
user_location_history
├── id (PK)
├── user_id (FK → users.id)
├── location_node_id (FK → location_node.id)
├── used_at (timestamp)
├── usage_count (integer)
├── context (text)
└── UNIQUE(user_id, location_node_id, context)
```

## API Endpoints

### GET `/api/location-history/recent`
Returns user's most recently used locations.

**Query Parameters:**
- `context`: Filter by usage context (default: "asset_create")
- `limit`: Number of results (default: 5)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "location_node_id": 123,
      "location_name": "Room 204",
      "location_type": "room",
      "full_path": "Nigeria > FCT > Abuja HC > Main Building > Floor 2 > Room 204",
      "used_at": "2025-01-15T10:30:00Z",
      "usage_count": 5
    }
  ]
}
```

### GET `/api/location-history/frequent`
Returns user's most frequently used locations.

**Query Parameters:** Same as recent endpoint

**Response:** Same structure as recent, sorted by usage_count DESC

### POST `/api/location-history/record`
Records a location usage event.

**Request Body:**
```json
{
  "locationNodeId": 123,
  "context": "asset_create"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Location usage recorded"
}
```

## UI Integration

### Asset Creation Modal

The shortcuts component appears above the location mode selector:

1. **Shortcuts Display**
   - Compact card with tabbed interface
   - Shows when user has history (otherwise hidden)
   - Recent tab selected by default

2. **Selection Behavior**
   - Clicking a shortcut:
     - Populates `location_node_id`
     - Triggers context auto-fill
     - Switches to manual mode
     - Shows resolved location summary

3. **Recording Behavior**
   - Usage recorded on form submission
   - Only if location_node_id is set
   - Non-blocking (failures don't affect creation)

## Performance Optimizations

### 1. **Database Indexes**
```sql
CREATE INDEX idx_user_location_history_user_context 
  ON user_location_history(user_id, context, used_at DESC);
```

### 2. **History Cleanup**
Automatic cleanup keeps last 100 entries per user/context:
```sql
SELECT cleanup_old_location_history();
```

Run via cron job or scheduled task.

### 3. **Query Optimization**
- Recursive CTE for full path (computed on read)
- Join with location_node for validation
- User-scoped queries prevent data leakage

## User Benefits

### Time Savings
- **Before**: 5+ clicks through cascading dropdowns
- **After**: 1 click on recent location
- **Savings**: 80-90% reduction in location selection time

### Pattern Recognition
- System learns user's common locations
- Adapts to changing work patterns
- Reduces cognitive load for repetitive tasks

## Security & Privacy

### Multi-Tenancy
- History scoped by user_id
- Cascade delete on user deletion
- Context isolation prevents cross-contamination

### Data Retention
- Configurable cleanup threshold (default: 100 per context)
- No sensitive data stored (only location references)
- Audit trail via timestamps

## Future Enhancements

1. **Smart Suggestions**
   - ML-based predictions
   - Time-of-day patterns
   - Category-based recommendations

2. **Team Sharing**
   - Share frequent locations with team
   - Departmental templates
   - Organization-wide shortcuts

3. **Analytics**
   - Location usage reports
   - Popular locations dashboard
   - Optimization recommendations
