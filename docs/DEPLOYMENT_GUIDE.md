# FAMS Deployment Guide

## Prerequisites

- Node.js 18+ 
- MariaDB 10.6+
- npm or pnpm
- Git

## 1. Database Setup

```bash
# Create database
mysql -u root -p
CREATE DATABASE fams_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'fams_user'@'localhost' IDENTIFIED BY 'secure_password';
GRANT ALL PRIVILEGES ON fams_db.* TO 'fams_user'@'localhost';
FLUSH PRIVILEGES;

# Import schema
mysql -u fams_user -p fams_db < database/complete-schema.sql
mysql -u fams_user -p fams_db < database/additional-tables.sql
mysql -u fams_user -p fams_db < database/optimized-views.sql

# Import seed data (development only)
mysql -u fams_user -p fams_db < database/seed-data.sql
```

## 2. Environment Configuration

```bash
# Copy environment template
cp .env.example .env

# Edit .env file with your values
nano .env
```

## 3. Install Dependencies

```bash
npm install
# or
pnpm install
```

## 4. Build Application

```bash
npm run build
```

## 5. Run Application

Development:
```bash
npm run dev
```

Production:
```bash
npm run start
```

## 6. Verify Installation

- Navigate to http://localhost:3000
- Login with: admin@fams.gov / Admin@123
- Check database connection in Admin → System Settings

## Production Deployment Checklist

- [ ] Set NODE_ENV=production
- [ ] Configure secure JWT_SECRET
- [ ] Set up SSL certificates
- [ ] Configure database backups
- [ ] Set up monitoring
- [ ] Configure email service
- [ ] Set file upload limits
- [ ] Configure firewall rules
- [ ] Set up reverse proxy (nginx)
- [ ] Enable audit logging
- [ ] Test all critical paths
