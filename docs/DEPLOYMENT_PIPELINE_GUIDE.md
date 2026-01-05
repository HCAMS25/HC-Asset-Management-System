# FAMS Deployment Pipeline Guide

## Overview

This guide covers the complete deployment pipeline for the Fixed Asset Management System (FAMS), optimized for frontend-first development with Vercel and backend services.

## Architecture

```
┌─────────────────┐
│   Development   │
│   Local/Vercel  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Feature Branch │
│   Preview on    │
│     Vercel      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│     Staging     │
│  develop branch │
│   Staging DB    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Production    │
│   main branch   │
│  Blue-Green DB  │
└─────────────────┘
```

## 1. Development Workflow

### Local Development Setup

```bash
# Clone repository
git clone https://github.com/your-org/fams.git
cd fams

# Install dependencies
npm install

# Set up environment
cp .env.example .env.local

# Start local database
docker-compose up database redis -d

# Run migrations
npm run migrate:dev

# Seed database
npm run seed:dev

# Start development server
npm run dev
```

### Hot Reload Features
- Frontend: Next.js Fast Refresh (automatic)
- API Routes: Next.js API hot reload (automatic)
- Database: Use migrations for schema changes

### Feature Branch Development

```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes and commit
git add .
git commit -m "feat: add new feature"

# Push to GitHub
git push origin feature/new-feature

# Create Pull Request
# GitHub Actions automatically creates preview deployment
```

## 2. Staging Environment

### Configuration

**Database**: Separate staging database with seed data
**URL**: `https://fams-staging.vercel.app`
**Branch**: `develop`
**Environment Variables**: Configured in Vercel dashboard

### Deployment Process

```bash
# Merge feature to develop
git checkout develop
git merge feature/new-feature

# Push to trigger staging deployment
git push origin develop

# GitHub Actions will:
# 1. Run tests and linting
# 2. Build application
# 3. Deploy to Vercel staging
# 4. Run database migrations
# 5. Seed staging database
```

### Preview Deployments

Every pull request gets its own preview URL:
- Automatic deployment on PR creation
- Updates on every push to PR branch
- Comment with preview URL added to PR
- Staging database with seed data

## 3. Production Deployment

### Blue-Green Deployment Strategy

**Blue Environment**: Current production
**Green Environment**: New deployment
**Zero Downtime**: Traffic switched after health checks

### Deployment Process

```bash
# Create release
git checkout main
git merge develop
git tag -a v1.2.3 -m "Release version 1.2.3"
git push origin main --tags

# GitHub Actions will:
# 1. Create database backup
# 2. Run migrations on blue environment
# 3. Deploy to green environment
# 4. Run health checks
# 5. Switch traffic to green
# 6. Rollback on failure
```

### Database Migration Strategy

```sql
-- Zero-downtime migration pattern
-- Step 1: Add new column (nullable)
ALTER TABLE assets ADD COLUMN new_field VARCHAR(255) NULL;

-- Step 2: Backfill data (in batches)
UPDATE assets SET new_field = old_field WHERE new_field IS NULL LIMIT 1000;

-- Step 3: Make required (after deployment)
ALTER TABLE assets MODIFY COLUMN new_field VARCHAR(255) NOT NULL;

-- Step 4: Drop old column (after verification)
ALTER TABLE assets DROP COLUMN old_field;
```

## 4. Environment Configuration

### Environment Variables

```bash
# Development
DATABASE_URL=mysql://fams_user:password@localhost:3306/fams_dev
NODE_ENV=development
JWT_SECRET=dev_secret

# Staging
DATABASE_URL=mysql://fams_user:password@staging-db.example.com:3306/fams_staging
NODE_ENV=staging
JWT_SECRET=staging_secret

# Production
DATABASE_URL=mysql://fams_user:password@prod-db.example.com:3306/fams_prod
NODE_ENV=production
JWT_SECRET=production_secret_from_vault
```

### Vercel Configuration

**Environment Variables** (in Vercel Dashboard):
- Production: Set in Production tab
- Preview: Set in Preview tab
- Development: Use `.env.local`

## 5. Feature Flags in Deployment

### Gradual Rollout

```typescript
// Enable new feature for 10% of users
const featureFlags = {
  newAssetUpload: {
    enabled: true,
    rolloutPercentage: 10,
    environments: ['production']
  }
}

// Use in code
if (useFeatureFlag('newAssetUpload')) {
  return <NewAssetUpload />
}
```

### A/B Testing

```typescript
// Split traffic between variants
const variant = useABTest('checkout-flow')

if (variant === 'A') {
  return <OriginalCheckout />
} else {
  return <NewCheckout />
}
```

## 6. Monitoring and Rollback

### Health Checks

```bash
# API health check
curl https://fams.gov.ng/api/health

# Database health check
curl https://fams.gov.ng/api/health/database

# WebSocket health check
curl https://fams.gov.ng/api/health/websocket
```

### Automatic Rollback

GitHub Actions automatically rolls back on:
- Failed health checks
- High error rates (>5%)
- Response time degradation (>2s)

### Manual Rollback

```bash
# Vercel rollback
vercel rollback

# Database rollback
npm run db:restore:production -- backup-file.sql.gz
```

## 7. CI/CD Pipeline

### GitHub Actions Workflows

**ci.yml**: Runs on every push
- Linting and type checking
- Build verification
- Database migration validation

**deploy-preview.yml**: Runs on pull requests
- Creates preview deployment
- Comments preview URL on PR

**deploy-staging.yml**: Runs on develop branch
- Deploys to staging
- Runs migrations
- Seeds database

**deploy-production.yml**: Runs on main branch
- Creates backup
- Blue-green deployment
- Health checks
- Rollback on failure

## 8. Database Backup Strategy

### Automated Backups

- **Frequency**: Daily at 2:00 AM UTC
- **Retention**: 30 days
- **Location**: S3/Cloud Storage
- **Compression**: gzip

### Manual Backup

```bash
npm run db:backup:production
```

### Restore Process

```bash
# Stop application
vercel env rm DATABASE_URL production

# Restore database
gunzip backup-file.sql.gz
mysql -h prod-db -u user -p database < backup-file.sql

# Restart application
vercel env add DATABASE_URL production
```

## 9. Security Considerations

### Secrets Management

- Store secrets in Vercel environment variables
- Use GitHub Secrets for CI/CD
- Never commit `.env` files
- Rotate secrets regularly

### Database Security

- Use SSL/TLS for connections
- Whitelist IP addresses
- Use strong passwords
- Enable audit logging

## 10. Troubleshooting

### Common Issues

**Build Fails**:
- Check environment variables
- Verify Node version (20+)
- Clear build cache

**Migration Fails**:
- Check database connection
- Verify migration syntax
- Roll back and retry

**Deployment Fails**:
- Check Vercel logs
- Verify health checks
- Review error messages

### Support

- Documentation: `/docs`
- GitHub Issues: Report bugs
- Slack: `#fams-support`

## Checklist

### Before Production Deploy

- [ ] All tests pass
- [ ] Database backup created
- [ ] Migration tested on staging
- [ ] Feature flags configured
- [ ] Monitoring alerts set up
- [ ] Rollback plan documented
- [ ] Team notified
- [ ] Changelog updated

### After Production Deploy

- [ ] Health checks passing
- [ ] Error rates normal
- [ ] Performance metrics good
- [ ] User testing completed
- [ ] Documentation updated
- [ ] Team notified of completion
