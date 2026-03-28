/**
 * Script para encriptar archivos JSON con array de objetos
 * Ideal para usar en JMeter para pruebas de carga y estrés
 * 
 * Uso:
 *   npm run jmeter-encrypt -- input.json output.ndjson
 *   npm run jmeter-encrypt -- --csv input.json output.csv
 */

import { RSAEncryption } from '../src/RSAEncryption';
import * as path from 'path';

async function main() {
  const args = process.argv.slice(2);

  if (args.length < 2) {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║   ENCRIPTADOR DE ARCHIVOS JSON PARA JMETER              ║
╚════════════════════════════════════════════════════════════╝

MODO NDJSON (por defecto):
  npm run jmeter-encrypt -- input.json output.ndjson

MODO CSV:
  npm run jmeter-encrypt -- --csv input.json output.csv

OPCIONES:
  --csv              Usar formato CSV en lugar de NDJSON
  --custom-key PATH  Ruta personalizada para la clave pública
  --help             Mostrar esta ayuda
    `);
    process.exit(1);
  }

  try {
    let useCsv = false;
    let customKeyPath: string | null = null;
    let inputFile = '';
    let outputFile = '';

    // Parsear argumentos
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '--csv') {
        useCsv = true;
      } else if (args[i] === '--custom-key') {
        customKeyPath = args[++i];
      } else if (args[i] === '--help') {
        console.log('Ayuda mostrada arriba');
        process.exit(0);
      } else if (!inputFile) {
        inputFile = args[i];
      } else if (!outputFile) {
        outputFile = args[i];
      }
    }

    if (!inputFile || !outputFile) {
      console.error('❌ Error: inputFile y outputFile son requeridos');
      process.exit(1);
    }

    const publicKeyPath = customKeyPath || './keys/public.json';

    console.log(`\n📁 Encriptando archivo para JMeter...\n`);
    console.log(`Entrada:     ${inputFile}`);
    console.log(`Salida:      ${outputFile}`);
    console.log(`Formato:     ${useCsv ? 'CSV' : 'NDJSON'}`);
    console.log(`Clave:       ${publicKeyPath}\n`);

    let result;

    if (useCsv) {
      result = await RSAEncryption.encryptJsonArrayToCsv(
        inputFile,
        outputFile,
        publicKeyPath
      );
    } else {
      result = await RSAEncryption.encryptJsonArrayToFile(
        inputFile,
        outputFile,
        publicKeyPath
      );
    }

    console.log('\n✅ RESUMEN DEL PROCESAMIENTO');
    console.log('═'.repeat(50));
    console.log(`Total de registros:       ${result.totalRecords}`);
    console.log(`Registros encriptados:    ${result.encryptedRecords} ✓`);
    console.log(`Registros con error:      ${result.failedRecords} ${result.failedRecords > 0 ? '⚠️' : ''}`);
    console.log(`\nArchivo de salida:        ${result.outputFile}`);
    console.log('═'.repeat(50));

    console.log('\n💡 PRÓXIMOS PASOS PARA JMETER:');
    console.log(`\n1. Abre tu plan de prueba de JMeter`);
    console.log(`2. Agrega un "CSV Data Set Config"`);
    console.log(`3. Configura:`);
    console.log(`   - Filename: ${path.resolve(result.outputFile)}`);
    console.log(`   - Variable Names: id,encryptedContent,timestamp${useCsv ? ',original_json' : ''}`);
    console.log(`   - Delimiter: ,`);
    console.log(`\n4. En tu request HTTP, usa:\n`);

    if (useCsv) {
      console.log(`   Body/Parameters:`);
      console.log(`   {`);
      console.log(`     "encryptedData": "\${encryptedContent}"`);
      console.log(`   }`);
    } else {
      console.log(`   Raw Body (NDJSON):`);
      console.log(`   \${encryptedContent}`);
    }

    console.log(`\n5. Ejecuta tu prueba de carga/estrés\n`);

  } catch (error) {
    console.error(`\n❌ Error: ${error}`);
    process.exit(1);
  }
}

main();
