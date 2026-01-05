# Frontend API Client Implementation Guide

## Overview

The FAMS frontend API client provides a complete type-safe layer for communicating with the backend API. It includes:

1. **API Service Layer** - Typed methods for all endpoints
2. **Authentication Context** - Token management and protected routes
3. **React Query Hooks** - Query and mutation hooks with caching
4. **Error Handling** - User-friendly error messages and retry logic

## Architecture

### 1. API Client (`lib/api-client.ts`)

Low-level HTTP client with:
- Request/response interceptors
- Automatic retries on failure
- Timeout handling
- Authentication headers
- Compression support
- Logging for debugging

### 2. API Service (`lib/api-service.ts`)

High-level service methods:
- Typed methods for each endpoint
- FormData handling for file uploads
- Consistent error handling
- Request transformation

### 3. Authentication (`lib/auth-context.tsx`)

Authentication management:
- Login/logout functionality
- Token storage in localStorage
- Session persistence
- Protected route guards
- Permission checking

### 4. Query Hooks (`hooks/use-api-hooks.ts`)

React Query hooks for:
- Data fetching with caching
- Mutations with optimistic updates
- Automatic refetching
- Cache invalidation

## Usage Examples

### Basic Data Fetching

```typescript
import { useAssets } from "@/hooks/use-api-hooks"

function AssetList() {
  const { data, loading, error, refetch } = useAssets({
    page: 1,
    pageSize: 50,
    category: "Vehicles"
  })

  if (loading) return <Spinner />
  if (error) return <Error message={error} />

  return (
    <div>
      {data?.data.map(asset => (
        <AssetCard key={asset.id} asset={asset} />
      ))}
    </div>
  )
}
```

### Mutations with Optimistic Updates

```typescript
import { useCreateAsset } from "@/hooks/use-api-hooks"

function CreateAssetForm() {
  const { mutate, loading, error } = useCreateAsset()

  const handleSubmit = async (formData: FormData) => {
    try {
      await mutate(formData)
      alert("Asset created successfully!")
    } catch (err) {
      console.error("Failed to create asset:", err)
    }
  }

  return <form onSubmit={handleSubmit}>...</form>
}
```

### Authentication

```typescript
import { useAuth } from "@/lib/auth-context"

function Header() {
  const { user, logout, isAuthenticated } = useAuth()

  if (!isAuthenticated) return <LoginButton />

  return (
    <div>
      <span>Welcome, {user.userName}</span>
      <button onClick={logout}>Logout</button>
    </div>
  )
}
```

### Protected Routes

Routes are automatically protected by the AuthProvider. Users will be redirected to `/login` if they try to access protected routes without authentication.

## Query Keys

All query keys are centralized in `QUERY_KEYS` for consistency:

```typescript
QUERY_KEYS.assets()
QUERY_KEYS.assetById("asset-123")
QUERY_KEYS.disposals({ status: "Pending Approval" })
```

## Cache Invalidation

Mutations automatically invalidate related queries:

```typescript
useCreateAsset() // Invalidates QUERY_KEYS.assets()
useApproveDisposal(id) // Invalidates disposal and assets queries
```

## Error Handling

All errors are caught and displayed with user-friendly messages:

- Network errors: "Connection failed. Please check your internet."
- 401 Unauthorized: Automatically redirects to login
- 403 Forbidden: "You don't have permission to perform this action."
- 404 Not Found: "Resource not found."
- 500 Server Error: "An error occurred. Please try again later."

## Loading States

All hooks provide loading states:

```typescript
const { data, loading, error } = useAssets()

if (loading) return <Spinner />
if (error) return <ErrorMessage message={error} />
return <DataDisplay data={data} />
```

## Real-time Updates

Queries can be configured for real-time updates:

```typescript
useVerificationExerciseById(id, {
  refetchInterval: 30000 // Refetch every 30 seconds
})
```

## Token Refresh

The AuthContext automatically handles token expiration and refresh.

## Best Practices

1. **Always use hooks** - Don't call ApiService directly in components
2. **Cache invalidation** - Ensure mutations invalidate related queries
3. **Error boundaries** - Wrap components in error boundaries
4. **Loading states** - Always show loading indicators
5. **Optimistic updates** - Use for better UX on mutations
6. **Query keys** - Use centralized QUERY_KEYS constant

## Complete Hook List

- `useAssets()` - Get paginated asset list
- `useAssetById(id)` - Get single asset details
- `useCreateAsset()` - Create new asset
- `useUpdateAsset(id)` - Update asset
- `useDeleteAsset()` - Delete asset
- `useBulkUploadAssets()` - Bulk upload CSV
- `useDisposals()` - Get disposal requests
- `useApproveDisposal(id)` - Approve disposal
- `useTransfers()` - Get transfer requests
- `useRevaluations()` - Get revaluations
- `useVerificationExercises()` - Get verification exercises
- `useCurrentUser()` - Get current user session

See `hooks/use-api-hooks.ts` for complete list.
