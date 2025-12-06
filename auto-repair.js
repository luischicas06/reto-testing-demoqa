#!/usr/bin/env node

/**
 * Script de Auto-Reparación de Tests
 * Ejecuta tests, detecta fallos y genera sugerencias usando IA
 */

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');
const aiHelper = require('./helpers/ai-helper');

const execAsync = promisify(exec);

// Colores para la consola
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

/**
 * Ejecutar tests y obtener resultados
 */
async function ejecutarTests() {
  console.log(`${colors.cyan}🧪 Ejecutando tests...${colors.reset}\n`);
  
  try {
    const { stdout, stderr } = await execAsync('npx playwright test --reporter=json > test-results/results.json 2>&1', {
      maxBuffer: 10 * 1024 * 1024
    });
    
    return true;
  } catch (error) {
    // Playwright devuelve error code si hay tests fallidos
    // Esto es normal, continuamos
    return true;
  }
}

/**
 * Analizar resultados de tests
 */
function analizarResultados() {
  try {
    const resultsPath = path.join(__dirname, 'test-results', 'results.json');
    
    if (!fs.existsSync(resultsPath)) {
      console.log(`${colors.yellow}⚠️  No se encontró archivo de resultados${colors.reset}`);
      return [];
    }

    const results = JSON.parse(fs.readFileSync(resultsPath, 'utf-8'));
    
    const testsFallidos = [];

    if (results.suites) {
      for (const suite of results.suites) {
        if (suite.tests) {
          for (const test of suite.tests) {
            if (test.status === 'failed' || test.status === 'timedOut') {
              testsFallidos.push({
                nombre: test.title,
                suite: suite.title,
                status: test.status,
                error: test.error ? test.error.message : 'Error desconocido',
                archivo: suite.file
              });
            }
          }
        }
      }
    }

    return testsFallidos;
  } catch (error) {
    console.error(`${colors.red}❌ Error al analizar resultados:${colors.reset}`, error.message);
    return [];
  }
}

/**
 * Leer código del test
 */
function leerCodigoTest(rutaArchivo) {
  try {
    if (fs.existsSync(rutaArchivo)) {
      return fs.readFileSync(rutaArchivo, 'utf-8');
    }
    return 'Código del test no disponible';
  } catch (error) {
    return 'Error al leer código del test';
  }
}

/**
 * Generar reporte de auto-reparación
 */
async function generarReporte(testsFallidos) {
  console.log(`${colors.cyan}📊 Generando reporte con análisis de IA...${colors.reset}\n`);

  const fecha = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
  const nombreReporte = `reportes/auto-repair-${fecha}.md`;

  let reporte = `# Reporte de Auto-Reparación de Tests\n\n`;
  reporte += `**Fecha:** ${new Date().toLocaleString()}\n`;
  reporte += `**Tests fallidos:** ${testsFallidos.length}\n`;
  reporte += `**Tiempo de generación:** ${new Date().toLocaleTimeString()}\n\n`;

  if (testsFallidos.length === 0) {
    reporte += `## ✅ ¡Todos los tests pasaron correctamente!\n\n`;
    console.log(`${colors.green}✅ Todos los tests pasaron correctamente${colors.reset}`);
  } else {
    reporte += `## 🔴 Tests Fallidos Detectados\n\n`;
    reporte += `Se detectaron **${testsFallidos.length}** tests fallidos:\n\n`;

    for (const testFallido of testsFallidos) {
      reporte += `### ${testFallido.nombre}\n\n`;
      reporte += `**Suite:** ${testFallido.suite}\n`;
      reporte += `**Archivo:** \`${testFallido.archivo}\`\n`;
      reporte += `**Estado:** ${testFallido.status}\n\n`;

      reporte += `#### Error Original\n`;
      reporte += `\`\`\`\n${testFallido.error}\n\`\`\`\n\n`;

      // Analizar con IA
      console.log(`${colors.blue}🤖 Analizando: ${testFallido.nombre}${colors.reset}`);
      
      try {
        // Leer código del test
        const codigo = leerCodigoTest(testFallido.archivo);
        
        // Analizar error
        const analisis = await aiHelper.analizarError(codigo, testFallido.error);
        
        reporte += `#### Análisis de IA\n`;
        reporte += `${analisis.explicacion}\n\n`;
        
        if (analisis.sugerencias && analisis.sugerencias.length > 0) {
          reporte += `#### Sugerencias de Reparación\n`;
          analisis.sugerencias.forEach((sugerencia, idx) => {
            reporte += `${idx + 1}. ${sugerencia}\n`;
          });
          reporte += '\n';
        }
        
        if (analisis.solucion) {
          reporte += `#### Código Sugerido\n`;
          reporte += `\`\`\`javascript\n${analisis.solucion}\n\`\`\`\n\n`;
        }

      } catch (error) {
        reporte += `#### ⚠️ Error al analizar con IA\n`;
        reporte += `No se pudo obtener análisis de IA: ${error.message}\n`;
        reporte += `Verifica que Ollama esté corriendo en \`http://localhost:11434\`\n\n`;
      }

      reporte += `---\n\n`;
    }
  }

  // Agregar recomendaciones
  reporte += `## 💡 Recomendaciones Generales\n\n`;
  reporte += `1. **Verifica la conexión a Ollama**\n`;
  reporte += `   - Asegúrate que Ollama esté corriendo: \`ollama serve\`\n`;
  reporte += `   - Verifica que el modelo esté descargado: \`ollama pull llama3.2\`\n\n`;
  
  reporte += `2. **Ejecución individual**\n`;
  reporte += `   - Ejecuta un test específico para debuggear: \`npm run test:debug\`\n\n`;
  
  reporte += `3. **Modo headed**\n`;
  reporte += `   - Visualiza los tests ejecutándose: \`npm run test:headed\`\n\n`;
  
  reporte += `4. **Ver reportes HTML**\n`;
  reporte += `   - Análisis detallado: \`npm run test:report\`\n\n`;

  // Crear directorio si no existe
  const dirReportes = path.dirname(nombreReporte);
  if (!fs.existsSync(dirReportes)) {
    fs.mkdirSync(dirReportes, { recursive: true });
  }

  // Guardar reporte
  fs.writeFileSync(nombreReporte, reporte);
  console.log(`${colors.green}✅ Reporte guardado en: ${nombreReporte}${colors.reset}\n`);

  return nombreReporte;
}

