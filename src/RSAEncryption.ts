import { webcrypto } from 'crypto';
import * as fs from 'fs/promises';
import * as path from 'path';

const crypto = webcrypto;

export interface RSAKeyPair {
  publicKey: CryptoKey;
  privateKey: CryptoKey;
}

export interface ExportedKeyPair {
  publicKey: JsonWebKey;
  privateKey: JsonWebKey;
}

/**
 * Clase para manejar encriptación y desencriptación con RSA-OAEP
 */
export class RSAEncryption {
  private static readonly ALGORITHM = {
    name: 'RSA-OAEP',
    modulusLength: 4096,
    publicExponent: new Uint8Array([1, 0, 1]), // 65537 = AQAB
    hash: 'SHA-256'
  };

  /**
   * Genera un nuevo par de claves RSA
   */
  public static async generateKeyPair(): Promise<RSAKeyPair> {
    const keyPair = await crypto.subtle.generateKey(
      this.ALGORITHM,
      true, // extractable
      ['encrypt', 'decrypt']
    ) as CryptoKeyPair;

    return {
      publicKey: keyPair.publicKey,
      privateKey: keyPair.privateKey
    };
  }

  /**
   * Encripta un texto con la clave pública del servidor
   * @param plaintext Texto a encriptar
   * @param publicKey Clave pública del servidor
   * @returns Datos encriptados en formato Base64
   */
  public static async encrypt(
    plaintext: string,
    publicKey: CryptoKey
  ): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(plaintext);

    const encryptedData = await crypto.subtle.encrypt(
      'RSA-OAEP',
      publicKey,
      data
    );

