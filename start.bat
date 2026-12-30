@echo off
echo Starting ResQNet...
echo.
echo [1/2] Starting Backend...
cd backend
start cmd /k "npm install && npm run dev"
cd ..
echo.
echo [2/2] Starting Frontend...
cd frontend
start cmd /k "npm install && npm start"
cd ..
echo.
echo ResQNet is starting!
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
pause
