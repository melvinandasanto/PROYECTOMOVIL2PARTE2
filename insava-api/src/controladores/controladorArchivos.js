const Archivo = require('../modelos/archivo');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const { LIMITE_ARCHIVO, FORMATOS_ARCHIVO, identificarFormato, formatoGuardado } = require('../utilerias/formatosArchivo');

// Carpeta donde se almacenarán los archivos
const carpetaArchivos = path.join(
    process.cwd(),
    'public',
    'archivos'
);

// Comprobar el ID
const validarId = (id) => {
    return /^[1-9]\d*$/.test(String(id)) &&
        Number.isSafeInteger(Number(id));
};

// Obtener la ubicación de un archivo registrado
const obtenerRutaFisica = (archivo) => {
    const nombre = archivo.NombreArchivo;

    const extension = nombre.match(/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.([a-z0-9]+)$/)?.[1];
    const formato = formatoGuardado(archivo.TipoArchivo, extension);
    if (!formato) {
        throw new Error('Nombre de archivo almacenado no válido');
    }
    return path.join(carpetaArchivos, formato.carpeta, nombre);
};

// Subir archivo
const subirArchivo = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            mensaje: 'Selecciona un archivo para subir.'
        });
    }

    if (req.file.size > LIMITE_ARCHIVO) {
        return res.status(413).json({ mensaje: 'El archivo supera el tamaño máximo de 10 MB.' });
    }
    const nombreOriginal = req.file.originalname.trim();
    if (!nombreOriginal || [...nombreOriginal].length > 255 || /[\r\n\0]/.test(nombreOriginal)) {
        return res.status(400).json({ mensaje: 'Usa un nombre de archivo válido de hasta 255 caracteres.' });
    }
    if (!req.file.size) return res.status(400).json({ mensaje: 'El archivo está vacío.' });
    const formato = identificarFormato(req.file.buffer, nombreOriginal, req.file.mimetype);

    if (!formato) {
        return res.status(400).json({
            mensaje: 'El contenido no coincide con un formato permitido: ' + FORMATOS_ARCHIVO + '.'
        });
    }

    const nombreArchivo = crypto.randomUUID() + '.' + formato.extension;
    const rutaRelativa = path.posix.join(
        'public',
        'archivos',
        formato.carpeta,
        nombreArchivo
    );

    const rutaFisica = path.join(
        carpetaArchivos,
        formato.carpeta,
        nombreArchivo
    );

    let archivoGuardado = false;

    try {
        await fs.mkdir(path.dirname(rutaFisica), {
            recursive: true
        });

        await fs.writeFile(rutaFisica, req.file.buffer, {
            flag: 'wx'
        });

        archivoGuardado = true;

        const archivo = await Archivo.create({
            NombreOriginal: nombreOriginal,
            NombreArchivo: nombreArchivo,
            TipoArchivo: formato.tipo,
            RutaArchivo: rutaRelativa,
            Tamano: req.file.size,
            Activo: true
        });

        res.status(201).json({
            mensaje: 'Archivo subido correctamente',
            archivo
        });
    } catch (error) {
        if (archivoGuardado) {
            await fs.unlink(rutaFisica).catch(console.error);
        }

        console.error('Error al subir archivo:', error);

        res.status(500).json({
            mensaje: 'Error al guardar el archivo'
        });
    }
};

// Listar archivos activos
const listarArchivos = async (req, res) => {
    try {
        const archivos = await Archivo.findAll({
            where: { Activo: true }
        });

        res.status(200).json(archivos);
    } catch (error) {
        console.error('Error al listar archivos:', error);

        res.status(500).json({
            mensaje: 'Error al obtener los archivos'
        });
    }
};

// Buscar archivo por ID
const obtenerArchivoPorId = async (req, res) => {
    if (!validarId(req.params.id)) {
        return res.status(400).json({
            mensaje: 'El ID debe ser un entero positivo'
        });
    }

    try {
        const archivo = await Archivo.findOne({
            where: {
                IDArchivo: req.params.id,
                Activo: true
            }
        });

        if (!archivo) {
            return res.status(404).json({
                mensaje: 'Archivo no encontrado'
            });
        }

        res.status(200).json(archivo);
    } catch (error) {
        console.error('Error al buscar archivo:', error);

        res.status(500).json({
            mensaje: 'Error al consultar el archivo'
        });
    }
};

// Descargar archivo
const descargarArchivo = async (req, res) => {
    if (!validarId(req.params.id)) {
        return res.status(400).json({
            mensaje: 'El ID debe ser un entero positivo'
        });
    }

    try {
        const archivo = await Archivo.findOne({
            where: {
                IDArchivo: req.params.id,
                Activo: true
            }
        });

        if (!archivo) {
            return res.status(404).json({
                mensaje: 'Archivo no encontrado'
            });
        }

        const rutaFisica = obtenerRutaFisica(archivo);

        await fs.access(rutaFisica);

        res.download(rutaFisica, archivo.NombreOriginal, {
            headers: { 'Content-Type': archivo.TipoArchivo, 'X-Content-Type-Options': 'nosniff' }
        }, (error) => {
            if (error) {
                console.error('Error al descargar archivo:', error);

                if (!res.headersSent) {
                    res.status(500).json({
                        mensaje: 'No se pudo descargar el archivo'
                    });
                }
            }
        });
    } catch (error) {
        console.error('Error al localizar archivo:', error);

        res.status(500).json({
            mensaje: 'Error al localizar el archivo'
        });
    }
};

// Eliminación lógica
const actualizarArchivo = async (req, res, next) => {
    try {
        const archivo = await Archivo.findOne({ where: { IDArchivo: req.params.id, Activo: true } });
        if (!archivo) return res.status(404).json({ mensaje: 'Archivo no encontrado' });
        await archivo.update({ NombreOriginal: req.body.NombreOriginal.trim() });
        return res.json(archivo);
    } catch (error) { return next(error); }
};

const eliminarArchivo = async (req, res) => {
    if (!validarId(req.params.id)) {
        return res.status(400).json({
            mensaje: 'El ID debe ser un entero positivo'
        });
    }

    try {
        const archivo = await Archivo.findOne({
            where: {
                IDArchivo: req.params.id,
                Activo: true
            }
        });

        if (!archivo) {
            return res.status(404).json({
                mensaje: 'Archivo no encontrado'
            });
        }

        await archivo.update({ Activo: false });

        res.status(200).json({
            mensaje: 'Archivo desactivado correctamente'
        });
    } catch (error) {
        console.error('Error al desactivar archivo:', error);

        res.status(500).json({
            mensaje: 'Error al desactivar el archivo'
        });
    }
};

module.exports = {
    subirArchivo,
    listarArchivos,
    obtenerArchivoPorId,
    descargarArchivo,
    actualizarArchivo,
    eliminarArchivo
};
