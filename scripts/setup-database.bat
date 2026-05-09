@echo off
echo ==========================================
echo Budmate Database Setup
echo ==========================================
echo.

set PGPASSWORD=1234

echo Creating database...
psql -U postgres -h localhost -p 5432 -f setup-database.sql

if %ERRORLEVEL% neq 0 (
    echo.
    echo ERROR: Database setup failed!
    echo Please ensure PostgreSQL is running and credentials are correct.
    pause
    exit /b 1
)

echo.
echo ==========================================
echo Database setup completed successfully!
echo ==========================================
echo.
echo Database: budmate
echo Host: localhost
echo Port: 5432
echo.
pause
