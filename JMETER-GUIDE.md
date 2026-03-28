# 📊 GUÍA COMPLETA: PRUEBAS DE CARGA CON JMETER Y DATOS ENCRIPTADOS

## 🎯 Objetivo

Realizar pruebas de carga/estrés en tu servidor usando datos encriptados con RSA-OAEP, simulando un escenario real de seguridad.

## 📋 Contenido

1. [Preparación de Datos](#preparación-de-datos)
2. [Configuración de JMeter](#configuración-de-jmeter)
3. [Servidor Receptor](#servidor-receptor)
4. [Ejecución de Pruebas](#ejecución-de-pruebas)
5. [Análisis de Resultados](#análisis-de-resultados)
6. [Troubleshooting](#troubleshooting)

---

## Preparación de Datos

### Paso 1: Crear Archivo JSON de Entrada

Crea un archivo `requests.json` con tus datos de prueba:

```json
[
  {
    "usuario": "juan@example.com",
    "monto": 1500.50,
    "cuenta_destino": "maria@example.com",
    "concepto": "Pago de servicios"
  },
  {
    "usuario": "carlos@example.com",
    "monto": 2000.00,
    "cuenta_destino": "pedro@example.com",
    "concepto": "Reembolso"
  },
  {
    "usuario": "ana@example.com",
    "monto": 750.25,
    "cuenta_destino": "luis@example.com",
    "concepto": "Pago de factura"
  }
]
```

### Paso 2: Encriptar Archivo para JMeter

**Formato NDJSON (recomendado para carga):**
```bash
npm run jmeter-encrypt -- requests.json requests-encrypted.ndjson
```

**Formato CSV (para análisis posterior):**
```bash
npm run jmeter-encrypt -- --csv requests.json requests-encrypted.csv
```

### Paso 3: Verificar Archivo Encriptado

El archivo generado contiene datos encriptados listos para JMeter:

```
{"id":1,"encryptedContent":"aBcDeF...","timestamp":"2026-03-28T...","version":"1.0.0"}
{"id":2,"encryptedContent":"xYzWvU...","timestamp":"2026-03-28T...","version":"1.0.0"}
{"id":3,"encryptedContent":"mNoPqR...","timestamp":"2026-03-28T...","version":"1.0.0"}
```

---

## Configuración de JMeter

### Crear Plan de Prueba

1. **Abre JMeter**
2. **Crea un nuevo Test Plan:**
   - Clic derecho en "Test Plan" → Add → Thread Group

### Configurar Thread Group

1. **Nombre:** Load Test - Encrypted Data
2. **Configuración:**
   - **Number of Threads (users):** 10 (inicial, aumentar gradualmente)
   - **Ramp-Up Period:** 10 segundos
   - **Loop Count:** 100 (iteraciones por usuario)

### Agregar CSV Data Set Config

1. **Right-click en Thread Group → Add → Config Element → CSV Data Set Config**

2. **Configuración:**

| Campo | Valor |
|-------|-------|
| Filename | `/path/to/requests-encrypted.ndjson` |
| Variable Names | `id,encryptedContent,timestamp,version` |
| Delimiter | `,` (coma) |
| Encoding | `UTF-8` |
| Allow Quoted Data | **Checked** ✓ |
| Recycle on EOF | **Checked** ✓ |
| Stop Thread on EOF | **Unchecked** ☐ |

### Agregar HTTP Request

1. **Right-click en Thread Group → Add → Sampler → HTTP Request**

2. **Configuración:**

| Campo | Valor |
|-------|-------|
| Server Name | `localhost` |
| Port | `3000` |
| Path | `/api/secure/process` |
| Method | `POST` |
| Content-Type | `application/json` |

3. **Body Data:**
```json
{
  "encryptedData": "${encryptedContent}",
  "id": "${id}",
  "timestamp": "${timestamp}"
}
```

### Agregar Listeners para Análisis

1. **Right-click en Thread Group → Add → Listener → View Results Tree**
   - Útil para ver requests/responses individuales

2. **Right-click en Thread Group → Add → Listener → Summary Report**
   - Resumen agregado de la prueba

3. **Right-click en Thread Group → Add → Listener → Aggregate Graph**
   - Gráficos de rendimiento

### Agregar Assertions (Validación)

1. **Right-click en HTTP Request → Add → Assertions → Response Assertion**

2. **Propiedades:**
   - **Response Field to Test:** Response Message
   - **Pattern Matching Rules:** Contains
   - **Patterns to Test:** `success` o `Datos procesados`

---

## Servidor Receptor

### Opción 1: Servidor de Demostración (sin Express)

```bash
ts-node examples/server-jmeter.ts
```

Muestra la configuración esperada y simula el comportamiento.

### Opción 2: Servidor Express Completo

**Instalar Express:**
```bash
npm install express
```

**Editar ejemplos/server-jmeter.ts:**
- Descomenta el código Express completo
- Ejecuta: `ts-node examples/server-jmeter.ts`

**El servidor proporciona:**
- `POST /api/secure/process` - Desencripta y procesa datos
- `GET /health` - Health check
- `GET /metrics` - Estadísticas en tiempo real

---

## Ejecución de Pruebas

### Preparación

```bash
# 1. Compilar código
npm run build

# 2. Generar/verificar claves
npm run generate-keys

# 3. Encriptar datos
npm run jmeter-encrypt -- requests.json requests-encrypted.ndjson

# 4. Iniciar servidor (en otra terminal)
ts-node examples/server-jmeter.ts
```

### Ejecutar Prueba en JMeter

1. **Abre tu plan de prueba** (creado en los pasos anteriores)
2. **Clic en Run → Start** (o Ctrl+Enter)
3. **Monitorea en tiempo real:**
   - View Results Tree: Ver requests/responses
   - Summary Report: Estadísticas agregadas
   - Aggregate Graph: Gráficos de rendimiento

### Escenarios de Prueba Recomendados

**Prueba 1: Carga Básica**
- Threads: 10
- Ramp-Up: 10s
- Loop: 100
- Duración aprox: 5 minutos

**Prueba 2: Carga Media**
- Threads: 50
- Ramp-Up: 30s
- Loop: 100
- Duración aprox: 15 minutos

**Prueba 3: Prueba de Estrés**
- Threads: 100
- Ramp-Up: 60s
- Loop: 200
- Duración aprox: 30+ minutos

---

## Análisis de Resultados

### Métricas Clave

| Métrica | Target | Descripción |
|---------|--------|-------------|
| **Samples** | Total de requests | Número de solicitudes procesadas |
| **Average** | < 500ms | Tiempo promedio de respuesta |
| **Min** | - | Respuesta más rápida |
| **Max** | < 5000ms | Respuesta más lenta |
| **Error %** | < 1% | Porcentaje de errores |
| **Throughput** | > 100/min | Requests por minuto |

### Exportar Resultados

1. **Clic derecho en Summary Report → Save as**
2. **Formato:** CSV o JSON para análisis posterior
3. **Archivo:** `results-load-test.csv`

### Analizar en Excel/Python

```python
import pandas as pd

# Leer resultados
df = pd.read_csv('results-load-test.csv')

# Estadísticas
print(f"Promedio: {df['elapsed'].mean():.2f}ms")
print(f"P95: {df['elapsed'].quantile(0.95):.2f}ms")
print(f"P99: {df['elapsed'].quantile(0.99):.2f}ms")
print(f"Errores: {(df['success'] == False).sum()}")
```

---

## Troubleshooting

### Problema: "File not found" en CSV Data Set Config

**Solución:**
- Usa ruta absoluta: `C:\Users\...\requests-encrypted.ndjson`
- O directo desde el proyecto: `examples/requests-encrypted.ndjson`

### Problema: "Connection refused" en HTTP Request

**Solución:**
```bash
# Verifica que el servidor está corriendo
ts-node examples/server-jmeter.ts

# Prueba conectividad
curl http://localhost:3000/health
```

### Problema: Datos no llegan encriptados

**Verificar:**
```bash
# Revisar primeras líneas del archivo
head -1 examples/requests-encrypted.ndjson

# Debe contener: {"id":1,"encryptedContent":"...", ...}
```

### Problema: Alto porcentaje de errores

**Causas comunes:**
1. **Timeout:** Aumentar timeout en HTTP Request (Advanced → Timeouts)
2. **Memoria:** Reducir número de threads
3. **CPU:** Aumentar Ramp-Up period
4. **Red:** Verificar conexión al servidor

### Problema: Desencriptación fallida en servidor

**Verificar:**
```bash
# Comprobar claves
ls -la keys/

# Reintentar generación de claves
npm run generate-keys
```

---

## Optimizaciones para Mejor Rendimiento

### 1. **Aumentar Heap de JMeter**

```bash
# Windows
set HEAP=-Xmx4g
jmeter

# Linux/Mac
export HEAP="-Xmx4g"
jmeter
```

### 2. **Usar Listeners Mínimos**

- Solo Summary Report durante pruebas
- Ver Results Tree solo para debugging

### 3. **Optimizar Datos Encriptados**

```bash
# Generar más registros para mejor distribución
npm run jmeter-encrypt -- large-dataset.json encrypted-large.ndjson
```

### 4. **Configurar Server Optimizado**

```typescript
// En server-jmeter.ts
const clusterWorkers = require('os').cpus().length;
```

---

## Ficheros Generados

```
Encriptado/
├── examples/
│   ├── sample-data.json                    # Datos de ejemplo
│   ├── encrypted-sample.ndjson            # Salida NDJSON
│   ├── encrypted-sample.csv               # Salida CSV
│   ├── server-jmeter.ts                   # Servidor de demostración
│   └── jmeter-guide.ts                    # Esta documentación
├── my-test-plan.jmx                       # Plan JMeter (creado por ti)
└── results-load-test.csv                  # Resultados (exportados)
```

---

## Checklist Antes de Ejecutar Pruebas

- [ ] Claves generadas (`npm run generate-keys`)
- [ ] Archivo JSON de entrada creado (`requests.json`)
- [ ] Datos encriptados (`npm run jmeter-encrypt`)
- [ ] Servidor corriendo (`ts-node examples/server-jmeter.ts`)
- [ ] Plan de JMeter configurado
- [ ] CSV Data Set Config apunta al archivo correcto
- [ ] Variables nombradas correctamente (`id,encryptedContent,timestamp`)
- [ ] HTTP Request apunta a `localhost:3000/api/secure/process`
- [ ] Assertions configuradas
- [ ] Listeners agregados

---

## Recursos Útiles

- **JMeter Docs:** https://jmeter.apache.org/usermanual/
- **CSV Dataset Config:** https://jmeter.apache.org/usermanual/component_reference.html#CSV_Data_Set_Config
- **Cálculo de Carga:** https://jmeter.apache.org/usermanual/best-practices.html

---

**¿Preguntas? Consulta el archivo [README.md](../README.md) o [QUICKSTART.md](../QUICKSTART.md)**
