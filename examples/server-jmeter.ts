/**
 * SERVIDOR EXPRESS DE EJEMPLO
 * Recibe datos encriptados desde JMeter y los desencripta
 * 
 * Instalación (opcional):
 *   npm install express
 * 
 * Uso:
 *   ts-node examples/server-jmeter.ts
 * 
 * Luego en JMeter:
 *   Server Name: localhost
 *   Port: 3000
 *   Path: /api/secure/process
 *   Method: POST
 *   Body: {"encryptedData": "${encryptedContent}"}
 */

import * as fs from 'fs/promises';

// Simulación si express no está instalado
const createSimpleServer = async () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║     SERVIDOR DE DEMOSTRACIÓN PARA JMETER              ║
╚════════════════════════════════════════════════════════════╝

⚠️  NOTA: Este es un servidor de ejemplo educativo.
Para producción, instala express:

  npm install express

═══════════════════════════════════════════════════════════

Simulación de servidor desencriptador:
`);

  // Cargar claves
  const { RSAEncryption } = await import('../src/index');

  try {
    const privateKey = await RSAEncryption.loadPrivateKeyFromFile('./keys/private.json');

    console.log('✓ Clave privada cargada\n');

    // Simular varios request encriptados
    const exampleEncrypted = `
LargoTextoBase64...encryptedDataHere...
`;

    console.log('📊 ENDPOINT SIMULADO:');
    console.log('POST /api/secure/process\n');
    console.log('Request esperado en JMeter:');
    console.log(JSON.stringify({
      encryptedData: '${encryptedContent}',
      id: '${id}',
      timestamp: '${timestamp}'
    }, null, 2));

    console.log('\n───────────────────────────────────────────────────');
    console.log('\nFluje esperado:');
    console.log('1. JMeter envía datos encriptados desde CSV');
    console.log('2. Servidor recibe el request POST');
    console.log('3. Servidor desencripta usando clave privada');
    console.log('4. Servidor procesa los datos originales');
    console.log('5. Servidor retorna respuesta con resultado\n');

    console.log('Respuesta esperada:');
    console.log(JSON.stringify({
      id: 1,
      status: 'success',
      message: 'Datos procesados correctamente',
      data: {
        usuario: 'juan@example.com',
        monto: 1500.50,
        operacion: 'transferencia'
      },
      procesedAt: new Date().toISOString()
    }, null, 2));

    console.log('\n───────────────────────────────────────────────────');
    console.log('\n💡 INSTRUCCIONES PARA INSTALAR UN SERVIDOR REAL:\n');
    console.log('1. Instala express:');
    console.log('   npm install express\n');
    console.log('2. Descomenta el código Express en este archivo\n');
    console.log('3. Ejecuta:');
    console.log('   ts-node examples/server-jmeter.ts\n');
    console.log('4. Configura en JMeter:');
    console.log('   - Server: localhost');
    console.log('   - Port: 3000');
    console.log('   - Path: /api/secure/process\n');

  } catch (error) {
    console.error('Error:', error);
  }
};

// Ejecutar simulación
createSimpleServer();

/*
═════════════════════════════════════════════════════════════
CÓDIGO SERVIDOR EXPRESS COMPLETO (descomenta para usar)
═════════════════════════════════════════════════════════════

import express, { Request, Response } from 'express';
import { RSAEncryption } from '../src/index';

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb' }));

// CORS (opcional)
app.use((req: Request, res: Response, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// Variables globales
let privateKey: CryptoKey;
let requestCount = 0;
let errorCount = 0;
const startTime = Date.now();

// Inicializar
async function initialize() {
  try {
    privateKey = await RSAEncryption.loadPrivateKeyFromFile('./keys/private.json');
    console.log('✓ Clave privada cargada');
  } catch (error) {
    console.error('Error cargando clave privada:', error);
    process.exit(1);
  }
}

// Rutas
interface SecureRequest extends Request {
  body: {
    encryptedData: string;
    id?: number | string;
    timestamp?: string;
  };
}

app.post('/api/secure/process', async (req: SecureRequest, res: Response) => {
  const requestId = ++requestCount;
  const startTime = Date.now();

  try {
    const { encryptedData, id, timestamp } = req.body;

    if (!encryptedData) {
      return res.status(400).json({
        error: 'encryptedData es requerido',
        requestId
      });
    }

    // Desencriptar
    const decrypted = await RSAEncryption.decrypt(encryptedData, privateKey);
    const data = JSON.parse(decrypted);

    // Procesar datos (aquí va tu lógica de negocio)
    const processedData = {
      ...data,
      processedAt: new Date().toISOString(),
      processingTime: `${Date.now() - startTime}ms`
    };

    // Respuesta
    res.json({
      success: true,
      message: 'Datos desencriptados y procesados',
      requestId,
      requestCount: requestId,
      data: processedData,
      metadata: {
        originalTimestamp: timestamp,
        decryptedAt: new Date().toISOString()
      }
    });

    console.log(`✓ Request ${requestId} procesado exitosamente`);

  } catch (error) {
    errorCount++;
    console.error(`✗ Request ${requestId} error:`, error);

    res.status(400).json({
      error: 'Error desencriptando datos',
      message: error instanceof Error ? error.message : 'Error desconocido',
      requestId
    });
  }
});

// Health check
app.get('/health', (req: Request, res: Response) => {
  const uptime = Date.now() - startTime;
  res.json({
    status: 'healthy',
    uptime: `${(uptime / 1000).toFixed(2)}s`,
    requestCount,
    errorCount,
    errorRate: `${((errorCount / (requestCount || 1)) * 100).toFixed(2)}%`
  });
});

// Metrics
app.get('/metrics', (req: Request, res: Response) => {
  const uptime = Date.now() - startTime;
  res.json({
    status: 'running',
    uptime: uptime,
    totalRequests: requestCount,
    totalErrors: errorCount,
    successRate: `${(((requestCount - errorCount) / (requestCount || 1)) * 100).toFixed(2)}%`,
    avgTimePerRequest: `${(uptime / (requestCount || 1)).toFixed(2)}ms`
  });
});

// Iniciar servidor
initialize().then(() => {
  app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════╗
║  ✅ SERVIDOR DESENCRIPTADOR INICIADO              ║
╚════════════════════════════════════════════════════════╝

Escuchando en: http://localhost:${PORT}
Endpoint: POST /api/secure/process
Health Check: GET /api/health
Métricas: GET /metrics

Configuración JMeter:
─────────────────────────────────────────────────────
Server Name: localhost
Port: ${PORT}
Path: /api/secure/process
Method: POST

Body Data (JSON):
{
  "encryptedData": "\${encryptedContent}",
  "id": "\${id}",
  "timestamp": "\${timestamp}"
}
─────────────────────────────────────────────────────

Presiona Ctrl+C para detener el servidor.
    `);
  });
});

=====================================================================
*/
