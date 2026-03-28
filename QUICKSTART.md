# 🔐 GUÍA RÁPIDA - RSA Encryption App

## ✅ Instalación Completada

Tu aplicativo Node.js con TypeScript para encriptación RSA-OAEP está listo para usar.

## 🚀 Primeros Pasos

### 1️⃣ Generar Claves (Primera vez)
```bash
npm run generate-keys
```

Esto crea:
- `keys/public.json` - Clave pública para encriptar
- `keys/private.json` - Clave privada para desencriptar
- `keys/public.pem` - Clave pública en formato PEM

### 2️⃣ Ver Ejemplos

**Encriptar datos:**
```bash
npm run example:encrypt
```

**Desencriptar datos:**
```bash
npm run example:decrypt
```

### 3️⃣ Usar en tu código

```typescript
import { RSAEncryption, EncryptedData } from './src/index';

// Encriptar
const publicKey = await RSAEncryption.loadPublicKeyFromFile('./keys/public.json');
const encrypted = await RSAEncryption.encrypt('Mi mensaje', publicKey);

// Desencriptar
const privateKey = await RSAEncryption.loadPrivateKeyFromFile('./keys/private.json');
const decrypted = await RSAEncryption.decrypt(encrypted, privateKey);
```

## 📁 Estructura del Proyecto

```
Encriptado/
├── src/
│   ├── RSAEncryption.ts      ← Clase principal
│   ├── types.ts              ← Interfaces
│   └── index.ts              ← Punto de entrada
├── scripts/
│   └── generateKeys.ts       ← Genera claves
├── examples/
│   ├── exampleEncrypt.ts
│   ├── exampleDecrypt.ts
│   ├── completeExample.ts    ← Ejemplo cliente-servidor
│   └── interactive.ts        ← Menú interactivo
├── keys/
│   ├── public.json          ← Clave pública
│   ├── private.json         ← Clave privada
│   └── public.pem
└── dist/                     ← JavaScript compilado
```

## ⚙️ Scripts Disponibles

```bash
npm run build              # Compilar TypeScript
npm run dev                # Ejecutar código
npm run generate-keys      # Generar par de claves
npm run example:encrypt    # Ver ejemplo de encriptación
npm run example:decrypt    # Ver ejemplo de desencriptación
```

## 🔐 Especificaciones

| Propiedad | Valor |
|-----------|-------|
| Algoritmo | RSA-OAEP |
| Módulo | 4096 bits |
| Exponente | 65537 (AQAB) |
| Hash | SHA-256 |

## 📋 API Principal

### RSAEncryption (Clase Estática)

- `generateKeyPair()` - Genera nuevo par de claves
- `encrypt(texto, clavePublica)` - Encripta un texto
- `decrypt(textoEncriptado, clavePrivada)` - Desencripta
- `loadPublicKeyFromFile(ruta)` - Carga clave pública
- `loadPrivateKeyFromFile(ruta)` - Carga clave privada
- `saveKeyPairToFiles(parClaves)` - Guarda claves en archivos

## 🛡️ Seguridad de Claves

⚠️ **IMPORTANTE:**
- **NUNCA** compartas tu clave privada
- **NUNCA** commits las claves al repositorio (están en .gitignore)
- **NUNCA** expongas las claves en variables de entorno sin encriptación
- Para producción, usa un gestor de secretos (AWS Secrets Manager, HashiCorp Vault, etc.)

## 📚 Ejemplo Completo

```typescript
import { RSAEncryption, EncryptedData } from './src/index';

async function ejemplo() {
  // Generar claves (solo una vez)
  const keyPair = await RSAEncryption.generateKeyPair();
  
  // Datos
  const data = { usuario: 'Juan', monto: 1500 };
  
  // Encriptar
  const encrypted = await RSAEncryption.encrypt(
    JSON.stringify(data),
    keyPair.publicKey
  );
  
  // Desencriptar
  const decrypted = await RSAEncryption.decrypt(
    encrypted,
    keyPair.privateKey
  );
  
  console.log(JSON.parse(decrypted)); // { usuario: 'Juan', monto: 1500 }
}
```

## 🎯 Casos de Uso

✅ Intercambio seguro de datos entre cliente-servidor  
✅ Autenticación de mensajes  
✅ Distribución de claves de sesión  
✅ Firmas digitales (requiere extensión)  

❌ NO es ideal para: encriptación de archivos grandes (usar AES)

## 🐛 Troubleshooting

**Error: "Cannot find keys"**
```bash
npm run generate-keys
```

**Error: "Module not found"**
```bash
npm install
npm run build
```

**Recompilar después de cambios:**
```bash
npm run build
```

---

**¿Preguntas? Consulta [README.md](./README.md) para documentación completa.**
