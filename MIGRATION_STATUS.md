# CHEMICAL-STOCK (Migration scaffold)

This folder was created as the target structure for migrating the existing Django ChemStock app to **React + Node.js + Express + MySQL (Sequelize)**.

## Status
- Target folder structure created.
- Backend scaffold started (`backend/package.json`, `backend/config/env.js`, `backend/config/db.js`).
- Full migration (all modules, Sequelize models mapped to existing MySQL schema, React pages, tests, setup/start scripts, and verification) is **not completed yet**.

## Important
- The original working Django project remains in the parent folder (`D:\chemstock`) and was not removed.
- Do not delete the existing MySQL database/data.
- The existing Django password hashes (PBKDF2) are not directly bcrypt-compatible; migration needs a verification/reset strategy.

## Recommended next implementation order
1. Backend foundation: Express app, auth (JWT), error handling, Sequelize models mapped to existing Django tables.
2. Core modules: users/staff, items/opening stock, purchases, usage, stock/dashboard, rates.
3. Reports/exports, notifications, activity logs.
4. React frontend (Vite) pages + API integration.
5. Setup/start scripts, tests, data verification.
