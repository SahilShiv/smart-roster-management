@echo off
title Smart Roster Management System
echo ========================================================
echo   Smart Roster Management System (RosterOps by DataStraw)
echo ========================================================
echo Starting development server on http://localhost:3000 ...
timeout /t 2 /nobreak >nul
start "" http://localhost:3000
npm run dev
