@echo off
REM E-Commerce App Setup Script for Windows
REM This script helps you set up the project quickly

echo.
echo ================================
echo E-Commerce App Setup
echo ================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js found
node --version
echo.

echo ================================
echo Installing Dependencies
echo ================================
echo.

REM Backend setup
echo Backend Setup:
echo --------------
cd backend

if not exist ".env" (
    echo Creating .env file from template...
    copy .env.example .env
    echo.
    echo [WARNING] Please edit backend\.env with your configuration:
    echo   - DATABASE_URL
    echo   - JWT_SECRET ^(generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"^)
    echo   - STRIPE keys
    echo.
)

echo Installing backend dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install backend dependencies
    pause
    exit /b 1
)

echo.
set /p CONFIGURED="Have you configured backend\.env? (y/n): "
if /i not "%CONFIGURED%"=="y" (
    echo.
    echo Please configure backend\.env and run this script again
    pause
    exit /b 1
)

echo.
set /p INIT_DB="Initialize database? (y/n): "
if /i "%INIT_DB%"=="y" (
    echo Initializing database...
    set NODE_TLS_REJECT_UNAUTHORIZED=0
    node scripts\init-db.js
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Database initialization failed
        pause
        exit /b 1
    )
    
    echo.
    set /p ADD_INV="Add inventory management columns? (y/n): "
    if /i "!ADD_INV!"=="y" (
        node scripts\add-inventory.js
    )
)

cd ..

REM Frontend setup
echo.
echo Frontend Setup:
echo ---------------
cd frontend

if not exist ".env" (
    echo Creating .env file from template...
    copy .env.example .env
    echo.
    echo [WARNING] Please edit frontend\.env with your configuration:
    echo   - EXPO_PUBLIC_API_URL ^(use your computer's IP for physical device^)
    echo   - EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY
    echo.
)

echo Installing frontend dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install frontend dependencies
    pause
    exit /b 1
)

cd ..

echo.
echo ================================
echo Setup Complete!
echo ================================
echo.
echo Next steps:
echo.
echo 1. Make sure you've configured:
echo    - backend\.env
echo    - frontend\.env
echo.
echo 2. Start the backend:
echo    cd backend
echo    npm start
echo.
echo 3. Start the frontend ^(in a new terminal^):
echo    cd frontend
echo    npm start
echo.
echo 4. Open the app:
echo    - Press 'a' for Android emulator
echo    - Press 'i' for iOS simulator
echo    - Scan QR code with Expo Go app on your phone
echo.
echo Documentation:
echo    - SETUP_GUIDE.md - Complete setup guide
echo    - DEVELOPER_GUIDE.md - Developer reference
echo    - IMPROVEMENTS_SUMMARY.md - What's new
echo.
echo Happy coding!
echo.
pause
