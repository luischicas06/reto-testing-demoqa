/**
 * AI Helper Module - Integración con Ollama para análisis de tests
 * Proporciona funciones para analizar errores y sugerir selectores alternativos
 */

const axios = require('axios');

// Configuración de Ollama
const OLLAMA_API_URL = 'http://localhost:11434/api/generate';
const MODEL = 'llama3.2';

/**
 * Verificar si Ollama está disponible
 * @returns {Promise<boolean>} true si Ollama está corriendo, false en caso contrario
 */
async function verificarOllama() {
  try {
    const response = await axios.get('http://localhost:11434/api/tags', {
      timeout: 5000
    });
    return response.status === 200;
  } catch (error) {
    console.error('❌ Ollama no está disponible:', error.message);
    return false;
  }
}

/**
 * Llamar a Ollama para generar texto
 * @param {string} prompt - El prompt para el modelo
 * @param {number} timeout - Timeout en milisegundos
 * @returns {Promise<string>} La respuesta del modelo
 */
async function llamarOllama(prompt, timeout = 30000) {
  try {
    const response = await axios.post(
      OLLAMA_API_URL,
      {
        model: MODEL,
        prompt: prompt,
        stream: false,
        temperature: 0.7,
        num_predict: 500
      },
      {
        timeout: timeout
      }
    );

    return response.data.response.trim();
  } catch (error) {
    console.error('❌ Error al llamar a Ollama:', error.message);
    throw new Error(`No se pudo obtener respuesta de Ollama: ${error.message}`);
  }
}

/**
 * Analizar un error de test usando IA
 * 
 * @param {string} testCode - El código del test que falló
 * @param {string} errorMessage - El mensaje de error
 * @returns {Promise<{
 *   explicacion: string,
 *   sugerencias: string[],
 *   solucion: string
 * }>} Análisis del error con explicación y sugerencias
 */
async function analizarError(testCode, errorMessage) {
  try {
    // Verificar que Ollama está disponible
    const ollamaDisponible = await verificarOllama();
    if (!ollamaDisponible) {
      return {
        explicacion: 'Ollama no está disponible. Intenta iniciar: ollama serve',
        sugerencias: [
          'Verifica que Ollama está corriendo en http://localhost:11434',
          'Ejecuta: ollama serve en otra terminal'
        ],
        solucion: 'Inicia Ollama y vuelve a intentar'
      };
    }

    console.log('🤖 Analizando error con IA...');

    const prompt = `
Eres un experto en automatización de tests con Playwright. Analiza el siguiente error de test:

CÓDIGO DEL TEST:
\`\`\`javascript
${testCode}
\`\`\`

MENSAJE DE ERROR:
${errorMessage}

Por favor, proporciona:
1. Una explicación clara del problema
2. Las posibles causas del error
3. Sugerencias específicas para arreglarlo
4. Una solución recomendada

Sé conciso y práctico.
`;

    const respuesta = await llamarOllama(prompt);

    // Parsear la respuesta para extraer información estructurada
    const lineas = respuesta.split('\n').filter(l => l.trim());
    
    return {
      explicacion: lineas.slice(0, 3).join('\n'),
      sugerencias: lineas.slice(3, -1),
      solucion: lineas[lineas.length - 1]
    };

  } catch (error) {
    console.error('Error en analizarError:', error.message);
    return {
      explicacion: 'No se pudo analizar el error',
      sugerencias: [
        'Verifica la conexión con Ollama',
        'Revisa que el modelo llama3.2 está descargado'
      ],
      solucion: 'Revisa los logs y vuelve a intentar'
    };
  }
}

/**
 * Sugerir selectores alternativos cuando uno falla
 * 
 * @param {string} selectorOriginal - El selector que no funciona
 * @param {string} contextoHTML - HTML de la página (opcional)
 * @returns {Promise<{
 *   selectores: string[],
 *   explicacion: string
 * }>} Lista de selectores alternativos ordenados por robustez
 */
