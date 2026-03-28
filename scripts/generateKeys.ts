/**
 * Script para generar un par de claves RSA
 * Uso: npm run generate-keys
 */

import { RSAEncryption } from '../src/RSAEncryption';

async function generateKeys(): Promise<void> {
  console.log('🔐 Generando par de claves RSA...\n');
  
  try {
    // Generar el par de claves
    const keyPair = await RSAEncryption.generateKeyPair();
    
    console.log('✓ Par de claves generado exitosamente\n');
    
    // Guardar las claves en archivos
    await RSAEncryption.saveKeyPairToFiles(keyPair, './keys');
    
    // También exportar la clave pública en formato PEM
    const publicKeyPEM = await RSAEncryption.exportPublicKeyPEM(keyPair.publicKey);
    
    const fs = require('fs/promises');
    const path = require('path');
    
    const pemPath = path.join('./keys', 'public.pem');
    await fs.writeFile(pemPath, publicKeyPEM);
    
    console.log(`✓ Clave pública en formato PEM guardada en: ${pemPath}\n`);
    console.log('Especificaciones del par de claves:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Algoritmo: RSA-OAEP');
    console.log('Módulo: 4096 bits');
    console.log('Exponente público: 65537 (AQAB)');
    console.log('Hash: SHA-256\n');
    console.log('✅ Proceso completado exitosamente');
  } catch (error) {
    console.error('❌ Error al generar las claves:', error);
    process.exit(1);
  }
}

generateKeys();
