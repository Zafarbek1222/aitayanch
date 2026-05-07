@echo off
echo ========================================
echo WIRM Platform Quick Start
echo ========================================
echo.

:: Set up environment
cd /d "%~dp0backend"

:: Create .env file if it doesn't exist
if not exist .env (
    echo Creating .env file...
    (
        echo NODE_ENV=development
        echo PORT=5000
        echo DATABASE_URL=sqlite:./database.sqlite
        echo JWT_SECRET=your-super-secret-jwt-key-change-in-production
        echo JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
        echo CORS_ORIGIN=http://localhost:5173
        echo LOG_LEVEL=info
        echo SMTP_HOST=smtp.gmail.com
        echo SMTP_PORT=587
        echo SMTP_SECURE=false
        echo SMTP_USER=your-email@gmail.com
        echo SMTP_PASS=your-app-password
        echo EMAIL_FROM=noreply@wirm-platform.com
        echo FRONTEND_URL=http://localhost:5173
    ) > .env
)

echo.
echo Running database setup...
call npm run db:migrate
call npm run db:seed

echo.
echo Starting backend server...
start "Backend Server" cmd /k "npm run dev"

echo.
echo Waiting for backend to start...
timeout /t 3 /nobreak > nul

echo.
echo Starting frontend server...
cd /d "%~dp0frontend"
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ========================================
echo Servers Started Successfully!
echo ========================================
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo API Docs: http://localhost:5000/api-docs
echo Health: http://localhost:5000/api/health
echo.
echo Demo Login:
echo User: +8801000000020 / User@123
echo Staff: +8801000000010 / Staff@123
echo Admin: +8801000000001 / Admin@123
echo.
echo Opening application in browser...
start http://localhost:5173

echo.
echo Press any key to exit...
pause > nul
