-- Safe helper table for Node/Express JWT refresh-token blacklisting (SQL Server).
-- Does NOT modify existing ChemStock business tables.
IF OBJECT_ID(N'dbo.auth_refresh_tokens', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.auth_refresh_tokens (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    token NVARCHAR(500) NOT NULL,
    revoked BIT NOT NULL DEFAULT 0,
    expires_at DATETIME2 NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
  );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_auth_refresh_user' AND object_id = OBJECT_ID('dbo.auth_refresh_tokens'))
BEGIN
  CREATE INDEX idx_auth_refresh_user ON dbo.auth_refresh_tokens(user_id);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_auth_refresh_revoked' AND object_id = OBJECT_ID('dbo.auth_refresh_tokens'))
BEGIN
  CREATE INDEX idx_auth_refresh_revoked ON dbo.auth_refresh_tokens(revoked);
END
GO