async function sugerirSelectorAlternativo(selectorOriginal, contextoHTML = '') {
  try {
    // Verificar que Ollama está disponible
    const ollamaDisponible = await verificarOllama();
    if (!ollamaDisponible) {
      return {
        selectores: [
          `Alternativa 1: Usar un selector más específico`,
          `Alternativa 2: Usar data-testid o atributo personalizado`,
          `Alternativa 3: Usar XPath más robusto`
        ],
        explicacion: 'Ollama no está disponible'
      };
    }

    console.log('🤖 Sugiriendo selectores alternativos...');

    const prompt = `
Eres un experto en selectores de Playwright/Selenium. El siguiente selector no funciona:

SELECTOR ORIGINAL:
${selectorOriginal}

${contextoHTML ? `CONTEXTO HTML:\n\`\`\`html\n${contextoHTML}\n\`\`\`` : ''}

Por favor, sugiere 3 selectores alternativos ordenados de mejor a peor en términos de robustez.

Formato de respuesta:
1. [selector] - razón
2. [selector] - razón
3. [selector] - razón

Luego explica brevemente por qué el selector original no funciona.
`;

    const respuesta = await llamarOllama(prompt);

    // Parsear selectores de la respuesta
    const lineas = respuesta.split('\n').filter(l => l.trim());
    const selectores = [];
    let explicacion = '';

    for (const linea of lineas) {
      if (linea.match(/^\d\./)) {
        // Es un selector sugerido
        selectores.push(linea.replace(/^\d\.\s*/, ''));
      } else if (linea.length > 20) {
        explicacion = linea;
      }
    }

    return {
      selectores: selectores.length > 0 ? selectores : 
        [
          `data-testid="${selectorOriginal.split(/[#.]/).pop()}"`,
          `xpath=//*[contains(text(), '${selectorOriginal}')]`,
          `role="button"[aria-label]`
        ],
      explicacion: explicacion || 'El selector original es muy específico o el elemento ha cambiado'
    };

  } catch (error) {
    console.error('Error en sugerirSelectorAlternativo:', error.message);
    return {
      selectores: [
        `data-testid="element"`,
        `xpath=//*[@id='...']`,
        `text="..."`
      ],
      explicacion: 'Error al generar sugerencias. Verifica la conexión con Ollama.'
    };
  }
}

/**
 * Generar un reporte de análisis de múltiples errores
 * 
 * @param {Array<{nombre: string, codigo: string, error: string}>} tests - Array de tests con errores
 * @returns {Promise<string>} Markdown con el análisis completo
 */
async function generarReporteAnalisis(tests) {
  try {
    console.log(`📊 Generando reporte de análisis para ${tests.length} tests...`);

    let reporte = `# Reporte de Análisis de Tests Fallidos\n\n`;
    reporte += `**Fecha:** ${new Date().toLocaleString()}\n`;
    reporte += `**Tests analizados:** ${tests.length}\n\n`;

    for (const test of tests) {
      reporte += `## ${test.nombre}\n\n`;
      reporte += `### Error Original\n\`\`\`\n${test.error}\n\`\`\`\n\n`;

      // Analizar cada error
      const analisis = await analizarError(test.codigo, test.error);
      
      reporte += `### Análisis IA\n${analisis.explicacion}\n\n`;
      
      if (analisis.sugerencias.length > 0) {
        reporte += `### Sugerencias\n`;
        analisis.sugerencias.forEach((sug, i) => {
          reporte += `- ${sug}\n`;
        });
        reporte += '\n';
      }
      
      reporte += `### Solución Recomendada\n${analisis.solucion}\n\n`;
      reporte += '---\n\n';
    }

    return reporte;
  } catch (error) {
    console.error('Error en generarReporteAnalisis:', error.message);
    return `# Reporte de Análisis\n\nError al generar reporte: ${error.message}`;
  }
}

// Exportar funciones
module.exports = {
  verificarOllama,
  llamarOllama,
  analizarError,
  sugerirSelectorAlternativo,
  generarReporteAnalisis
};
