/**
 * Ejemplo de encriptación de datos con RSA
 * Uso: npm run example:encrypt
 */

import { RSAEncryption, EncryptedData } from '../src/index';

async function exampleEncrypt(): Promise<void> {
  try {
    console.log('📝 Ejemplo de ENCRIPTACIÓN CON RSA\n');

    // Datos a encriptar (puede ser cualquier JSON)
    const plainData = {
      usuario: 'Juan Pérez',
      email: 'juan@example.com',
      monto: 1500.50,
      operacion: 'transferencia'
    };

    console.log('1️⃣  Datos originales (plaintext):');
    console.log(JSON.stringify(plainData, null, 2));
    console.log('\n');

    // Cargar la clave pública del servidor
    console.log('2️⃣  Cargando clave pública del servidor...');
    const serverPublicKey = await RSAEncryption.loadPublicKeyFromFile('./keys/public.json');
    console.log('✓ Clave pública cargada\n');

    // Convertir datos a JSON string para encriptar
    const plaintext = JSON.stringify(plainData);

    // Encriptar con la clave pública del servidor
    console.log('3️⃣  Encriptando con clave pública...');
    const encryptedContent = await RSAEncryption.encrypt(plaintext, serverPublicKey);
    console.log('✓ Datos encriptados exitosamente\n');

    // Crear la trama encriptada
    const encryptedFrame: EncryptedData = {
      encryptedContent: encryptedContent,
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    };

    console.log('4️⃣  Trama encriptada:');
    console.log(JSON.stringify(encryptedFrame, null, 2));
    console.log('\n');

    console.log('5️⃣  Contenido encriptado (primeros 100 caracteres):');
    console.log(encryptedContent.substring(0, 100) + '...\n');

    console.log('✅ Proceso de encriptación completado');
    console.log('\n' + '═'.repeat(60));
    console.log('NOTAS:');
    console.log('  • El contenido está encriptado en Base64');
    console.log('  • Solo puede ser desencriptado con la clave privada');
    console.log('  • La trama incluye timestamp y versión');
  } catch (error) {
    console.error('❌ Error durante la encriptación:', error);
    process.exit(1);
  }
}

exampleEncrypt();
