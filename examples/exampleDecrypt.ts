/**
 * Ejemplo de desencriptación de datos con RSA
 * Uso: npm run example:decrypt
 */

import { RSAEncryption, EncryptedData } from '../src/index';

async function exampleDecrypt(): Promise<void> {
  try {
    console.log('🔓 Ejemplo de DESENCRIPTACIÓN CON RSA\n');

    // Trama encriptada simulada (en producción, vendría desde el cliente)
    const simulatedEncryptedData: EncryptedData = {
      encryptedContent: '', // Se llenará con datos reales
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    };

    // Datos que el cliente quiere enviar encriptados
    const originalData = {
      usuario: 'Juan Pérez',
      email: 'juan@example.com',
      monto: 1500.50,
      operacion: 'transferencia'
    };

    console.log('1️⃣  Datos originales (serán encriptados):');
    console.log(JSON.stringify(originalData, null, 2));
    console.log('\n');

    // Cargar la clave privada del cliente (para encriptar)
    console.log('2️⃣  Cargando claves...');
    const clientPrivateKey = await RSAEncryption.loadPrivateKeyFromFile('./keys/private.json');
    const serverPublicKey = await RSAEncryption.loadPublicKeyFromFile('./keys/public.json');
    console.log('✓ Claves cargadas\n');

    // Encriptar con clave pública (simulando lo que hace el cliente)
    const plaintext = JSON.stringify(originalData);
    const encryptedContent = await RSAEncryption.encrypt(plaintext, serverPublicKey);
    simulatedEncryptedData.encryptedContent = encryptedContent;

    console.log('3️⃣  Datos encriptados por el cliente');
    console.log('   (primeros 100 caracteres):');
    console.log(encryptedContent.substring(0, 100) + '...\n');

    // Desencriptar con clave privada (en el servidor)
    console.log('4️⃣  Desencriptando en el servidor con clave privada...');
    const decrypted = await RSAEncryption.decrypt(
      simulatedEncryptedData.encryptedContent,
      clientPrivateKey
    );
    console.log('✓ Datos desencriptados\n');

    console.log('5️⃣  Datos desencriptados:');
    const decryptedData = JSON.parse(decrypted);
    console.log(JSON.stringify(decryptedData, null, 2));
    console.log('\n');

    console.log('6️⃣  Verificación:');
    const isIdentical = JSON.stringify(originalData) === decrypted;
    console.log(`   ✓ Integridad de datos: ${isIdentical ? '✅ VERIFICADA' : '❌ FALLIDA'}\n`);

    console.log('✅ Proceso de desencriptación completado');
  } catch (error) {
    console.error('❌ Error durante la desencriptación:', error);
    process.exit(1);
  }
}

exampleDecrypt();
