# Test Report

## Status
Automated tests were **not executed** in this environment during migration.

## Reason
- Microsoft SQL Server (MSSQL) service is not running/reachable on this machine (`127.0.0.1:3306` connection check failed earlier).
- Dependencies were not installed in this session (to avoid incomplete installs without DB verification).
- Existing Django test suite in the original project requires Microsoft SQL Server (MSSQL).

## What to run (after Microsoft SQL Server (MSSQL) is running and `.env` is configured)
From `CHEMICAL-STOCK/`:

```bat
npm run install:all
npm --prefix backend run db:migrate
npm --prefix backend run db:seed
npm run test
```

## Manual smoke checklist
- Backend health: `GET /api/health`
- Admin login
- Staff login + role restrictions
- Item create/edit/archive (admin) and list (staff)
- Purchase create/edit/delete rules
- Usage create oversell protection
- Stock/dashboard values
- Rate override/apply/reset
- Report JSON + CSV/XLSX/DOCX/PDF export
- Notifications/activity/profile/password change
