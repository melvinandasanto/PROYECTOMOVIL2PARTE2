const Archivo = require('../modelos/archivo');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

// Carpeta donde se almacenarán los archivos
const carpetaArchivos = path.join(
    process.cwd(),
    'public',
    'archivos'
);

// Comprobar el formato real del archivo
const identificarTipo = (buffer) => {
    if (
        buffer.length >= 3 &&
        buffer.subarray(0, 3).equals(
            Buffer.from([0xFF, 0xD8, 0xFF])
        )
    ) {
        return { tipo: 'image/jpeg', extension: '.jpg', carpeta: 'imagenes' };
    }

    if (
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(
            Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
        )
    ) {
        return { tipo: 'image/png', extension: '.png', carpeta: 'imagenes' };
    }

    if (
        buffer.length >= 5 &&
        buffer.subarray(0, 5).toString('ascii') === '%PDF-'
    ) {
        return { tipo: 'application/pdf', extension: '.pdf', carpeta: 'pdf' };
    }

    return null;
};

// Comprobar el ID
const validarId = (id) => {
    return /^[1-9]\d*$/.test(String(id)) &&
        Number.isSafeInteger(Number(id));
};

// Obtener la ubicación de un archivo registrado
const obtenerRutaFisica = (archivo) => {
    const nombre = archivo.NombreArchivo;

    if (!/^[a-f0-9-]{36}\.(jpg|png|pdf)$/.test(nombre)) {
        throw new Error('Nombre de archivo almacenado no válido');
    }

    const carpeta = archivo.TipoArchivo === 'application/pdf'
        ? 'pdf'
        : 'imagenes';

    return path.join(carpetaArchivos, carpeta, nombre);
};

// Subir archivo
const subirArchivo = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            mensaje: 'Debe seleccionar una imagen o un PDF'
        });
    }

    const formato = identificarTipo(req.file.buffer);

    if (!formato || formato.tipo !== req.file.mimetype) {
        return res.status(400).json({
            mensaje: 'El archivo no es un JPG, PNG o PDF válido'
        });
    }

    const nombreArchivo = crypto.randomUUID() + formato.extension;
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
            NombreOriginal: req.file.originalname,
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

        res.download(rutaFisica, archivo.NombreOriginal, (error) => {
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
