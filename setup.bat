@echo off
title Setup Transporte Estudantil - Tete
cd /d "%~dp0"

echo ====================================
echo  Setup - Transporte Estudantil
echo  Provincia de Tete, Mocambique
echo ====================================
echo.

echo [1/5] Instalar dependencias...
call npm install
if %errorlevel% neq 0 (
    echo ERRO ao instalar dependencias
    pause
    exit /b 1
)
echo OK
echo.

echo [2/5] Gerar Prisma Client...
call npx prisma generate
if %errorlevel% neq 0 (
    echo ERRO ao gerar Prisma Client
    pause
    exit /b 1
)
echo OK
echo.

echo [3/5] Aplicar migrations...
call npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    echo ERRO ao aplicar migrations
    pause
    exit /b 1
)
echo OK
echo.

echo [4/5] Popular base de dados (seed)...
call npx prisma db seed
if %errorlevel% neq 0 (
    echo ERRO ao popular base de dados
    pause
    exit /b 1
)
echo OK
echo.

echo [5/5] Compilar projecto...
call npm run build
if %errorlevel% neq 0 (
    echo ERRO ao compilar
    pause
    exit /b 1
)
echo OK
echo.

echo ====================================
echo  Setup concluido com sucesso!
echo.
echo  Para iniciar:
echo   双击 iniciar.bat
echo  ou
echo    npm run dev
echo.
echo  Aceder em: http://localhost:3000
echo ====================================
echo.
pause
