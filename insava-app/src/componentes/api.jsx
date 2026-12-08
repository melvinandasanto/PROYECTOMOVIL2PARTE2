import { create } from 'axios';
import { UploadType } from 'expo-file-system';

const BASE_URL = 'http://192.168.1.147:3000';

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
  constructor(mensaje, estado, campos = {}) {
    super(mensaje);
    this.estado = estado;
    this.campos = campos;
  }
}

function errorRespuesta(estado, contenido) {
  const campos = {};
  const generales = [];
  if (Array.isArray(contenido?.errores)) {
    for (const error of contenido.errores) {
      const campo = error.campo ?? error.path;
      const detalle = error.mensaje ?? error.msg;
      const mensaje = typeof detalle === 'string' && detalle !== 'Invalid value'
        ? detalle : 'Revisa el valor ingresado.';
      if (campo && typeof campo === 'string') campos[campo] = mensaje;
      else generales.push(mensaje);
    }
  }
  if (Array.isArray(contenido?.campos)) {
    for (const campo of contenido.campos) {
      if (typeof campo === 'string') campos[campo] ??= 'Revisa el valor ingresado.';
    }
  }
  const mensajes = {
    400: 'Revisa los datos ingresados.',
    401: 'No se pudo autenticar la solicitud.',
    403: 'Tu cuenta no tiene permiso para realizar esta acción.',
    404: 'El registro solicitado no está disponible.',
    409: 'Hay un conflicto con los datos actuales. Actualiza el listado e inténtalo de nuevo.',
    413: 'El archivo supera el tamaño máximo de 10 MB.',
    429: 'Hiciste demasiados intentos. Espera unos minutos e inténtalo nuevamente.',
  };
  const mensaje = contenido?.mensaje || contenido?.error || generales[0] ||
    mensajes[estado] || (estado >= 500 ? 'INSAVA no pudo completar la solicitud. Inténtalo más tarde.' : 'La API respondió con código ' + estado + '.');
  return new ErrorApi(mensaje, estado, campos);
}

async function subirAdjunto(ruta, archivo, accessToken, tipoArchivo) {
  const controlador = new AbortController();
  const limite = setTimeout(() => controlador.abort(), 60000);
  let tarea;
  try {
    tarea = archivo.createUploadTask(apiCliente.defaults.baseURL + ruta, {
      httpMethod: 'POST',
      uploadType: UploadType.MULTIPART,
      fieldName: 'archivo',
      mimeType: tipoArchivo,
      headers: { Accept: 'application/json', Authorization: 'Bearer ' + accessToken },
      signal: controlador.signal,
    });
    const respuesta = await tarea.uploadAsync();
    let contenido = null;
    if (respuesta.body?.trimStart().startsWith('{')) {
      try {
        contenido = JSON.parse(respuesta.body);
      } catch {
        contenido = null;
      }
    }
    if (respuesta.status < 200 || respuesta.status >= 300) throw errorRespuesta(respuesta.status, contenido);
    if (!contenido || typeof contenido !== 'object') {
      throw new ErrorApi('INSAVA no devolvió la confirmación de la carga. Actualiza el listado antes de repetirla.');
    }
    return contenido;
  } catch (error) {
    if (error instanceof ErrorApi) throw error;
    if (controlador.signal.aborted) {
      throw new ErrorApi('INSAVA tardó demasiado en confirmar la carga. Actualiza el listado antes de repetirla.');
    }
    if (/file.?not.?found|no such file|permission|denied|read|openinputstream|inaccessible/i.test(error.message ?? '')) {
      throw new ErrorApi('Android no pudo abrir ese archivo. Guárdalo en Descargas y selecciona esa copia.');
    }
    throw new ErrorApi('No se pudo completar el envío del archivo. Actualiza el listado antes de repetirlo.');
  } finally {
    clearTimeout(limite);
    if (tarea) tarea.release();
  }
}

export async function solicitar(ruta, { metodo = 'GET', datos = undefined, accessToken = undefined, signal = undefined, adjuntoMovil = false, tipoArchivo = undefined } = {}) {
  if (!apiCliente.defaults.baseURL) throw new ErrorApi('Configura una dirección de la API de INSAVA válida.');
  if (!/^\/[a-z]/.test(ruta)) throw new ErrorApi('Ruta de INSAVA inválida.');
  if (adjuntoMovil && metodo === 'POST' && ruta === '/archivos') {
    if (!accessToken) throw new ErrorApi('Inicia sesión para cargar un archivo.', 401);
    return subirAdjunto(ruta, datos, accessToken, tipoArchivo);
  }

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
    throw errorRespuesta(status, contenido);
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
    throw errorRespuesta(status, null);
  }
  if (data instanceof ArrayBuffer) return new Uint8Array(data);
  if (ArrayBuffer.isView(data)) {
    return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  }
  throw new ErrorApi('La API respondió con un archivo en un formato inesperado.');
}
