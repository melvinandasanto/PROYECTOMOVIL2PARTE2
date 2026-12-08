const LIMITE_ARCHIVO = 10 * 1024 * 1024;
const FORMATOS_ARCHIVO = 'JPG, JPEG, PNG, WebP, GIF, PDF, DOC, DOCX, XLSX, PPTX, TXT y CSV';

const formato = (tipo, extension, carpeta = 'documentos', alias = []) => ({ tipo, extension, carpeta, alias });
const jpeg = formato('image/jpeg', 'jpg', 'imagenes', ['image/jpg', 'image/pjpeg']);
const formatos = {
    jpg: jpeg, jpeg,
    png: formato('image/png', 'png', 'imagenes'),
    webp: formato('image/webp', 'webp', 'imagenes'),
    gif: formato('image/gif', 'gif', 'imagenes'),
    pdf: formato('application/pdf', 'pdf', 'pdf', ['application/x-pdf']),
    doc: formato('application/msword', 'doc', 'documentos', ['application/vnd.ms-word', 'application/x-ole-storage']),
    docx: formato('application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'docx', 'documentos', ['application/zip']),
    xlsx: formato('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'xlsx', 'documentos', ['application/zip']),
    pptx: formato('application/vnd.openxmlformats-officedocument.presentationml.presentation', 'pptx', 'documentos', ['application/zip']),
    txt: formato('text/plain', 'txt'),
    csv: formato('text/csv', 'csv', 'documentos', ['application/csv', 'application/vnd.ms-excel', 'text/plain']),
};

const partesOffice = { docx: 'word/document.xml', xlsx: 'xl/workbook.xml', pptx: 'ppt/presentation.xml' };

function contienePartesOffice(buffer, parte) {
    if (buffer.length < 22) return false;
    const minimo = Math.max(0, buffer.length - 22 - 65535);
    let fin = buffer.length - 22;
    while (fin >= minimo && (buffer.readUInt32LE(fin) !== 0x06054b50 ||
        fin + 22 + buffer.readUInt16LE(fin + 20) !== buffer.length)) fin--;
    if (fin < minimo || buffer.readUInt32LE(fin + 4) !== 0) return false;
    const cantidad = buffer.readUInt16LE(fin + 10);
    let cursor = buffer.readUInt32LE(fin + 16);
    if (!cantidad || cantidad !== buffer.readUInt16LE(fin + 8) || cursor + buffer.readUInt32LE(fin + 12) !== fin) return false;
    const buscadas = new Set(['[Content_Types].xml', '_rels/.rels', parte]);
    for (let indice = 0; indice < cantidad; indice++) {
        if (cursor + 46 > fin || buffer.readUInt32LE(cursor) !== 0x02014b50) return false;
        const longitud = buffer.readUInt16LE(cursor + 28);
        const siguiente = cursor + 46 + longitud + buffer.readUInt16LE(cursor + 30) + buffer.readUInt16LE(cursor + 32);
        if (!longitud || siguiente > fin || (buffer.readUInt16LE(cursor + 8) & 1)) return false;
        const nombre = buffer.toString('utf8', cursor + 46, cursor + 46 + longitud);
        const local = buffer.readUInt32LE(cursor + 42);
        if (local + 30 > fin || buffer.readUInt32LE(local) !== 0x04034b50) return false;
        const datos = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28);
        if (datos + buffer.readUInt32LE(cursor + 20) > fin || /(^|\/)vbaProject\.bin$/i.test(nombre)) return false;
        buscadas.delete(nombre);
        cursor = siguiente;
    }
    return cursor === fin && buscadas.size === 0;
}

function esWordBinario(buffer) {
    if (buffer.length < 512 || !buffer.subarray(0, 8).equals(Buffer.from('d0cf11e0a1b11ae1', 'hex'))) return false;
    const potencia = buffer.readUInt16LE(30);
    if (buffer.readUInt16LE(28) !== 0xfffe || ![9, 12].includes(potencia)) return false;
    const tamano = 2 ** potencia;
    const maximo = Math.floor(buffer.length / tamano) - 1;
    const sector = (id) => id < maximo ? buffer.subarray((id + 1) * tamano, (id + 2) * tamano) : null;
    const bancos = [];
    const cantidadFAT = buffer.readUInt32LE(44);
    const cantidadDIFAT = buffer.readUInt32LE(72);
    if (!cantidadFAT || cantidadFAT > maximo || cantidadDIFAT > maximo) return false;
    for (let indice = 0; indice < 109 && bancos.length < cantidadFAT; indice++) {
        const id = buffer.readUInt32LE(76 + indice * 4);
        if (id < maximo) bancos.push(id);
    }
    let difat = buffer.readUInt32LE(68);
    for (let indice = 0; indice < cantidadDIFAT && bancos.length < cantidadFAT; indice++) {
        const bloque = sector(difat);
        if (!bloque) return false;
        for (let offset = 0; offset < tamano - 4 && bancos.length < cantidadFAT; offset += 4) {
            const id = bloque.readUInt32LE(offset);
            if (id < maximo) bancos.push(id);
        }
        difat = bloque.readUInt32LE(tamano - 4);
    }
    if (bancos.length !== cantidadFAT) return false;
    const vistos = new Set();
    let directorio = buffer.readUInt32LE(48);
    while (directorio < maximo && !vistos.has(directorio)) {
        vistos.add(directorio);
        const bloque = sector(directorio);
        for (let offset = 0; offset < tamano; offset += 128) {
            const longitud = bloque.readUInt16LE(offset + 64);
            if (bloque[offset + 66] === 2 && longitud === 26 &&
                bloque.toString('utf16le', offset, offset + longitud - 2) === 'WordDocument') return true;
        }
        const banco = sector(bancos[Math.floor(directorio * 4 / tamano)]);
        if (!banco) return false;
        directorio = banco.readUInt32LE(directorio * 4 % tamano);
    }
    return false;
}

function textoValido(buffer) {
    try {
        const texto = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
        return Boolean(texto.trim()) && !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(texto);
    } catch {
        return false;
    }
}

function identificarFormato(buffer, nombre, mime) {
    const extension = nombre.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1];
    const info = Object.hasOwn(formatos, extension) ? formatos[extension] : null;
    if (!buffer.length || !info || !(mime === info.tipo || info.alias.includes(mime) ||
        ['application/octet-stream', 'binary/octet-stream', ''].includes(mime))) return null;
    const tipo = info.extension;
    const prefijo = (hex) => buffer.subarray(0, hex.length / 2).equals(Buffer.from(hex, 'hex'));
    const ascii = (inicio, longitud) => buffer.toString('ascii', inicio, inicio + longitud);
    let valido = false;
    if (tipo === 'jpg') valido = prefijo('ffd8ff');
    if (tipo === 'png') valido = prefijo('89504e470d0a1a0a');
    if (tipo === 'pdf') valido = ascii(0, 5) === '%PDF-';
    if (tipo === 'gif') valido = ['GIF87a', 'GIF89a'].includes(ascii(0, 6)) && buffer.length >= 13;
    if (tipo === 'webp') valido = buffer.length >= 20 && ascii(0, 4) === 'RIFF' &&
        buffer.readUInt32LE(4) + 8 === buffer.length && ascii(8, 4) === 'WEBP' &&
        ['VP8 ', 'VP8L', 'VP8X'].includes(ascii(12, 4));
    if (tipo === 'doc') valido = esWordBinario(buffer);
    if (Object.hasOwn(partesOffice, tipo)) valido = contienePartesOffice(buffer, partesOffice[tipo]);
    if (tipo === 'txt' || tipo === 'csv') valido = textoValido(buffer);
    return valido ? info : null;
}

function formatoGuardado(tipo, extension) {
    const info = Object.hasOwn(formatos, extension) ? formatos[extension] : null;
    return info?.tipo === tipo ? info : null;
}

module.exports = { LIMITE_ARCHIVO, FORMATOS_ARCHIVO, identificarFormato, formatoGuardado };