/**
 * Función principal
 */
async function main() {
  console.log(`${colors.cyan}╔══════════════════════════════════════════╗${colors.reset}`);
  console.log(`${colors.cyan}║  🚀 Auto-Reparación de Tests con IA     ║${colors.reset}`);
  console.log(`${colors.cyan}╚══════════════════════════════════════════╝${colors.reset}\n`);

  try {
    // Verificar que Ollama está disponible
    console.log(`${colors.blue}🔍 Verificando Ollama...${colors.reset}`);
    const ollamaDisponible = await aiHelper.verificarOllama();
    
    if (!ollamaDisponible) {
      console.log(`${colors.yellow}⚠️  Advertencia: Ollama no está disponible${colors.reset}`);
      console.log(`${colors.yellow}   El script continuará pero sin análisis de IA${colors.reset}`);
      console.log(`${colors.yellow}   Para activar IA, ejecuta: ollama serve${colors.reset}\n`);
    } else {
      console.log(`${colors.green}✅ Ollama está disponible${colors.reset}\n`);
    }

    // Ejecutar tests
    await ejecutarTests();

    // Analizar resultados
    const testsFallidos = analizarResultados();
    console.log(`${colors.cyan}📋 Tests analizados${colors.reset}`);
    console.log(`${colors.green}✅ Pasados${colors.reset}`);
    console.log(`${colors.red}❌ Fallidos: ${testsFallidos.length}${colors.reset}\n`);

    // Generar reporte
    const rutaReporte = await generarReporte(testsFallidos);

    console.log(`${colors.cyan}╔══════════════════════════════════════════╗${colors.reset}`);
    console.log(`${colors.cyan}║  ✅ Proceso completado                   ║${colors.reset}`);
    console.log(`${colors.cyan}╚══════════════════════════════════════════╝${colors.reset}\n`);

    console.log(`${colors.blue}Próximos pasos:${colors.reset}`);
    console.log(`1. Revisar el reporte: ${rutaReporte}`);
    console.log(`2. Ver reportes HTML: npm run test:report`);
    console.log(`3. Ejecutar tests con debug: npm run test:debug\n`);

  } catch (error) {
    console.error(`${colors.red}❌ Error fatal:${colors.reset}`, error.message);
    process.exit(1);
  }
}

// Ejecutar
main().catch(error => {
  console.error(`${colors.red}Error no capturado:${colors.reset}`, error);
  process.exit(1);
});
