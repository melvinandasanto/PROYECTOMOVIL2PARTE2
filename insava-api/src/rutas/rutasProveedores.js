

const { Router } = require('express');
const { body } = require('express-validator');
const controladorProveedores = require('../controladores/controladorProveedores');
const { idPositivo, cuerpoNoVacio, filtrosListado, validarSolicitud, telefonoValido } = require('../configuraciones/validarSolicitud');

const router = Router();
const validarCampos = (crear) => [
    body('NombreProveedor')[crear ? 'exists' : 'optional']().isString().trim().notEmpty().isLength({ max: 100 }),
    body('TelefonoProveedor')[crear ? 'exists' : 'optional']().custom(telefonoValido)
        .withMessage('Escribe un teléfono de 8 dígitos, sin espacios ni guiones.'),
    body('Activo').optional().custom(valor => typeof valor === 'boolean').withMessage('Activo debe ser true o false sin comillas')
];

/**
 * @swagger
 * /api/v1/proveedores:
 *   get:
 *     tags:
 *       - Proveedores
 *     summary: Listar proveedores
 *     parameters:
 *       - in: query
 *         name: buscar
 *         required: false
 *         description: Texto a buscar
 *         schema:
 *           type: string
 *           maxLength: 100
 *       - in: query
 *         name: incluirInactivos
 *         required: false
 *         description: Incluir registros inactivos
 *         schema:
 *           type: boolean
 *     responses:
 *       '200':
 *         description: Lista obtenida correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Proveedor'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.get('/', filtrosListado, validarSolicitud, controladorProveedores.listarProveedores);
/**
 * @swagger
 * /api/v1/proveedores/{id}:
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
 * /api/v1/proveedores/{id}:
 *   get:
 *     tags:
 *       - Proveedores
 *     summary: Obtener proveedores por ID
 *     responses:
 *       '200':
 *         description: Recurso obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Proveedor'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '404':
 *         description: Recurso no encontrado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.get('/:id', idPositivo, validarSolicitud, controladorProveedores.obtenerProveedor);
/**
 * @swagger
 * /api/v1/proveedores:
 *   post:
 *     tags:
 *       - Proveedores
 *     summary: Crear proveedores
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Proveedor'
 *     responses:
 *       '201':
 *         description: Recurso creado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Proveedor'
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.post('/', cuerpoNoVacio, validarCampos(true), validarSolicitud, controladorProveedores.crearProveedor);
/**
 * @swagger
 * /api/v1/proveedores/{id}:
 *   put:
 *     tags:
 *       - Proveedores
 *     summary: Actualizar proveedores
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Proveedor'
 *     responses:
 *       '200':
 *         description: Recurso actualizado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Proveedor'
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Recurso no encontrado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.put('/:id', idPositivo, cuerpoNoVacio, validarCampos(false), validarSolicitud, controladorProveedores.actualizarProveedor);
/**
 * @swagger
 * /api/v1/proveedores/{id}:
 *   delete:
 *     tags:
 *       - Proveedores
 *     summary: Eliminar proveedores
 *     responses:
 *       '200':
 *         description: Recurso desactivado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 mensaje:
 *                   type: string
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Recurso no encontrado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.delete('/:id', idPositivo, validarSolicitud, controladorProveedores.eliminarProveedor);

/**
 * @swagger
 * components:
 *   schemas:
 *     Proveedor:
 *       type: object
 *       properties:
 *         IDProveedor:
 *           type: integer
 *           readOnly: true
 *         NombreProveedor:
 *           type: string
 *           maxLength: 100
 *         TelefonoProveedor:
 *           type: string
 *           description: Para altas y cambios, teléfono de 8 dígitos sin separadores
 *         Activo:
 *           type: boolean
 *           default: true
 *           example: true
 *       required:
 *         - NombreProveedor
 *         - TelefonoProveedor
 */

module.exports = router;
