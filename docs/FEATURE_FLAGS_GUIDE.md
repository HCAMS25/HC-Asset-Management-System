# Feature Flags & A/B Testing Guide

## Overview

The FAMS application includes a comprehensive feature flag system that allows administrators to dynamically enable/disable features and run A/B tests without code deployments.

## Feature Flag System

### Frontend Usage

#### Check a Single Feature Flag

```tsx
import { useFeatureFlag } from "@/hooks/use-feature-flags"

function MyComponent() {
  const isEnabled = useFeatureFlag("enableWebSockets")
  
  if (!isEnabled) return null
  
  return <WebSocketComponent />
}
```

#### Conditional Rendering with Component

```tsx
import { FeatureFlag } from "@/components/feature-flag"

function MyPage() {
  return (
    <div>
      <FeatureFlag flag="enableBulkOperations">
        <BulkUploadButton />
      </FeatureFlag>
      
      <FeatureFlag 
        flag="betaAIAssistant" 
        fallback={<div>AI Assistant coming soon!</div>}
      >
        <AIAssistant />
      </FeatureFlag>
    </div>
  )
}
```

#### Higher-Order Component Pattern

```tsx
import { withFeatureFlag } from "@/components/feature-flag"

const EnhancedSearch = () => <div>New search UI</div>
const BasicSearch = () => <div>Standard search</div>

export default withFeatureFlag(
  EnhancedSearch, 
  "betaEnhancedSearch", 
  BasicSearch
)
```

### Admin Management

Administrators can toggle feature flags from the Admin Settings page:

1. Navigate to `/admin`
2. Select "Environment Variables" tab
3. Go to "Feature Flags" sub-tab
4. Toggle switches to enable/disable features

All changes are:
- Logged in the audit trail
- Applied instantly across all user sessions
- Persisted in localStorage for fast access

## A/B Testing System

### Frontend Usage

#### Get User's Assigned Variant

```tsx
import { useABTest } from "@/hooks/use-ab-test"

function Dashboard() {
  const variant = useABTest("newDashboard")
  
  return variant === "variant" ? <NewDashboard /> : <OldDashboard />
}
```

#### Wrapper Component Pattern

```tsx
import { ABTestWrapper } from "@/components/ab-test-wrapper"

function MyPage() {
  return (
    <ABTestWrapper
      testKey="newDashboard"
      control={<OldDashboard />}
      variant={<NewDashboard />}
    />
  )
}
```

#### Track Events

```tsx
import { useABTestTracking } from "@/hooks/use-ab-test"

function SearchComponent() {
  const { track } = useABTestTracking("enhancedSearch")
  
  const handleSearch = (query: string) => {
    track("search_performed", { query, resultsCount: 10 })
  }
  
  return <SearchBox onSearch={handleSearch} />
}
```

### How It Works

1. **Consistent Assignment**: Users are assigned to variants using a hash of their user ID, ensuring they always see the same experience
2. **Percentage-based Rollout**: Configure what percentage of users see each variant
3. **Event Tracking**: Track user interactions to measure experiment success
4. **Admin Control**: Enable/disable tests and adjust percentages without code changes

### Admin Management

1. Navigate to `/admin`
2. Select "Environment Variables" tab
3. Go to "Feature Flags" sub-tab
4. Scroll to "A/B Testing Experiments"
5. Toggle tests on/off and adjust rollout percentages

## API Endpoints

### Feature Flags

```typescript
// Get all feature flags
GET /api/admin/feature-flags
Authorization: Bearer <admin-token>

// Update a feature flag
POST /api/admin/feature-flags
Authorization: Bearer <admin-token>
{
  "flagKey": "enableWebSockets",
  "enabled": true
}
```

### A/B Tests

```typescript
// Get all A/B tests
GET /api/admin/ab-tests
Authorization: Bearer <admin-token>

// Update an A/B test
POST /api/admin/ab-tests
Authorization: Bearer <admin-token>
{
  "testKey": "newDashboard",
  "enabled": true,
  "percentage": 50
}
```

## Best Practices

1. **Start Small**: Roll out new features to small percentages first
2. **Monitor Metrics**: Track key metrics before, during, and after experiments
3. **Document Decisions**: Add descriptions to all flags and tests
4. **Clean Up**: Remove old flags after features are fully rolled out
5. **Test Thoroughly**: Verify both enabled and disabled states
6. **Use Fallbacks**: Always provide fallback UI for disabled features

## Available Feature Flags

See `config/feature-flags.ts` for the complete list of available flags.

## Available A/B Tests

See `config/ab-tests.ts` for the complete list of active experiments.
