@echo off
echo ========================================
echo CreditSea Application Setup
echo ========================================
echo.

echo [1/4] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo Error: Failed to install dependencies
    exit /b 1
)
echo Dependencies installed successfully!
echo.

echo [2/4] Checking MongoDB...
mongosh --eval "db.version()" >nul 2>&1
if %errorlevel% neq 0 (
    echo Warning: MongoDB CLI not accessible. Please ensure MongoDB is running.
    echo You can start MongoDB manually or use MongoDB Atlas.
) else (
    echo MongoDB is accessible!
)
echo.

echo [3/4] Creating necessary directories...
if not exist "packages\server\logs" mkdir packages\server\logs
echo Directories created!
echo.

echo [4/4] Setup Summary:
echo - Dependencies: Installed
echo - Server port: 4000
echo - Client port: 5173
echo - MongoDB URI: Check packages/server/.env
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo To start the application:
echo   npm run dev
echo.
echo To run tests:
echo   npm test
echo.
echo For more information, see README.md
echo ========================================

