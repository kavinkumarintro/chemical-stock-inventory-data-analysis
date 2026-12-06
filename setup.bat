@echo off
setlocal EnableExtensions
cd /d "%~dp0"

echo ============================================
echo  CHEMSTOCK (React + Node + SQL Server) - Setup
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required but was not found on PATH.
  echo Install Node.js LTS from https://nodejs.org/
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo npm is required but was not found on PATH.
  pause
  exit /b 1
)

echo Node.js:
node --version
echo npm:
npm --version
echo.

if not exist ".env" (
  if exist ".env.example" (
    copy /Y ".env.example" ".env" >nul
    echo Created .env from .env.example.
    echo Please review .env and update DB credentials/secrets if needed.
  ) else (
    echo .env.example not found.
    pause
    exit /b 1
  )
) else (
  echo .env already exists. Keeping existing configuration.
)

echo.
echo Installing root dependencies...
call npm install
if errorlevel 1 goto :fail

echo.
echo Installing backend dependencies...
call npm --prefix backend install
if errorlevel 1 goto :fail

echo.
echo Installing frontend dependencies...
call npm --prefix frontend install
if errorlevel 1 goto :fail

echo.
echo Applying safe database migration (creates refresh-token table only)...
call npm --prefix backend run db:migrate
if errorlevel 1 (
  echo.
  echo Database migration/check failed. Verify SQL Server is running and .env DB settings are correct.
  echo Existing tables were NOT dropped.
  pause
  exit /b 1
)

echo.
echo Ensuring admin user exists (idempotent)...
call npm --prefix backend run db:seed
if errorlevel 1 (
  echo Admin seed step failed. Check .env and DB connection.
  pause
  exit /b 1
)

echo.
echo ============================================
echo  Setup complete.
echo  Next: double-click start.bat
echo ============================================
pause
exit /b 0

:fail
echo.
echo Setup failed. See the error above.
pause
exit /b 1
