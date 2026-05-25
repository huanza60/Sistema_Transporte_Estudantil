@echo off
title Transporte Estudantil - Tete
cd /d "%~dp0"
echo ====================================
echo  Transporte Estudantil - Tete
echo  Provincia de Tete, Mocambique
echo ====================================
echo.
echo  A iniciar servidor...
echo  Depois de iniciar, abra: http://localhost:3000
echo.
call npm run dev
pause
