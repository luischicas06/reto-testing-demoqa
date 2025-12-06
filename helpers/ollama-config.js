/**
 * Configuración de Ollama
 * Archivo helper para verificar y configurar Ollama
 */

const axios = require('axios');

const OLLAMA_API_URL = 'http://localhost:11434/api';
const MODEL = 'llama3.2';

/**
 * Verificar disponibilidad de Ollama
 */
async function verificarOllamaDisponible() {
  try {
    const response = await axios.get(`${OLLAMA_API_URL}/tags`, {
      timeout: 5000
    });
    return response.status === 200 && response.data;
  } catch (error) {
    return null;
  }
}

/**
 * Verificar si modelo está disponible
 */
async function verificarModelo(modelName = MODEL) {
  try {
    const data = await verificarOllamaDisponible();
    if (!data || !data.models) return false;
    
    return data.models.some(m => m.name.includes(modelName));
  } catch (error) {
    return false;
  }
}

/**
 * Obtener información de Ollama
 */
async function obtenerInfo() {
  try {
    const tags = await axios.get(`${OLLAMA_API_URL}/tags`, {
      timeout: 5000
    });
    
    return {
      disponible: true,
      modelos: tags.data.models || [],
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    return {
      disponible: false,
      modelos: [],
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Mensaje de ayuda para configurar Ollama
 */
function mostrarMensajeAyuda() {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║        ⚠️  Ollama no está disponible                      ║
╚═══════════════════════════════════════════════════════════╝

Para usar la integración con IA, sigue estos pasos:

1. DESCARGAR OLLAMA:
   - Visita: https://ollama.ai/download
   - Descarga la versión para tu SO (Windows, macOS, Linux)

2. INSTALAR OLLAMA:
   - Ejecuta el instalador
   - Reinicia tu máquina

3. INICIAR OLLAMA:
   En una terminal nueva, ejecuta:
   \`ollama serve\`

4. DESCARGAR MODELO (en otra terminal):
   \`ollama pull llama3.2\`

5. VERIFICAR:
   \`curl http://localhost:11434/api/tags\`

Una vez completado, Ollama estará disponible en:
   http://localhost:11434

VENTAJAS:
✅ IA local sin conexión a internet
✅ Privacidad: sin enviar datos a servidores
✅ Completamente gratuito y de código abierto
✅ Integración automática con auto-repair

NOTA:
El script auto-repair funcionará igual sin Ollama,
pero sin análisis inteligente de errores.

  `);
}

module.exports = {
  verificarOllamaDisponible,
  verificarModelo,
  obtenerInfo,
  mostrarMensajeAyuda
};
