/**
 * GUÍA COMPLETA: Uso de Datos Encriptados en JMeter
 * 
 * Este ejemplo muestra cómo:
 * 1. Encriptar un array JSON
 * 2. Usar los datos encriptados en JMeter
 * 3. El servidor desencripta los datos
 */

// ============================================================================
// PASO 1: PREPARAR LOS DATOS PARA JMETER
// ============================================================================

/*
1. Crea un archivo JSON con tus datos de prueba (ej: requests.json):

[
  {
    "usuario": "juan@example.com",
    "monto": 1500.50,
    "cuenta_destino": "maria@example.com"
  },
  {
    "usuario": "carlos@example.com",
    "monto": 2000.00,
    "cuenta_destino": "pedro@example.com"
  }
]

2. Encripta el archivo:
   
   npm run jmeter-encrypt -- requests.json requests-encrypted.ndjson
   
   O para CSV:
   npm run jmeter-encrypt -- --csv requests.json requests-encrypted.csv

El resultado será un archivo con datos encriptados listos para JMeter.
*/

// ============================================================================
// PASO 2: CONFIGURAR JMETER
// ============================================================================

/*
Configuración del Test Plan en JMeter:

1. Test Plan
   ├── Thread Group
   │   ├── CSV Data Set Config
   │   │   ├── Filename: /path/to/requests-encrypted.ndjson
   │   │   ├── Variable Names: id,encryptedContent,timestamp,version
   │   │   ├── Delimiter: ,
   │   │   └── Allow Quoted Data: true
   │   │
   │   └── HTTP Request
   │       ├── Server Name: localhost
   │       ├── Port: 3000
   │       ├── Path: /api/process-encrypted
   │       ├── Method: POST
   │       └── Body Data:
   │           {
   │             "encryptedData": "${encryptedContent}",
   │             "id": "${id}"
   │           }
   │
   └── Listeners
       ├── View Results Tree
       ├── Summary Report
       └── Aggregate Report
*/

// ============================================================================
// PASO 3: SERVIDOR NODE.JS PARA RECIBIR DATOS ENCRIPTADOS
// ============================================================================

/*

import express from 'express';
import { RSAEncryption } from './src/RSAEncryption';

const app = express();
app.use(express.json());

const privateKey = await RSAEncryption.loadPrivateKeyFromFile('./keys/private.json');

app.post('/api/process-encrypted', async (req, res) => {
  try {
    const { encryptedData, id } = req.body;
    
    // Desencriptar
    const decrypted = await RSAEncryption.decrypt(encryptedData, privateKey);
    const data = JSON.parse(decrypted);
    
    console.log(`Request ${id}:`, data);
    
    // Procesar datos
    const result = {
      id,
      status: 'success',
      processedAt: new Date().toISOString(),
      data
    };
    
    res.json(result);
  } catch (error) {
    res.status(400).json({
      error: 'Error desencriptando datos'
    });
  }
});

app.listen(3000, () => {
  console.log('Servidor escuchando en puerto 3000');
});

*/

// ============================================================================
// PASO 4: FORMATOS DE SALIDA
// ============================================================================

/*

FORMATO NDJSON (NewLine Delimited JSON):
- Ideal para: Pruebas de carga/estrés con muchos registros
- Ventaja: Fácil de procesar línea por línea
- Uso en JMeter: CSV Data Set Config

Ejemplo de contenido:
{"id":1,"encryptedContent":"aBcDeF...","timestamp":"2026-03-28T...","version":"1.0.0"}
{"id":2,"encryptedContent":"xYzWvU...","timestamp":"2026-03-28T...","version":"1.0.0"}

---

FORMATO CSV:
- Ideal para: Datos con columnas adicionales
- Ventaja: Compatible con Excel y herramientas de análisis
- Uso en JMeter: CSV Data Set Config con delimitador coma

Ejemplo de contenido:
id,encryptedContent,timestamp,original_json
1,"aBcDeF...","2026-03-28T...","{\"usuario\":\"juan@example.com\"...}"
2,"xYzWvU...","2026-03-28T...","{\"usuario\":\"carlos@example.com\"...}"

*/

// ============================================================================
// COMANDOS ÚTILES
// ============================================================================

/*

1. Generar claves (primera vez):
   npm run generate-keys

2. Encriptar archivo a NDJSON:
   npm run jmeter-encrypt -- input.json output.ndjson

3. Encriptar archivo a CSV:
   npm run jmeter-encrypt -- --csv input.json output.csv

4. Usar datos de ejemplo:
   npm run jmeter:sample
   npm run jmeter:sample:csv

5. Con clave personalizada:
   npm run jmeter-encrypt -- --custom-key ./keys/custom-public.json input.json output.ndjson

*/

// ============================================================================
// TIPS PARA JMETER
// ============================================================================

/*

1. CONFIGURAR VARIABLES:
   - En JMeter: Usar ${variableName} para referenciar columnas CSV

2. REUTILIZAR DATOS:
   - JMeter puede reciclar datos si llega al final del CSV
   - Desactiva "Stop thread on EOF" si quieres que siga ciclando

3. RENDIMIENTO:
   - Formatos pequeños (NDJSON) rendirán mejor que CSV con originales
   - Considera aumentar gradualmente # de threads

4. VALIDACIÓN:
   - Agrega un Assertion para validar respuestasdes servidor
   - Verifica que los datos encriptados se desencripten correctamente

5. MÉTRICAS:
   - Monitodriza latencia de desencriptación
   - Genera reportes de throughput y errores

*/

console.log('📚 Véase la documentación de JMeter para detalles completos.');
