/**
 * Interfaz para datos encriptados
 */
export interface EncryptedData {
  encryptedContent: string; // Contenido encriptado en Base64
  timestamp: string; // ISO timestamp
  version: string; // Versión del formato
}

/**
 * Interfaz para datos desencriptados
 */
export interface DecryptedData {
  content: any; // Contenido original (puede ser JSON)
  timestamp: string;
  version: string;
}

/**
 * Convierte un objeto JSON a una trama encriptada
 */
export function createEncryptedFrame(content: any): string {
  const encryptedData: EncryptedData = {
    encryptedContent: '', // Se llenará durante la encriptación
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  };

  // Convertir el contenido a JSON string
  const jsonContent = JSON.stringify(content);
  return jsonContent;
}

/**
 * Procesa una trama encriptada y retorna los datos
 */
export function parseEncryptedFrame(encryptedFrame: EncryptedData): DecryptedData {
  return {
    content: JSON.parse(encryptedFrame.encryptedContent),
    timestamp: encryptedFrame.timestamp,
    version: encryptedFrame.version
  };
}