    // Convertir a Base64 para facilitar transmisión
    return Buffer.from(encryptedData).toString('base64');
  }

  /**
   * Desencripta un texto con la clave privada del cliente
   * @param encryptedData Datos encriptados en formato Base64
   * @param privateKey Clave privada del cliente
   * @returns Texto desencriptado
   */
  public static async decrypt(
    encryptedData: string,
    privateKey: CryptoKey
  ): Promise<string> {
    const binaryData = Buffer.from(encryptedData, 'base64');

    const decryptedData = await crypto.subtle.decrypt(
      'RSA-OAEP',
      privateKey,
      binaryData
    );

    const decoder = new TextDecoder();
    return decoder.decode(decryptedData);
  }

  /**
   * Exporta un par de claves a formato JWK (para almacenamiento)
   */
  public static async exportKeyPair(
    keyPair: RSAKeyPair
  ): Promise<ExportedKeyPair> {
    const publicKeyJWK = await crypto.subtle.exportKey('jwk', keyPair.publicKey);
    const privateKeyJWK = await crypto.subtle.exportKey('jwk', keyPair.privateKey);

    return {
      publicKey: publicKeyJWK as JsonWebKey,
      privateKey: privateKeyJWK as JsonWebKey
    };
  }

  /**
   * Importa un par de claves desde formato JWK
   */
  public static async importKeyPair(
    exported: ExportedKeyPair
  ): Promise<RSAKeyPair> {
    const publicKey = await crypto.subtle.importKey(
      'jwk',
      exported.publicKey,
      this.ALGORITHM,
      true,
      ['encrypt']
    );

    const privateKey = await crypto.subtle.importKey(
      'jwk',
      exported.privateKey,
      this.ALGORITHM,
      true,
      ['decrypt']
    );

    return {
      publicKey,
      privateKey
    };
  }

  /**
   * Exporta una clave pública a formato PEM
   */
  public static async exportPublicKeyPEM(publicKey: CryptoKey): Promise<string> {
    const exported = await crypto.subtle.exportKey('spki', publicKey);
    const exportedAsString = Buffer.from(exported).toString('base64');
    const pemExported = `-----BEGIN PUBLIC KEY-----\n${exportedAsString}\n-----END PUBLIC KEY-----`;
    return pemExported;
  }

  /**
   * Importa una clave pública desde formato PEM
   */
  public static async importPublicKeyPEM(pem: string): Promise<CryptoKey> {
    const pemHeader = '-----BEGIN PUBLIC KEY-----';
    const pemFooter = '-----END PUBLIC KEY-----';
    const pemContents = pem
      .substring(pemHeader.length, pem.length - pemFooter.length)
      .replace(/\s/g, '');
    
    const binaryDerString = Buffer.from(pemContents, 'base64').toString('binary');
    const binaryDer = new Uint8Array(binaryDerString.length);
    for (let i = 0; i < binaryDerString.length; i++) {
      binaryDer[i] = binaryDerString.charCodeAt(i);
    }

    return await crypto.subtle.importKey(
      'spki',
      binaryDer,
      this.ALGORITHM,
      true,
      ['encrypt']
    );
  }

  /**
   * Guarda las claves en archivos JSON
   */
  public static async saveKeyPairToFiles(
    keyPair: RSAKeyPair,
    outputDir: string = './keys'
  ): Promise<void> {
    await fs.mkdir(outputDir, { recursive: true });

    const exported = await this.exportKeyPair(keyPair);

    const publicKeyPath = path.join(outputDir, 'public.json');
    const privateKeyPath = path.join(outputDir, 'private.json');

    await fs.writeFile(publicKeyPath, JSON.stringify(exported.publicKey, null, 2));
    await fs.writeFile(privateKeyPath, JSON.stringify(exported.privateKey, null, 2));

    console.log(`✓ Clave pública guardada en: ${publicKeyPath}`);
    console.log(`✓ Clave privada guardada en: ${privateKeyPath}`);
  }

  /**
   * Carga las claves desde archivos JSON
   */
  public static async loadKeyPairFromFiles(
    keysDir: string = './keys'
  ): Promise<RSAKeyPair> {
    const publicKeyPath = path.join(keysDir, 'public.json');
    const privateKeyPath = path.join(keysDir, 'private.json');

    const publicKeyData = await fs.readFile(publicKeyPath, 'utf-8');
    const privateKeyData = await fs.readFile(privateKeyPath, 'utf-8');

    const exported: ExportedKeyPair = {
      publicKey: JSON.parse(publicKeyData),
      privateKey: JSON.parse(privateKeyData)
    };

    return this.importKeyPair(exported);
  }

  /**
   * Carga solo la clave pública desde archivo JSON
   */
  public static async loadPublicKeyFromFile(
    filePath: string
  ): Promise<CryptoKey> {
    const keyData = await fs.readFile(filePath, 'utf-8');
    const publicKeyJWK = JSON.parse(keyData);

    return await crypto.subtle.importKey(
      'jwk',
      publicKeyJWK,
      this.ALGORITHM,
      true,
      ['encrypt']
    );
  }

  /**
   * Carga solo la clave privada desde archivo JSON
   */
  public static async loadPrivateKeyFromFile(
    filePath: string
  ): Promise<CryptoKey> {
    const keyData = await fs.readFile(filePath, 'utf-8');
    const privateKeyJWK = JSON.parse(keyData);

    return await crypto.subtle.importKey(
      'jwk',
      privateKeyJWK,
      this.ALGORITHM,
      true,
      ['decrypt']
    );
  }

  /**
   * Encripta un array de objetos JSON desde un archivo
   * Guarda el resultado en NDJSON (NewLine Delimited JSON) - ideal para JMeter
   * @param inputFilePath Ruta al archivo JSON con array de objetos
   * @param outputFilePath Ruta del archivo de salida encriptado
   * @param publicKeyFilePath Ruta al archivo de clave pública
   * @returns Información sobre los registros procesados
   */
  public static async encryptJsonArrayToFile(
    inputFilePath: string,
    outputFilePath: string,
    publicKeyFilePath: string
  ): Promise<{
    totalRecords: number;
    encryptedRecords: number;
    failedRecords: number;
    outputFile: string;
  }> {
    try {
      // Leer archivo de entrada
      const inputData = await fs.readFile(inputFilePath, 'utf-8');
      let records: any[];

      try {
        records = JSON.parse(inputData);
        if (!Array.isArray(records)) {
          throw new Error('El archivo debe contener un array JSON');
        }
      } catch (error) {
        throw new Error(`Error al parsear JSON: ${error}`);
      }

      // Cargar clave pública
      const publicKey = await this.loadPublicKeyFromFile(publicKeyFilePath);

      // Procesar y encriptar registros
      const encryptedLines: string[] = [];
      let failedRecords = 0;

      for (let i = 0; i < records.length; i++) {
        try {
          const record = records[i];
          const plaintext = JSON.stringify(record);
          const encryptedContent = await this.encrypt(plaintext, publicKey);

          // Crear objeto encriptado con metadata
          const encryptedRecord = {
            id: i + 1,
            encryptedContent,
            timestamp: new Date().toISOString(),
            version: '1.0.0'
          };

          // Agregar como línea NDJSON
          encryptedLines.push(JSON.stringify(encryptedRecord));
        } catch (error) {
          console.warn(`⚠️  Error al encriptar registro ${i + 1}: ${error}`);
          failedRecords++;
        }
      }

      // Escribir archivo de salida (NDJSON)
      await fs.mkdir(path.dirname(outputFilePath), { recursive: true });
      await fs.writeFile(outputFilePath, encryptedLines.join('\n'));

      return {
        totalRecords: records.length,
        encryptedRecords: records.length - failedRecords,
        failedRecords,
        outputFile: outputFilePath
      };
    } catch (error) {
      throw new Error(`Error al encriptar array JSON: ${error}`);
    }
  }

  /**
   * Encripta un array JSON y genera un archivo CSV compatible con JMeter
   * @param inputFilePath Ruta al archivo JSON con array de objetos
   * @param outputFilePath Ruta del archivo CSV de salida
   * @param publicKeyFilePath Ruta al archivo de clave pública
   * @returns Información sobre los registros procesados
   */
  public static async encryptJsonArrayToCsv(
    inputFilePath: string,
    outputFilePath: string,
    publicKeyFilePath: string
  ): Promise<{
    totalRecords: number;
    encryptedRecords: number;
    failedRecords: number;
    outputFile: string;
  }> {
    try {
      // Leer archivo de entrada
      const inputData = await fs.readFile(inputFilePath, 'utf-8');
      let records: any[];

      try {
        records = JSON.parse(inputData);
        if (!Array.isArray(records)) {
          throw new Error('El archivo debe contener un array JSON');
        }
      } catch (error) {
        throw new Error(`Error al parsear JSON: ${error}`);
      }

      // Cargar clave pública
      const publicKey = await this.loadPublicKeyFromFile(publicKeyFilePath);

      // Preparar línea de encabezado CSV
      const csvLines: string[] = ['id,encryptedContent,timestamp,original_json'];
      let failedRecords = 0;

      // Procesar y encriptar registros
      for (let i = 0; i < records.length; i++) {
        try {
          const record = records[i];
          const plaintext = JSON.stringify(record);
          const encryptedContent = await this.encrypt(plaintext, publicKey);

          // Escapar comillas en CSV
          const escapedEncrypted = encryptedContent.replace(/"/g, '""');
          const csvLine = `${i + 1},"${escapedEncrypted}",${new Date().toISOString()},${JSON.stringify(record).replace(/"/g, '""')}`;

          csvLines.push(csvLine);
        } catch (error) {
          console.warn(`⚠️  Error al encriptar registro ${i + 1}: ${error}`);
          failedRecords++;
        }
      }

      // Escribir archivo de salida (CSV)
      await fs.mkdir(path.dirname(outputFilePath), { recursive: true });
      await fs.writeFile(outputFilePath, csvLines.join('\n'));

      return {
        totalRecords: records.length,
        encryptedRecords: records.length - failedRecords,
        failedRecords,
        outputFile: outputFilePath
      };
    } catch (error) {
      throw new Error(`Error al encriptar array JSON a CSV: ${error}`);
    }
  }

  /**
   * Desencripta un archivo NDJSON encriptado
   * @param inputFilePath Ruta al archivo NDJSON encriptado
   * @param outputFilePath Ruta del archivo de salida (JSON array)
   * @param privateKeyFilePath Ruta al archivo de clave privada
   * @returns Información sobre los registros procesados
   */
  public static async decryptNdjsonFile(
    inputFilePath: string,
    outputFilePath: string,
    privateKeyFilePath: string
  ): Promise<{
    totalRecords: number;
    decryptedRecords: number;
    failedRecords: number;
    outputFile: string;
  }> {
    try {
      // Leer archivo NDJSON
      const inputData = await fs.readFile(inputFilePath, 'utf-8');
      const lines = inputData.trim().split('\n');

      // Cargar clave privada
      const privateKey = await this.loadPrivateKeyFromFile(privateKeyFilePath);

      // Procesar y desencriptar
      const decryptedRecords: any[] = [];
      let failedRecords = 0;

      for (let i = 0; i < lines.length; i++) {
        try {
          const encryptedRecord = JSON.parse(lines[i]);
          const decrypted = await this.decrypt(
            encryptedRecord.encryptedContent,
            privateKey
          );

          decryptedRecords.push(JSON.parse(decrypted));
        } catch (error) {
          console.warn(`⚠️  Error al desencriptar línea ${i + 1}: ${error}`);
          failedRecords++;
        }
      }

      // Escribir archivo de salida
      await fs.mkdir(path.dirname(outputFilePath), { recursive: true });
      await fs.writeFile(outputFilePath, JSON.stringify(decryptedRecords, null, 2));

      return {
        totalRecords: lines.length,
        decryptedRecords: decryptedRecords.length,
        failedRecords,
        outputFile: outputFilePath
      };
    } catch (error) {
      throw new Error(`Error al desencriptar archivo NDJSON: ${error}`);
    }
  }
}
