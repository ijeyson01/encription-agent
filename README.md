# RSA Encryption App - Node.js + TypeScript

Aplicativo Node.js con TypeScript para encriptar y desencriptar tramas de texto plano a JSON utilizando RSA-OAEP con especificaciones seguras.

## 📋 Características

- ✅ Generación de pares de claves RSA-OAEP (4096 bits)
- ✅ Encriptación con clave pública
- ✅ Desencriptación con clave privada
- ✅ Soporte para importar/exportar claves en formato JWK y PEM
- ✅ Almacenamiento seguro de claves
- ✅ Ejemplos de uso completos
- ✅ Totalmente tipado con TypeScript

## 🔐 Especificaciones de Encriptación

```
Algoritmo: RSA-OAEP
Módulo: 4096 bits (mínimo 2048, recomendado 4096)
Exponente Público: 65537 (AQAB = [1, 0, 1])
Hash: SHA-256
```

## 📦 Instalación

### Requisitos Previos
- Node.js 16+ 
- npm o yarn

### Pasos

```bash
# Clonar o acceder al directorio del proyecto
cd Encriptado

# Instalar dependencias
npm install

# Compilar TypeScript
npm run build

# O ejecutar directamente (requiere ts-node)
npm run dev
```

## 🚀 Uso

### 1. Generar un Par de Claves

```bash
npm run generate-keys
```

Esto creará dos archivos en la carpeta `keys/`:
- `public.json` - Clave pública (JWK)
- `private.json` - Clave privada (JWK)
- `public.pem` - Clave pública (PEM)

### 2. Encriptar Datos

```bash
npm run example:encrypt
```

Ejemplo en código:

```typescript
import { RSAEncryption, EncryptedData } from './src/index';

const data = {
  usuario: 'Juan',
  monto: 1500.50
};

// Cargar clave pública
const publicKey = await RSAEncryption.loadPublicKeyFromFile('./keys/public.json');

// Encriptar
const encrypted = await RSAEncryption.encrypt(
  JSON.stringify(data),
  publicKey
);

const encryptedFrame: EncryptedData = {
  encryptedContent: encrypted,
  timestamp: new Date().toISOString(),
  version: '1.0.0'
};
```

### 3. Desencriptar Datos

```bash
npm run example:decrypt
```

Ejemplo en código:

```typescript
// Cargar clave privada
const privateKey = await RSAEncryption.loadPrivateKeyFromFile('./keys/private.json');

// Desencriptar
const decrypted = await RSAEncryption.decrypt(
  encryptedFrame.encryptedContent,
  privateKey
);

const originalData = JSON.parse(decrypted);
```

## 📚 API Referencia

### Clase `RSAEncryption`

#### Métodos Estáticos

- **`generateKeyPair(): Promise<RSAKeyPair>`**
  - Genera un nuevo par de claves RSA-OAEP

- **`encrypt(plaintext: string, publicKey: CryptoKey): Promise<string>`**
  - Encripta una cadena con la clave pública
  - Retorna el contenido encriptado en Base64

- **`decrypt(encryptedData: string, privateKey: CryptoKey): Promise<string>`**
  - Desencripta una cadena con la clave privada
  - El parámetro debe estar en Base64

- **`exportKeyPair(keyPair: RSAKeyPair): Promise<ExportedKeyPair>`**
  - Exporta un par de claves a formato JWK

- **`importKeyPair(exported: ExportedKeyPair): Promise<RSAKeyPair>`**
  - Importa un par de claves desde formato JWK

- **`exportPublicKeyPEM(publicKey: CryptoKey): Promise<string>`**
  - Exporta una clave pública a formato PEM

- **`importPublicKeyPEM(pem: string): Promise<CryptoKey>`**
  - Importa una clave pública desde formato PEM

- **`saveKeyPairToFiles(keyPair: RSAKeyPair, outputDir?: string): Promise<void>`**
  - Guarda un par de claves en archivos JSON

- **`loadKeyPairFromFiles(keysDir?: string): Promise<RSAKeyPair>`**
  - Carga un par de claves desde archivos JSON

- **`loadPublicKeyFromFile(filePath: string): Promise<CryptoKey>`**
  - Carga solo la clave pública desde un archivo

- **`loadPrivateKeyFromFile(filePath: string): Promise<CryptoKey>`**
  - Carga solo la clave privada desde un archivo

## 📁 Estructura del Proyecto

```
Encriptado/
├── src/
│   ├── index.ts              # Punto de entrada
│   ├── RSAEncryption.ts      # Clase principal de encriptación
│   └── types.ts              # Interfaces y tipos
├── scripts/
│   └── generateKeys.ts       # Script para generar claves
├── examples/
│   ├── exampleEncrypt.ts     # Ejemplo de encriptación
│   └── exampleDecrypt.ts     # Ejemplo de desencriptación
├── keys/                     # Directorio para almacenar claves (generado)
├── dist/                     # JavaScript compilado (generado)
├── package.json
├── tsconfig.json
└── README.md
```

## 🔄 Flujo de Trabajo Típico

### Cliente → Servidor

```
1. Cliente: Genera datos JSON
   ↓
2. Cliente: Carga clave pública del servidor
   ↓
3. Cliente: Encripta datos con RSA-OAEP
   ↓
4. Cliente: Envía datos encriptados (Base64)
   ↓
5. Servidor: Recibe datos encriptados
   ↓
6. Servidor: Desencripta con su clave privada
   ↓
7. Servidor: Procesa datos desencriptados
```

## 🔑 Seguridad

- Las claves private NUNCA deben compartirse
- La clave pública puede distribuirse libremente
- Los datos encriptados no contienen información de la clave
- RSA-OAEP con SHA-256 proporciona seguridad contra ataques de relleno
- El módulo de 4096 bits ofrece protección a largo plazo

## 📝 Ejemplo Completo

```typescript
import { RSAEncryption, EncryptedData } from './src/index';

async function main() {
  try {
    // 1. Generar claves (solo una vez)
    const keyPair = await RSAEncryption.generateKeyPair();
    await RSAEncryption.saveKeyPairToFiles(keyPair);

    // 2. Datos a enviar
    const payload = {
      nombre: 'Juan Pérez',
      cuenta: '123456789',
      monto: 5000
    };

    // 3. Cargar clave pública (servidor)
    const serverPublicKey = await RSAEncryption.loadPublicKeyFromFile('./keys/public.json');

    // 4. Encriptar (cliente)
    const encrypted = await RSAEncryption.encrypt(
      JSON.stringify(payload),
      serverPublicKey
    );

    // 5. Crear trama
    const frame: EncryptedData = {
      encryptedContent: encrypted,
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    };

    // 6. Cargar clave privada (servidor)
    const serverPrivateKey = await RSAEncryption.loadPrivateKeyFromFile('./keys/private.json');

    // 7. Desencriptar (servidor)
    const decrypted = await RSAEncryption.decrypt(
      frame.encryptedContent,
      serverPrivateKey
    );

    console.log('Datos recibidos:', JSON.parse(decrypted));

  } catch (error) {
    console.error('Error:', error);
  }
}

main();
```

## ⚠️ Notas Importantes

- Los archivos de claves JSON contienen información sensible, almacenarlos de forma segura
- Para producción, considerar usar variables de entorno para los paths de claves
- El algoritmo RSA-OAEP es asimétrico, adecuado para intercambio de claves o datos pequeños
- Para grandes volúmenes de datos, considerar usar RSA para intercambiar una clave simétrica (AES)

## 📄 Licencia

ISC

## 👤 Autor

Banisi

---

**Creado con ❤️ usando Node.js + TypeScript**
