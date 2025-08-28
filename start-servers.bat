@echo off
echo Starting Project Management System...
echo.

REM Start backend server in new window
echo Starting Backend Server...
start "Backend Server" cmd /k "cd /d \"c:\Users\HP\Downloads\INTERNSHIP WORK\pro-management\CascadeProjects\windsurf-project\project-management-system\backend\" && npm run dev"

REM Wait 3 seconds for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend server in new window
echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd /d \"c:\Users\HP\Downloads\INTERNSHIP WORK\pro-management\CascadeProjects\windsurf-project\project-management-system\frontend\" && npm run dev"

echo.
echo Both servers are starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo.
pause
