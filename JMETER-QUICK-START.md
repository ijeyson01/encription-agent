# 🚀 RESUMEN RÁPIDO: FUNCIONALIDAD PARA JMETER

## ¿Qué se agregó?

Se han agregado 3 métodos nuevos a la clase `RSAEncryption` para procesar archivos JSON con arrays y encriptarlos para usar en pruebas de JMeter:

### 1. `encryptJsonArrayToFile()`
Encripta un array JSON a formato **NDJSON** (recomendado para JMeter)

```typescript
const result = await RSAEncryption.encryptJsonArrayToFile(
  'input.json',              // Array JSON de entrada
  'output.ndjson',           // Archivo NDJSON encriptado
  './keys/public.json'       // Clave pública
);
```

### 2. `encryptJsonArrayToCsv()`
Encripta un array JSON a formato **CSV**

```typescript
const result = await RSAEncryption.encryptJsonArrayToCsv(
  'input.json',              // Array JSON de entrada
  'output.csv',              // Archivo CSV encriptado
  './keys/public.json'       // Clave pública
);
```

### 3. `decryptNdjsonFile()`
Desencripta un archivo NDJSON y genera un JSON array

```typescript
const result = await RSAEncryption.decryptNdjsonFile(
  'encrypted.ndjson',        // Archivo NDJSON encriptado
  'decrypted.json',          // Archivo JSON de salida
  './keys/private.json'      // Clave privada
);
```

---

## 📊 Comandos Disponibles

### Encriptar Datos

```bash
# Formato NDJSON (default)
npm run jmeter-encrypt -- input.json output.ndjson

# Formato CSV
npm run jmeter-encrypt -- --csv input.json output.csv

# Con clave personalizada
npm run jmeter-encrypt -- --custom-key ./my-key.json input.json output.ndjson
```

### Ejemplos Rápidos

```bash
# Encriptar datos de ejemplo (NDJSON)
npm run jmeter:sample

# Encriptar datos de ejemplo (CSV)
npm run jmeter:sample:csv

# Demostración completa
npm run example:file
```

### Validar Datos

```bash
# Validar archivo encriptado
npm run validate-encrypted -- archivo-encriptado.ndjson

# Desencriptar y guardar resultado
npm run decrypt-encrypted -- archivo-encriptado.ndjson --output output.json
```

### Servidor

```bash
# Demostración de servidor
npm run jmeter:server

# Ver implementación completa en examples/server-jmeter.ts
```

---

## 🎯 Workflow Típico

### Paso 1: Preparar Datos

Crear JSON con array de objetos `requests.json`:
```json
[
  { "usuario": "juan@example.com", "monto": 1500.50 },
  { "usuario": "maria@example.com", "monto": 2000.00 },
  { "usuario": "carlos@example.com", "monto": 750.25 }
]
```

### Paso 2: Encriptar

```bash
npm run jmeter-encrypt -- requests.json requests-encrypted.ndjson
```

Resultado: `requests-encrypted.ndjson` con datos encriptados listos para JMeter

### Paso 3: Configurar JMeter

1. **CSV Data Set Config:**
   - Filename: `requests-encrypted.ndjson`
   - Variables: `id,encryptedContent,timestamp,version`

2. **HTTP Request (POST):**
   ```json
   {
     "encryptedData": "${encryptedContent}",
     "id": "${id}"
   }
   ```

### Paso 4: Ejecutar Prueba

JMeter envía datos encriptados → Servidor desencripta → Procesa

---

## 📝 Formatos de Salida

### NDJSON (Recomendado para JMeter)
```
{"id":1,"encryptedContent":"aBcDeF...","timestamp":"2026-03-28T...","version":"1.0.0"}
{"id":2,"encryptedContent":"xYzWvU...","timestamp":"2026-03-28T...","version":"1.0.0"}
```

**Ventajas:**
- ✅ Una línea = un record
- ✅ Fácil de parsear
- ✅ Menor tamaño
- ✅ Ideal para streams

### CSV (Análisis posterior)
```
id,encryptedContent,timestamp,original_json
1,"aBcDeF...","2026-03-28T...","{\"usuario\":\"juan@example.com\"...}"
2,"xYzWvU...","2026-03-28T...","{\"usuario\":\"maria@example.com\"...}"
```

**Ventajas:**
- ✅ Compatible con Excel
- ✅ Incluye JSON original
- ✅ Fácil análisis posterior

---

## 💡 Ejemplos Prácticos

### Ejemplo 1: Encriptar Array Pequeño

```bash
npm run jmeter-encrypt -- my-data.json my-data-encrypted.ndjson
```

### Ejemplo 2: Generar CSV para Análisis

```bash
npm run jmeter-encrypt -- --csv my-data.json my-data-analysis.csv
```

### Ejemplo 3: Validar Integridad

```bash
npm run validate-encrypted -- encrypted.ndjson
```

### Ejemplo 4: Desencriptar para Verificar

```bash
npm run decrypt-encrypted -- encrypted.ndjson --output decrypted.json
```

---

## 🔐 Métodos de Archivos

| Método | Entrada | Salida | Uso |
|--------|---------|--------|-----|
| `encryptJsonArrayToFile()` | JSON Array | NDJSON | JMeter |
| `encryptJsonArrayToCsv()` | JSON Array | CSV | Análisis |
| `decryptNdjsonFile()` | NDJSON | JSON Array | Validación |

---

## 📂 Archivos de Ejemplo Generados

Después de ejecutar `npm run example:file`:

```
examples/
├── test-transactions.json              # Datos originales
├── test-transactions-encrypted.ndjson  # Para JMeter
├── test-transactions-encrypted.csv     # Para análisis
└── test-transactions-decrypted.json    # Validación
```

---

## 🛠️ Script de Utilidad: jmeterEncrypt

Permite encriptar archivos interactivamente:

```bash
npm run jmeter-encrypt -- input.json output.ndjson
npm run jmeter-encrypt -- --csv input.json output.csv
npm run jmeter-encrypt -- --custom-key path/to/key.json input.json output.ndjson
```

Al terminar, muestra:
- ✅ Resumen de procesamiento
- 💡 Pasos para configurar en JMeter
- 📋 Cómo usar los datos en HTTP Request

---

## 🎬 Demostración Completa

```bash
# 1. Ver ejemplo completo
npm run example:file

# 2. Validar datos encriptados
npm run validate-encrypted -- examples/test-transactions-encrypted.ndjson

# 3. Desencriptar y verificar integridad
npm run decrypt-encrypted -- examples/test-transactions-encrypted.ndjson --output verify.json
```

---

## 📊 Estadísticas

Al encriptar un array JSON:

```
Input:  444 bytes (JSON original)
NDJSON: 2315 bytes (con metadata)
CSV:    2694 bytes (con original_json)

Ratio de encriptación: ~5.2x (tamaño encriptado)
```

---

## 🚨 Importante para JMeter

1. **Ruta del archivo:** Usa ruta absoluta o relativa desde JMeter
2. **Nombres de variables:** Deben coincidir exactamente: `id,encryptedContent,timestamp,version`
3. **Delimiter:** Usar coma `,` para NDJSON
4. **Recycle on EOF:** Marcar si quieres ciclar datos
5. **Stop thread on EOF:** Desmarcar para que continúe

---

## 📖 Documentación Completa

- [JMETER-GUIDE.md](../JMETER-GUIDE.md) - Guía detallada
- [README.md](../README.md) - Documentación general
- [QUICKSTART.md](../QUICKSTART.md) - Inicio rápido

---

**¿Necesitas más ayuda? Consulta la guía completa de JMeter.**
