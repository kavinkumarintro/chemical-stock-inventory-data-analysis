# Database

This migration targets the existing ChemStock MySQL database.

- Safe SQL: `schema.sql` creates only `auth_refresh_tokens` (for JWT refresh blacklist).
- Existing Django tables are preserved.
- Before running against a real database, take a backup.
