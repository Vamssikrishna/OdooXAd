@echo off
echo Starting GearGuard Application...
echo.

echo Step 1: Checking if MongoDB is running...
tasklist /FI "IMAGENAME eq mongod.exe" 2>NUL | find /I /N "mongod.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo MongoDB is running.
) else (
    echo WARNING: MongoDB might not be running. Please start it manually.
    echo.
)

echo Step 2: Starting Backend Server...
start "GearGuard Backend" cmd /k "cd backend && npm run dev"

timeout /t 3 /nobreak >nul

echo Step 3: Starting Frontend Application...
start "GearGuard Frontend" cmd /k "cd frontend && npm start"

echo.
echo Application is starting!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Press any key to exit this window (servers will continue running)...
pause >nul

