import { create } from 'axios';

const BASE_URL = 'http://192.168.1.26:3000';

export function urlApi() {
  const direccion = BASE_URL.trim().replace(/\/+$/, '');
  if (!/^https?:\/\/[^/?#@\s\\]+(?:\/[^?#\s\\]*)?$/i.test(direccion)) return null;

  try {
    const url = new URL(direccion);
    const local = /^(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/i.test(url.hostname);
    if (!url.hostname || (url.protocol !== 'https:' && !(__DEV__ && local && url.protocol === 'http:'))) return null;
    return direccion.endsWith('/api/v1') ? direccion : direccion + '/api/v1';
  } catch {
    return null;
  }
}

export const apiCliente = create({
  baseURL: urlApi() ?? undefined,
  timeout: 10000,
  maxRedirects: 0,
  allowAbsoluteUrls: false,
  headers: { Accept: 'application/json' },
  validateStatus: () => true,
});

export class ErrorApi extends Error {
  constructor(mensaje, estado) {
    super(mensaje);
    this.estado = estado;
  }
}

export async function solicitar(ruta, { metodo = 'GET', datos = undefined, accessToken = undefined, signal = undefined } = {}) {
  if (!apiCliente.defaults.baseURL) throw new ErrorApi('Configura una dirección de la API de INSAVA válida.');
  if (!/^\/[a-z]/.test(ruta)) throw new ErrorApi('Ruta de INSAVA inválida.');

  let respuesta;
  try {
    respuesta = await apiCliente.request({
      url: ruta, method: metodo, data: datos, signal,
      headers: accessToken ? { Authorization: 'Bearer ' + accessToken } : undefined,
    });
  } catch (error) {
    if (signal?.aborted) throw new ErrorApi('Solicitud cancelada.');
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      const mensaje = metodo === 'GET'
        ? 'La API tardó demasiado. Vuelve a intentar.'
        : 'No se recibió confirmación. Si estabas guardando, consulta el listado antes de repetir el envío.';
      throw new ErrorApi(mensaje);
    }
    const mensaje = metodo === 'GET'
      ? 'No se pudo conectar con INSAVA. Comprueba la dirección y la red.'
      : 'No se recibió respuesta de INSAVA. Comprueba la dirección y la red. Si estabas guardando, revisa el listado antes de repetir.';
    throw new ErrorApi(mensaje);
  }

  const { status, data, headers } = respuesta;
  const tipo = headers['content-type'];
  const contenido = typeof tipo === 'string' && tipo.includes('application/json') ? data : null;
  if (status < 200 || status >= 300) {
    const validaciones = Array.isArray(contenido?.errores) ? contenido.errores.map((error) => {
      const campo = error.campo ?? error.path;
      const mensaje = error.mensaje ?? error.msg;
      return campo && mensaje ? campo + ' · ' + mensaje : mensaje;
    }).filter(Boolean).join('\n') : '';
    throw new ErrorApi(
      validaciones || contenido?.mensaje || contenido?.error || 'La API respondió con código ' + status + '.',
      status
    );
  }
  if (!contenido || typeof contenido !== 'object') {
    throw new ErrorApi('La dirección respondió, pero no entregó datos de INSAVA.');
  }
  return contenido;
}

export async function solicitarBinario(ruta, { accessToken = undefined, signal = undefined } = {}) {
  if (!apiCliente.defaults.baseURL) throw new ErrorApi('Configura una dirección de la API de INSAVA válida.');
  if (!/^\/[a-z]/.test(ruta)) throw new ErrorApi('Ruta de INSAVA inválida.');

  let respuesta;
  try {
    respuesta = await apiCliente.request({
      url: ruta, method: 'GET', responseType: 'arraybuffer', signal,
      headers: accessToken ? { Authorization: 'Bearer ' + accessToken } : undefined,
    });
  } catch (error) {
    if (signal?.aborted) throw new ErrorApi('Solicitud cancelada.');
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      throw new ErrorApi('La descarga tardó demasiado. Vuelve a intentar.');
    }
    throw new ErrorApi('No se pudo descargar el archivo. Comprueba la dirección y la red.');
  }

  const { status, data } = respuesta;
  if (status < 200 || status >= 300) {
    throw new ErrorApi('La API no pudo descargar el archivo (código ' + status + ').', status);
  }
  if (data instanceof ArrayBuffer) return new Uint8Array(data);
  if (ArrayBuffer.isView(data)) {
    return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  }
  throw new ErrorApi('La API respondió con un archivo en un formato inesperado.');
}
