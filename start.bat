@echo off
setlocal EnableExtensions
cd /d "%~dp0"

echo ============================================
echo  CHEMSTOCK - Starting servers
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found on PATH.
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found on PATH.
  pause
  exit /b 1
)

if not exist ".env" (
  echo .env not found. Run setup.bat first.
  pause
  exit /b 1
)

echo Checking database connection...
call npm --prefix backend run db:migrate
if errorlevel 1 (
  echo.
  echo Could not connect/migrate safely. Make sure SQL Server is running and .env is correct.
  pause
  exit /b 1
)

echo.
echo Starting backend (http://localhost:5000)...
start "ChemStock Backend" cmd /k "cd /d \"%~dp0\" && npm --prefix backend run dev"

echo Starting frontend (http://localhost:5173)...
start "ChemStock Frontend" cmd /k "cd /d \"%~dp0\" && npm --prefix frontend run dev"

echo Waiting for servers to start...
timeout /t 8 /nobreak >nul

echo Opening browser...
start "" "http://localhost:5173"

echo.
echo Backend:  http://localhost:5000
echo API:      http://localhost:5000/api
echo Health:   http://localhost:5000/api/health
echo Frontend: http://localhost:5173
echo.
echo Close the opened server windows to stop ChemStock.
exit /b 0
