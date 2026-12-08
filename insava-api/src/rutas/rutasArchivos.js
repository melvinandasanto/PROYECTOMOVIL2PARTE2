const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const controladorArchivos = require('../controladores/controladorArchivos');
const subirArchivo = require('../configuraciones/archivos');
const { validarAutenticacion, permitirRoles, soloConsultaOAdministrador } = require('../configuraciones/passport');
const { idPositivo, cuerpoNoVacio, validarSolicitud } = require('../configuraciones/validarSolicitud');

// Todas las rutas requieren iniciar sesión
router.use(validarAutenticacion);
router.use(soloConsultaOAdministrador);

// Listar archivos activos
/**
 * @swagger
 * /api/v1/archivos:
 *   get:
 *     tags:
 *       - Archivos
 *     summary: Listar imágenes y PDF activos
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Archivos obtenidos correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Archivo'
 *       '401':
 *         description: No autenticado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.get('/', controladorArchivos.listarArchivos);

// Consultar archivo por ID
/**
 * @swagger
 * /api/v1/archivos/{id}:
 *   parameters:
 *     - name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: integer
 *       description: Identificador del recurso
 */

/**
 * @swagger
 * /api/v1/archivos/{id}:
 *   get:
 *     tags:
 *       - Archivos
 *     summary: Obtener información de un archivo activo
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Archivo encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Archivo'
 *       '400':
 *         description: ID inválido
 *       '401':
 *         description: No autenticado
 *       '404':
 *         description: Archivo no encontrado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.get('/:id', idPositivo, validarSolicitud, controladorArchivos.obtenerArchivoPorId);

// Descargar archivo
/**
 * @swagger
 * /api/v1/archivos/{id}/descargar:
 *   parameters:
 *     - name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: integer
 *       description: Identificador del recurso
 */

/**
 * @swagger
 * /api/v1/archivos/{id}/descargar:
 *   get:
 *     tags:
 *       - Archivos
 *     summary: Descargar imagen o PDF
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Archivo descargado correctamente
 *         content:
 *           application/octet-stream:
 *             schema:
 *               type: string
 *               format: binary
 *       '400':
 *         description: ID inválido
 *       '401':
 *         description: No autenticado
 *       '404':
 *         description: Archivo no encontrado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.get('/:id/descargar', idPositivo, validarSolicitud, controladorArchivos.descargarArchivo);

// Subir una imagen o PDF
/**
 * @swagger
 * /api/v1/archivos:
 *   post:
 *     tags:
 *       - Archivos
 *     summary: Subir una imagen JPG, PNG o un PDF
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - archivo
 *             properties:
 *               archivo:
 *                 type: string
 *                 format: binary
 *                 description: JPG, JPEG, PNG, WebP, GIF, PDF, DOC, DOCX, XLSX, PPTX, TXT o CSV. Máximo 10 MB.
 *     responses:
 *       '201':
 *         description: Archivo subido correctamente
 *       '400':
 *         description: Archivo vacío, inválido o de un formato no permitido
 *       '401':
 *         description: No autenticado
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '413':
 *         description: El archivo supera el tamaño máximo de 10 MB
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.post(
    '/',
    subirArchivo.single('archivo'),
    body('archivo').custom((_, { req }) => Boolean(req.file)).withMessage('Selecciona un archivo para subir.'),
    validarSolicitud,
    controladorArchivos.subirArchivo
);

/**
 * @swagger
 * /api/v1/archivos/{id}:
 *   put:
 *     tags: [Archivos]
 *     summary: Cambiar el nombre de descarga de un archivo
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [NombreOriginal]
 *             properties:
 *               NombreOriginal:
 *                 type: string
 *                 maxLength: 255
 *     responses:
 *       '200':
 *         description: Nombre actualizado
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Archivo no encontrado
 */
router.put('/:id', permitirRoles('Administrador'), idPositivo, cuerpoNoVacio,
    body('NombreOriginal').isString().trim().notEmpty().isLength({ max: 255 }),
    body().custom(valor => Object.keys(valor).every(clave => clave === 'NombreOriginal')),
    validarSolicitud, controladorArchivos.actualizarArchivo);

// Eliminar archivo lógicamente
/**
 * @swagger
 * /api/v1/archivos/{id}:
 *   delete:
 *     tags:
 *       - Archivos
 *     summary: Desactivar un archivo mediante eliminación lógica
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Archivo desactivado correctamente
 *       '400':
 *         description: ID inválido
 *       '401':
 *         description: No autenticado
 *       '403':
 *         description: El usuario autenticado no tiene permiso para esta operación
 *       '404':
 *         description: Archivo no encontrado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.delete('/:id', permitirRoles('Administrador'), idPositivo, validarSolicitud, controladorArchivos.eliminarArchivo);

/**
 * @swagger
 * components:
 *   schemas:
 *     Archivo:
 *       type: object
 *       properties:
 *         IDArchivo:
 *           type: integer
 *           readOnly: true
 *         NombreOriginal:
 *           type: string
 *           maxLength: 255
 *         NombreArchivo:
 *           type: string
 *           maxLength: 255
 *           readOnly: true
 *         TipoArchivo:
 *           type: string
 *           enum:
 *             - image/jpeg
 *             - image/png
 *             - image/webp
 *             - image/gif
 *             - application/pdf
 *             - application/msword
 *             - application/vnd.openxmlformats-officedocument.wordprocessingml.document
 *             - application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
 *             - application/vnd.openxmlformats-officedocument.presentationml.presentation
 *             - text/plain
 *             - text/csv
 *         RutaArchivo:
 *           type: string
 *           maxLength: 500
 *           readOnly: true
 *         Tamano:
 *           type: integer
 *           description: Tamaño en bytes
 *         Activo:
 *           type: boolean
 *           default: true
 *           example: true
 */

module.exports = router;
