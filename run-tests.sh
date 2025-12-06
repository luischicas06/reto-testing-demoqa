#!/bin/bash

# Script de ejecución de tests con reportes
# Limpia reportes anteriores, ejecuta tests y genera reportes

echo "╔════════════════════════════════════════════╗"
echo "║  🧪 Suite de Testing - Reto 5 Diplomado   ║"
echo "╚════════════════════════════════════════════╝"
echo ""

# Verificar que npm está instalado
if ! command -v npm &> /dev/null; then
    echo "❌ npm no está instalado"
    exit 1
fi

# Verificar que playwright está instalado
if ! npx playwright --version &> /dev/null; then
    echo "⚠️  Playwright no está instalado. Instalando..."
    npm install
    npx playwright install
fi

echo "📁 Limpiando reportes anteriores..."
rm -rf playwright-report
rm -rf test-results
rm -rf screenshots
mkdir -p test-results screenshots

echo "✅ Directorios preparados"
echo ""

echo "🧪 Ejecutando tests..."
echo ""

# Ejecutar tests
npx playwright test

# Capturar código de salida
EXIT_CODE=$?

echo ""
echo "📊 Generando reporte HTML..."

# Mostrar reporte
if [ -f "playwright-report/index.html" ]; then
    echo "✅ Reporte HTML generado"
    
    # Intentar abrir el reporte (solo en sistemas con navegador disponible)
    if command -v xdg-open &> /dev/null; then
        xdg-open playwright-report/index.html
    elif command -v open &> /dev/null; then
        open playwright-report/index.html
    fi
else
    echo "⚠️  No se generó reporte HTML"
fi

echo ""
echo "📸 Screenshots guardados en: ./screenshots"
echo "📊 Reportes disponibles en: ./playwright-report"
echo "📄 Resultados JSON en: ./test-results/results.json"
echo ""

# Mostrar resumen
if [ $EXIT_CODE -eq 0 ]; then
    echo "✅ Todos los tests pasaron exitosamente"
else
    echo "⚠️  Algunos tests fallaron"
    echo ""
    echo "Para auto-reparación con IA, ejecuta:"
    echo "  npm run auto-repair"
fi

echo ""
echo "╔════════════════════════════════════════════╗"
echo "║  ✅ Proceso completado                     ║"
echo "╚════════════════════════════════════════════╝"

exit $EXIT_CODE
