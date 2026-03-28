/**
 * Script de Utilidad: Validar y Desencriptar Datos
 * Útil para verificar que los archivos encriptados son válidos
 * 
 * Uso:
 *   npm run validate-encrypted -- encrypted-sample.ndjson
 *   npm run decrypt-encrypted -- encrypted-sample.ndjson --output decrypted.json
 */

import { RSAEncryption } from '../src/RSAEncryption';
import * as fs from 'fs/promises';
import * as path from 'path';

async function validateAndDecrypt() {
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║   VALIDADOR Y DESENCRIPTADOR DE ARCHIVOS               ║
╚════════════════════════════════════════════════════════════╝

VALIDAR archivo (sin desencriptar):
  npm run validate-encrypted -- archivo-encriptado.ndjson

DESENCRIPTAR archivo:
  npm run decrypt-encrypted -- archivo-encriptado.ndjson --output output.json

OPCIONES:
  --private-key PATH   Ruta personalizada para clave privada
  --output PATH        Ruta para guardar datos desencriptados
  --preview            Mostrar solo primeros 100 caracteres
  --verbose            Mostrar detalles adicionales
    `);
    process.exit(1);
  }

  try {
    let inputFile = '';
    let outputFile = '';
    let customPrivateKeyPath: string | null = null;
    let previewOnly = false;
    let verbose = false;
    const isDecryptMode = process.argv[2].includes('decrypt');

    // Parsear argumentos
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '--private-key') {
        customPrivateKeyPath = args[++i];
      } else if (args[i] === '--output') {
        outputFile = args[++i];
      } else if (args[i] === '--preview') {
        previewOnly = true;
      } else if (args[i] === '--verbose') {
        verbose = true;
      } else if (!inputFile) {
        inputFile = args[i];
      }
    }

    if (!inputFile) {
      console.error('❌ Error: Archivo de entrada requerido');
      process.exit(1);
    }

    const privateKeyPath = customPrivateKeyPath || './keys/private.json';
    const isCsv = inputFile.endsWith('.csv');

    console.log(`\n📁 Procesando archivo: ${inputFile}`);
    console.log(`Tipo: ${isCsv ? 'CSV' : 'NDJSON'}`);
    console.log(`Modo: ${isDecryptMode ? 'DESENCRIPTACIÓN' : 'VALIDACIÓN'}\n`);

    // Leer archivo
    const fileContent = await fs.readFile(inputFile, 'utf-8');
    const lines = fileContent.trim().split('\n');

    console.log(`📊 Archivo contiene ${lines.length} líneas\n`);

    if (isCsv && lines.length > 0) {
      console.log('Encabezado CSV:');
      console.log(lines[0]);
      console.log();
    }

    // Validar formato
    let validRecords = 0;
    let invalidRecords = 0;
    const sampleData: any[] = [];

    console.log('🔍 Validando formato...\n');

    for (let i = isCsv ? 1 : 0; i < Math.min(lines.length, isCsv ? 6 : 5); i++) {
      const line = lines[i];
      try {
        if (isCsv) {
          // Validar CSV (básico)
          if (line.includes(',')) {
            validRecords++;
            console.log(`✓ Línea ${i + 1}: CSV válido`);
          } else {
            invalidRecords++;
            console.log(`✗ Línea ${i + 1}: Formato CSV inválido`);
          }
        } else {
          const record = JSON.parse(line);
          if (record.encryptedContent && record.id) {
            validRecords++;
            sampleData.push(record);
            console.log(`✓ Línea ${i + 1}: NDJSON válido (id: ${record.id})`);
          } else {
            invalidRecords++;
            console.log(`✗ Línea ${i + 1}: Falta encryptedContent o id`);
          }
        }
      } catch (error) {
        invalidRecords++;
        console.log(`✗ Línea ${i + 1}: JSON inválido`);
      }
    }

    console.log(`\n📈 Resumen de validación:`);
    console.log(`   Registros válidos: ${validRecords}`);
    console.log(`   Registros inválidos: ${invalidRecords}`);

    // Desencriptar si se solicita
    if (isDecryptMode && !isCsv) {
      console.log(`\n🔓 Desencriptando primeros registros...\n`);

      try {
        // Cargar clave privada
        const privateKey = await RSAEncryption.loadPrivateKeyFromFile(privateKeyPath);

        const decryptedData: any[] = [];

        // Desencriptar muestras
        for (let i = 0; i < Math.min(sampleData.length, 3); i++) {
          try {
            const record = sampleData[i];
            const decrypted = await RSAEncryption.decrypt(
              record.encryptedContent,
              privateKey
            );
            const data = JSON.parse(decrypted);

            decryptedData.push(data);

            console.log(`✓ Registro ${record.id} desencriptado:`);
            const preview = JSON.stringify(data).substring(0, 100);
            console.log(`  ${preview}${JSON.stringify(data).length > 100 ? '...' : ''}\n`);
          } catch (error) {
            console.error(`✗ Error desencriptando registro ${i + 1}:`, error);
          }
        }

        // Guardar si se especifica output
        if (outputFile && !previewOnly) {
          // Desencriptar TODO el archivo
          console.log(`\n📝 Desencriptando archivo completo...`);

          const allLines = fileContent.trim().split('\n');
          const allDecrypted: any[] = [];

          for (let i = 0; i < allLines.length; i++) {
            try {
              const record = JSON.parse(allLines[i]);
              const decrypted = await RSAEncryption.decrypt(
                record.encryptedContent,
                privateKey
              );
              allDecrypted.push(JSON.parse(decrypted));

              if ((i + 1) % 50 === 0) {
                process.stdout.write(`\r  Progreso: ${i + 1}/${allLines.length}`);
              }
            } catch (error) {
              console.error(`\nError en línea ${i + 1}`);
            }
          }

          // Guardar archivo
          await fs.mkdir(path.dirname(outputFile), { recursive: true });
          await fs.writeFile(
            outputFile,
            JSON.stringify(allDecrypted, null, 2)
          );

          console.log(`\n✅ Archivo desencriptado guardado: ${outputFile}`);
          console.log(`   Total de registros: ${allDecrypted.length}`);
        }

      } catch (error) {
        console.error('Error desencriptando:', error);
      }
    }

    console.log('\n' + '═'.repeat(60));
    console.log('✅ Validación completada\n');

  } catch (error) {
    console.error(`\n❌ Error: ${error}`);
    process.exit(1);
  }
}

validateAndDecrypt();
