# FAMS Configuration Management Guide

## Overview

The FAMS application uses a comprehensive configuration management system with environment-specific settings, feature flags, and A/B testing capabilities.

## Configuration Structure

```
config/
├── index.ts                 # Main configuration entry point
├── environments/
│   ├── development.ts       # Development environment
│   ├── staging.ts          # Staging environment
│   └── production.ts       # Production environment
├── feature-flags.ts        # Feature toggle configuration
└── ab-tests.ts            # A/B testing experiments
```

## Environment Variables

### Required Variables

All environments require these variables:

```bash
# Database
DB_HOST=
DB_USER=
DB_PASSWORD=
DB_NAME=

# Authentication
JWT_SECRET=              # Minimum 32 characters
REFRESH_TOKEN_SECRET=
CSRF_TOKEN_SECRET=
```

### Production-Specific Requirements

Production environment requires additional security:

```bash
DB_SSL_ENABLED=true
SENTRY_DSN=
REDIS_PASSWORD=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
```

## Usage Examples

### Import Configuration

```typescript
import config, { isFeatureEnabled, getABTestVariant } from "@/config"

// Access environment-specific settings
console.log(config.database.host)
console.log(config.app.apiUrl)

// Check feature flags
if (isFeatureEnabled("enableWebSockets")) {
  // Initialize WebSocket connection
}

// Get A/B test variant
const variant = getABTestVariant("newDashboard")
if (variant === "variant") {
  // Show new dashboard
} else {
  // Show old dashboard
}
```

### Environment Detection

```typescript
import config from "@/config"

if (config.isDevelopment) {
  console.log("Running in development mode")
}

if (config.isProduction) {
  // Enable production-only features
}
```

### Feature Flags in Components

```typescript
"use client"

import { isFeatureEnabled } from "@/config"

export function DashboardPage() {
  const showRealtime = isFeatureEnabled("enableRealtimeNotifications")

  return (
    <div>
      {showRealtime && <RealtimeNotifications />}
    </div>
  )
}
```

### A/B Testing

```typescript
import { getUserVariant, trackABTestEvent } from "@/config/ab-tests"

export function Dashboard({ userId }: { userId: string }) {
  const variant = getUserVariant("newDashboard", userId)

  // Track impression
  useEffect(() => {
    trackABTestEvent("newDashboard", userId, "impression")
  }, [userId])

  if (variant === "variant") {
    return <NewDashboard />
  }

  return <OldDashboard />
}
```

## Feature Flags

### Core Features

- `enableWebSockets` - Real-time WebSocket connections
- `enableRealtimeNotifications` - Live notification updates
- `enableEmailNotifications` - Email notification system
- `enableAuditLogging` - Comprehensive audit trail
- `enableBulkOperations` - Bulk asset operations

### Beta Features

- `betaAIAssistant` - AI-powered assistant
- `betaMobileApp` - Mobile application access
- `betaBlockchainAudit` - Blockchain-based audit trail

### Security Features

- `enableTwoFactorAuth` - Two-factor authentication
- `enableIPWhitelisting` - IP-based access control
- `enableSessionTimeout` - Automatic session expiration

## Environment-Specific Overrides

### Development

- Reduced connection pools
- Verbose logging
- No SSL requirements
- Local file storage

### Staging

- Moderate connection pools
- Standard logging
- SSL required for database
- S3 file storage
- Enhanced monitoring

### Production

- Maximum connection pools
- Minimal logging (errors only)
- SSL required everywhere
- S3 file storage with backups
- Full monitoring and alerting
- Rate limiting enabled

## Configuration Validation

On application startup, configuration is validated:

```typescript
import { validateConfig } from "@/config"

const { valid, errors } = validateConfig()

if (!valid) {
  console.error("Configuration errors:", errors)
  process.exit(1)
}
```

## Adding New Features

### 1. Add Environment Variable

Update `.env.example`:

```bash
# New Feature
ENABLE_MY_FEATURE=false
```

### 2. Add Feature Flag

Update `config/feature-flags.ts`:

```typescript
export const featureFlags = {
  // ... existing flags
  enableMyFeature: process.env.ENABLE_MY_FEATURE === "true",
}
```

### 3. Use in Application

```typescript
import { isFeatureEnabled } from "@/config"

if (isFeatureEnabled("enableMyFeature")) {
  // Feature code
}
```

## Adding A/B Tests

### 1. Define Test

Update `config/ab-tests.ts`:

```typescript
export const abTests = {
  // ... existing tests
  myNewTest: {
    name: "My New Test",
    enabled: true,
    percentage: 50,
    description: "Test description",
    startDate: "2025-01-01",
    endDate: "2025-03-01",
  },
}
```

### 2. Implement Variants

```typescript
import { getUserVariant } from "@/config/ab-tests"

const variant = getUserVariant("myNewTest", userId)

return variant === "variant" ? <NewFeature /> : <OldFeature />
```

### 3. Track Events

```typescript
import { trackABTestEvent } from "@/config/ab-tests"

trackABTestEvent("myNewTest", userId, "button_clicked", {
  buttonName: "Submit",
})
```

## Best Practices

1. **Never commit `.env` files** - Only `.env.example`
2. **Use environment-specific values** - Don't hardcode
3. **Validate configuration on startup** - Fail fast
4. **Feature flag before deploying** - Gradual rollout
5. **Document all new variables** - Update `.env.example`
6. **Use TypeScript types** - Type-safe configuration
7. **Monitor feature flag usage** - Track adoption
8. **Clean up old flags** - Remove unused features

## Troubleshooting

### Configuration Not Loading

Check environment variable naming:
- Client-side variables must start with `NEXT_PUBLIC_`
- Server-side variables don't need prefix

### Feature Not Enabled

1. Check `.env` file has correct value
2. Verify feature flag is defined
3. Restart development server
4. Clear browser cache

### A/B Test Not Working

1. Ensure test is `enabled: true`
2. Check percentage is between 0-100
3. Verify user ID is being passed
4. Check console for tracking events

## Security Considerations

1. **Secrets Management**
   - Use secure secret management in production
   - Rotate secrets regularly
   - Never log secrets

2. **Access Control**
   - Limit who can modify production config
   - Audit configuration changes
   - Use role-based access

3. **Validation**
   - Validate all environment variables
   - Use strong typing
   - Fail securely (deny by default)

## Monitoring

Track configuration usage:

```typescript
import config from "@/config"

// Log feature usage
console.log("Active features:", Object.entries(config.features).filter(([, v]) => v))

// Monitor A/B test distribution
console.log("Active A/B tests:", Object.entries(config.abTests).filter(([, t]) => t.enabled))
