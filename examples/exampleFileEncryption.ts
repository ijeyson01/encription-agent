/**
 * EJEMPLO: Usar métodos de archivo para encriptar arrays JSON
 * Demuestra:
 * 1. Encriptar un array de JSON a NDJSON
 * 2. Encriptar a CSV
 * 3. Desencriptar NDJSON
 * 
 * Uso: npm -- examples/exampleFileEncryption.ts
 */

import { RSAEncryption } from '../src/index';
import * as fs from 'fs/promises';

async function exampleFileEncryption() {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║   EJEMPLO: ENCRIPTACIÓN DE ARCHIVOS JSON                ║
╚════════════════════════════════════════════════════════════╝
`);

  try {
    // =====================================================================
    // PARTE 1: CREAR ARCHIVO JSON DE PRUEBA
    // =====================================================================
    console.log('1️⃣  CREANDO ARCHIVO JSON DE PRUEBA\n');

    const testData = [
      {
        transactionId: 'TXN001',
        usuario: 'juan@example.com',
        monto: 1500.50,
        moneda: 'USD',
        operacion: 'transferencia',
        fecha: new Date().toISOString()
      },
      {
        transactionId: 'TXN002',
        usuario: 'maria@example.com',
        monto: 2000.00,
        moneda: 'USD',
        operacion: 'transferencia',
        fecha: new Date().toISOString()
      },
      {
        transactionId: 'TXN003',
        usuario: 'carlos@example.com',
        monto: 750.25,
        moneda: 'USD',
        operacion: 'consulta',
        fecha: new Date().toISOString()
      }
    ];

    const inputFile = './examples/test-transactions.json';
    await fs.writeFile(inputFile, JSON.stringify(testData, null, 2));

    console.log(`✓ Archivo creado: ${inputFile}`);
    console.log(`✓ Registros: ${testData.length}\n`);

    // =====================================================================
    // PARTE 2: ENCRIPTAR A NDJSON
    // =====================================================================
    console.log('2️⃣  ENCRIPTANDO A FORMATO NDJSON\n');

    const ndjsonOutput = './examples/test-transactions-encrypted.ndjson';

    const resultNdjson = await RSAEncryption.encryptJsonArrayToFile(
      inputFile,
      ndjsonOutput,
      './keys/public.json'
    );

    console.log(`✓ Archivo NDJSON creado: ${ndjsonOutput}`);
    console.log(`  - Total: ${resultNdjson.totalRecords}`);
    console.log(`  - Encriptados: ${resultNdjson.encryptedRecords}`);
    console.log(`  - Errores: ${resultNdjson.failedRecords}\n`);

    // Mostrar primeras líneas
    const ndjsonContent = await fs.readFile(ndjsonOutput, 'utf-8');
    const ndjsonLines = ndjsonContent.split('\n').slice(0, 2);
    console.log('Primeras líneas del archivo NDJSON:');
    ndjsonLines.forEach((line, idx) => {
      if (line) {
        const obj = JSON.parse(line);
        console.log(`  Línea ${idx + 1}:`);
        console.log(`    ID: ${obj.id}`);
        console.log(`    Encriptado: ${obj.encryptedContent.substring(0, 50)}...`);
        console.log(`    Timestamp: ${obj.timestamp}`);
      }
    });
    console.log();

    // =====================================================================
    // PARTE 3: ENCRIPTAR A CSV
    // =====================================================================
    console.log('3️⃣  ENCRIPTANDO A FORMATO CSV\n');

    const csvOutput = './examples/test-transactions-encrypted.csv';

    const resultCsv = await RSAEncryption.encryptJsonArrayToCsv(
      inputFile,
      csvOutput,
      './keys/public.json'
    );

    console.log(`✓ Archivo CSV creado: ${csvOutput}`);
    console.log(`  - Total: ${resultCsv.totalRecords}`);
    console.log(`  - Encriptados: ${resultCsv.encryptedRecords}`);
    console.log(`  - Errores: ${resultCsv.failedRecords}\n`);

    // Mostrar encabezado CSV
    const csvContent = await fs.readFile(csvOutput, 'utf-8');
    const csvLines = csvContent.split('\n').slice(0, 2);
    console.log('Encabezado y primera línea CSV:');
    csvLines.forEach((line, idx) => {
      if (line) {
        const shortLine = line.substring(0, 80);
        console.log(`  ${shortLine}${line.length > 80 ? '...' : ''}`);
      }
    });
    console.log();

    // =====================================================================
    // PARTE 4: DESENCRIPTAR NDJSON
    // =====================================================================
    console.log('4️⃣  DESENCRIPTANDO ARCHIVO NDJSON\n');

    const decryptedOutput = './examples/test-transactions-decrypted.json';

    const resultDecrypt = await RSAEncryption.decryptNdjsonFile(
      ndjsonOutput,
      decryptedOutput,
      './keys/private.json'
    );

    console.log(`✓ Archivo desencriptado: ${decryptedOutput}`);
    console.log(`  - Total: ${resultDecrypt.totalRecords}`);
    console.log(`  - Desencriptados: ${resultDecrypt.decryptedRecords}`);
    console.log(`  - Errores: ${resultDecrypt.failedRecords}\n`);

    // Mostrar datos desencriptados
    const decryptedContent = await fs.readFile(decryptedOutput, 'utf-8');
    const decryptedData = JSON.parse(decryptedContent);

    console.log('Datos desencriptados:');
    decryptedData.slice(0, 2).forEach((record: any, idx: number) => {
      console.log(`\n  Registro ${idx + 1}:`);
      console.log(`    TransactionID: ${record.transactionId}`);
      console.log(`    Usuario: ${record.usuario}`);
      console.log(`    Monto: ${record.monto} ${record.moneda}`);
      console.log(`    Operación: ${record.operacion}`);
    });
    console.log();

    // =====================================================================
    // PARTE 5: VALIDACIÓN DE INTEGRIDAD
    // =====================================================================
    console.log('5️⃣  VALIDANDO INTEGRIDAD DE DATOS\n');

    const originalJson = JSON.stringify(testData);
    const decryptedJson = JSON.stringify(decryptedData);

    const integrityCheck = originalJson === decryptedJson;

    console.log('Verificación:');
    console.log(`  Datos originales == Datos desencriptados: ${integrityCheck ? '✅ CORRECTO' : '❌ INCORRECTO'}`);
    console.log(`  Tamaño original: ${originalJson.length} bytes`);
    console.log(`  Tamaño encriptado (NDJSON): ${ndjsonContent.length} bytes`);
    console.log(`  Tamaño encriptado (CSV): ${csvContent.length} bytes`);
    console.log(`  Ratio de compresión: ${((ndjsonContent.length / originalJson.length) * 100).toFixed(1)}%\n`);

    // =====================================================================
    // PARTE 6: USO EN JMETER
    // =====================================================================
    console.log('6️⃣  INFORMACIÓN PARA JMETER\n');

    console.log('Para usar estos archivos en JMeter:');
    console.log(`\n  1. CSV Data Set Config:`);
    console.log(`     Filename: ${ndjsonOutput}`);
    console.log(`     Variable Names: id,encryptedContent,timestamp,version`);
    console.log(`\n  2. HTTP Request Body:`);
    console.log(`     {`);
    console.log(`       "encryptedData": "\${encryptedContent}",`);
    console.log(`       "id": "\${id}"`);
    console.log(`     }`);
    console.log(`\n  3. Servidor deberá desencriptar con:\n`);
    console.log(`     RSAEncryption.decrypt(encryptedData, privateKey)`);
    console.log();

    // =====================================================================
    // RESUMEN FINAL
    // =====================================================================
    console.log('═'.repeat(60));
    console.log('✅ EJEMPLO COMPLETADO EXITOSAMENTE');
    console.log('═'.repeat(60));
    console.log(`
Archivos generados:
  • ${inputFile}
  • ${ndjsonOutput}
  • ${csvOutput}
  • ${decryptedOutput}

Próximos pasos:
  1. Abre ${ndjsonOutput} en tu plan de JMeter
  2. Configura CSV Data Set con los nombres de variables
  3. Crea tu HTTP Request referenciando las variables
  4. Ejecuta tu prueba de carga/estrés
    `);

  } catch (error) {
    console.error('\n❌ Error:', error);
    process.exit(1);
  }
}

exampleFileEncryption();
