# Database Design (Migration Notes)

The new Node/Express backend uses Sequelize models mapped to the **existing Django Microsoft SQL Server (MSSQL) tables**.

## Existing tables reused
- `accounts_user`
- `inventory_item`
- `inventory_openingstock`
- `purchases_purchase`
- `usage_usage`
- `rates_rateoverride`
- `rates_ratehistory`
- `notifications_notification`
- `activity_logs_activitylog`

## New table added (safe)
- `auth_refresh_tokens` — stores refresh tokens for JWT logout/revocation.

## Stock/Rate rules
- Stock is derived (not stored): `opening + purchases - usage`.
- Current rate = override (if present) else weighted average.
- Weighted average = (opening value + purchase value) / (opening qty + purchase qty).
- Stock value = stock qty * unrounded current rate (rounded to 2 decimals for display/storage in response).

## Safety
- No existing table is dropped.
- No existing records are deleted by setup/migration scripts.
