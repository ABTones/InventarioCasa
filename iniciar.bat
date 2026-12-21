@echo off
title InventarioCasa - Servidor de Desarrollo
cd /d "%~dp0"
set "PATH=C:\Program Files\nodejs;%PATH%"
echo ======================================================
echo    Iniciando InventarioCasa en http://localhost:3006
echo ======================================================
echo.
call "C:\Program Files\nodejs\npm.cmd" run dev
pause
