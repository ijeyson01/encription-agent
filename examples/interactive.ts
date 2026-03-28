#!/usr/bin/env node

/**
 * Script interactivo para demostrar las funcionalidades
 * de encriptación RSA
 */

import * as readline from 'readline';
import { RSAEncryption, EncryptedData } from '../src/index';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer);
    });
  });
}

async function showMenu(): Promise<void> {
  console.clear();
  console.log('╔════════════════════════════════════════════════╗');
  console.log('║     RSA ENCRYPTION - MENÚ INTERACTIVO         ║');
  console.log('╚════════════════════════════════════════════════╝\n');
  
  console.log('1. Generar nuevo par de claves');
  console.log('2. Encriptar un mensaje');
  console.log('3. Desencriptar un mensaje');
  console.log('4. Ver información de claves');
  console.log('5. Salir\n');

  const choice = await question('Seleccione una opción (1-5): ');
  
  switch (choice) {
    case '1':
      await generateKeys();
      break;
    case '2':
      await encryptMessage();
      break;
    case '3':
      await decryptMessage();
      break;
    case '4':
      await showKeyInfo();
      break;
    case '5':
      console.log('\n¡Hasta luego!');
      rl.close();
      return;
    default:
      console.log('\nOpción no válida');
  }

  await question('\nPresione ENTER para continuar...');
  await showMenu();
}

async function generateKeys(): Promise<void> {
  console.clear();
  console.log('🔐 GENERAR NUEVO PAR DE CLAVES\n');
  
  try {
    console.log('Generando claves RSA-OAEP (4096 bits)...\n');
    const keyPair = await RSAEncryption.generateKeyPair();
    
    console.log('✓ Par de claves generado exitosamente\n');
    
    await RSAEncryption.saveKeyPairToFiles(keyPair);
    
    // También guardar en PEM
    const publicKeyPEM = await RSAEncryption.exportPublicKeyPEM(keyPair.publicKey);
    const fs = require('fs/promises');
    const path = require('path');
    const pemPath = path.join('./keys', 'public.pem');
    await fs.writeFile(pemPath, publicKeyPEM);
    
    console.log('\nArchivos creados:');
    console.log('  • ./keys/public.json  - Clave pública (JWK)');
    console.log('  • ./keys/private.json - Clave privada (JWK)');
    console.log('  • ./keys/public.pem   - Clave pública (PEM)\n');
    
  } catch (error) {
    console.error('Error:', error);
  }
}

async function encryptMessage(): Promise<void> {
  console.clear();
  console.log('🔒 ENCRIPTAR MENSAJE\n');
  
  try {
    const message = await question('Ingrese el mensaje a encriptar: ');
    
    console.log('\nCargando clave pública...');
    const publicKey = await RSAEncryption.loadPublicKeyFromFile('./keys/public.json');
    
    console.log('Encriptando...\n');
    const encrypted = await RSAEncryption.encrypt(message, publicKey);
    
    console.log('✓ Mensaje encriptado:\n');
    console.log(encrypted);
    console.log(`\nLongitud: ${encrypted.length} caracteres`);
    
  } catch (error) {
    console.error('Error:', error);
  }
}

async function decryptMessage(): Promise<void> {
  console.clear();
  console.log('🔓 DESENCRIPTAR MENSAJE\n');
  
  try {
    const encrypted = await question('Ingrese el mensaje encriptado (Base64): ');
    
    console.log('\nCargando clave privada...');
    const privateKey = await RSAEncryption.loadPrivateKeyFromFile('./keys/private.json');
    
    console.log('Desencriptando...\n');
    const decrypted = await RSAEncryption.decrypt(encrypted, privateKey);
    
    console.log('✓ Mensaje desencriptado:\n');
    console.log(decrypted);
    
  } catch (error) {
    console.error('Error:', error);
  }
}

async function showKeyInfo(): Promise<void> {
  console.clear();
  console.log('📋 INFORMACIÓN DE CLAVES\n');
  
  try {
    const publicKeyData = require('fs').readFileSync('./keys/public.json', 'utf-8');
    const publicKey = JSON.parse(publicKeyData);
    
    console.log('Clave Pública:');
    console.log(`  Algoritmo: ${publicKey.alg}`);
    console.log(`  Tipo: ${publicKey.kty}`);
    console.log(`  Uso: ${publicKey.use || 'encryption'}`);
    console.log(`  Token ID: ${publicKey.kid || 'N/A'}\n`);
    
    try {
      const privateKeyData = require('fs').readFileSync('./keys/private.json', 'utf-8');
      const privateKey = JSON.parse(privateKeyData);
      
      console.log('Clave Privada:');
      console.log(`  Algoritmo: ${privateKey.alg}`);
      console.log(`  Tipo: ${privateKey.kty}`);
      console.log(`  Token ID: ${privateKey.kid || 'N/A'}\n`);
    } catch {
      console.log('⚠️  No se encontró clave privada\n');
    }
    
  } catch (error) {
    console.error('Error al cargar las claves:', error);
  }
}

// Iniciar
showMenu();
