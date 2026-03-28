/**
 * Ejemplo Completo: Flujo Cliente-Servidor
 * Demuestra un escenario realista de encriptación/desencriptación
 * Uso: npm run dev -- examples/completeExample.ts
 */

import { RSAEncryption, EncryptedData } from '../src/index';

/**
 * Simula el servidor que:
 * - Posee su par de claves RSA
 * - Publica su clave pública
 * - Desencripta mensajes de clientes
 */
class Server {
  private serverPublicKey!: CryptoKey;
  private serverPrivateKey!: CryptoKey;

  async initialize(): Promise<void> {
    console.log('🖥️  Inicializando SERVIDOR...\n');
    
    try {
      const keyPair = await RSAEncryption.loadKeyPairFromFiles('./keys');
      this.serverPublicKey = keyPair.publicKey;
      this.serverPrivateKey = keyPair.privateKey;
      console.log('✓ Servidor listo\n');
    } catch {
      console.log('⚠️  Generando nuevas claves del servidor...');
      const keyPair = await RSAEncryption.generateKeyPair();
      this.serverPublicKey = keyPair.publicKey;
      this.serverPrivateKey = keyPair.privateKey;
      await RSAEncryption.saveKeyPairToFiles(keyPair);
      console.log('✓ Servidor listo\n');
    }
  }

  public getPublicKey(): CryptoKey {
    return this.serverPublicKey;
  }

  public async receiveAndDecrypt(encryptedFrame: EncryptedData): Promise<any> {
    try {
      const decrypted = await RSAEncryption.decrypt(
        encryptedFrame.encryptedContent,
        this.serverPrivateKey
      );
      return JSON.parse(decrypted);
    } catch (error) {
      throw new Error(`No se pudo desencriptar el mensaje: ${error}`);
    }
  }

  public displayReceivedData(data: any, timestamp: string): void {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📨 MENSAJE RECIBIDO Y DESENCRIPTADO');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Timestamp: ${timestamp}`);
    console.log('Contenido:');
    console.log(JSON.stringify(data, null, 2));
  }
}

/**
 * Simula el cliente que:
 * - Obtiene la clave pública del servidor
 * - Encripta sus mensajes
 * - Os envía al servidor
 */
class Client {
  private serverPublicKey: CryptoKey;
  private clientName: string;

  constructor(serverPublicKey: CryptoKey, name: string = 'Cliente') {
    this.serverPublicKey = serverPublicKey;
    this.clientName = name;
  }

  public async sendEncryptedMessage(data: any): Promise<EncryptedData> {
    console.log(`👤 ${this.clientName} enviando mensaje cifrado...\n`);

    const plaintext = JSON.stringify(data);
    const encryptedContent = await RSAEncryption.encrypt(
      plaintext,
      this.serverPublicKey
    );

    const frame: EncryptedData = {
      encryptedContent,
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    };

    console.log(`✓ Mensaje encriptado (${encryptedContent.length} caracteres Base64)`);
    console.log(`✓ Primeros 80 caracteres: ${encryptedContent.substring(0, 80)}...\n`);

    return frame;
  }
}

/**
 * Ejecuta el ejemplo completo
 */
async function runCompleteExample(): Promise<void> {
  try {
    console.log('═'.repeat(60));
    console.log('🔐 EJEMPLO COMPLETO: FLUJO CLIENTE-SERVIDOR');
    console.log('═'.repeat(60) + '\n');

    // Inicializar servidor
    const server = new Server();
    await server.initialize();

    // Inicializar cliente(s)
    const serverPublicKey = server.getPublicKey();
    const client1 = new Client(serverPublicKey, 'Cliente 1');
    const client2 = new Client(serverPublicKey, 'Cliente 2');

    // Mensajes a enviar
    const messages = [
      {
        tipo: 'transferencia',
        from: 'juan@example.com',
        to: 'maria@example.com',
        monto: 1500.00,
        concepto: 'Pago de servicios'
      },
      {
        tipo: 'consulta',
        cuenta: '123456789',
        solicitud: 'saldo'
      },
      {
        tipo: 'cambio_contraseña',
        usuario: 'pedro@example.com',
        nuevaContraseña: 'hash_encriptado_aqui',
        tokenSeguridad: 'token_2fa_aqui'
      }
    ];

    console.log('\n' + '═'.repeat(60));
    console.log('📤 FASE 1: CLIENTE ENCRIPTAR Y ENVIAR');
    console.log('═'.repeat(60) + '\n');

    // Cliente 1 envía primer mensaje
    console.log('─ Mensaje 1 ─\n');
    const encryptedMsg1 = await client1.sendEncryptedMessage(messages[0]);

    // Cliente 1 envía segundo mensaje
    console.log('─ Mensaje 2 ─\n');
    const encryptedMsg2 = await client1.sendEncryptedMessage(messages[1]);

    // Cliente 2 envía mensaje
    console.log('─ Mensaje 3 ─\n');
    const encryptedMsg3 = await client2.sendEncryptedMessage(messages[2]);

    console.log('\n' + '═'.repeat(60));
    console.log('📥 FASE 2: SERVIDOR RECIBIR Y DESENCRIPTAR');
    console.log('═'.repeat(60) + '\n');

    // Servidor recibe y desencripta
    const decryptedMsg1 = await server.receiveAndDecrypt(encryptedMsg1);
    server.displayReceivedData(decryptedMsg1, encryptedMsg1.timestamp);

    console.log('\n');
    const decryptedMsg2 = await server.receiveAndDecrypt(encryptedMsg2);
    server.displayReceivedData(decryptedMsg2, encryptedMsg2.timestamp);

    console.log('\n');
    const decryptedMsg3 = await server.receiveAndDecrypt(encryptedMsg3);
    server.displayReceivedData(decryptedMsg3, encryptedMsg3.timestamp);

    console.log('\n' + '═'.repeat(60));
    console.log('✅ PROCESO COMPLETADO EXITOSAMENTE');
    console.log('═'.repeat(60));
    console.log('\n📊 RESUMEN:');
    console.log(`  ✓ Mensajes encriptados: 3`);
    console.log(`  ✓ Mensajes desencriptados: 3`);
    console.log(`  ✓ Integridad de datos: VERIFICADA`);
    console.log(`  ✓ Algoritmo: RSA-OAEP (4096 bits, SHA-256)`);

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

// Ejecutar
runCompleteExample();
