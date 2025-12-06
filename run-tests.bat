@echo off
REM Script de ejecución de tests para Windows
REM Limpia reportes anteriores, ejecuta tests y genera reportes

echo.
echo ╔════════════════════════════════════════════╗
echo ║  🧪 Suite de Testing - Reto 5 Diplomado   ║
echo ╚════════════════════════════════════════════╝
echo.

REM Verificar que npm está instalado
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ npm no está instalado
    exit /b 1
)

REM Limpiar reportes anteriores
echo 📁 Limpiando reportes anteriores...
if exist playwright-report rmdir /s /q playwright-report
if exist test-results rmdir /s /q test-results
if exist screenshots rmdir /s /q screenshots
mkdir test-results
mkdir screenshots

echo ✅ Directorios preparados
echo.

echo 🧪 Ejecutando tests...
echo.

REM Ejecutar tests
call npx playwright test

REM Capturar código de salida
set EXIT_CODE=%ERRORLEVEL%

echo.
echo 📊 Generando reporte HTML...

REM Verificar si se generó el reporte
if exist playwright-report\index.html (
    echo ✅ Reporte HTML generado
) else (
    echo ⚠️  No se generó reporte HTML
)

echo.
echo 📸 Screenshots guardados en: .\screenshots
echo 📊 Reportes disponibles en: .\playwright-report
echo 📄 Resultados JSON en: .\test-results\results.json
echo.

REM Mostrar resumen
if %EXIT_CODE% EQU 0 (
    echo ✅ Todos los tests pasaron exitosamente
) else (
    echo ⚠️  Algunos tests fallaron
    echo.
    echo Para auto-reparación con IA, ejecuta:
    echo   npm run auto-repair
)

echo.
echo ╔════════════════════════════════════════════╗
echo ║  ✅ Proceso completado                     ║
echo ╚════════════════════════════════════════════╝

exit /b %EXIT_CODE%
