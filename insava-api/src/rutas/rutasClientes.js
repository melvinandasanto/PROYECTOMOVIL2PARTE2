

const { Router } = require('express');
const { body } = require('express-validator');
const controladorClientes = require('../controladores/controladorClientes');
const { idPositivo, cuerpoNoVacio, filtrosListado, validarSolicitud } = require('../configuraciones/validarSolicitud');

const router = Router();
const textoRequerido = (campo, maximo, crear) => body(campo)[crear ? 'exists' : 'optional']()
    .isString().trim().notEmpty().isLength({ max: maximo });
const validarCampos = (crear) => [
    textoRequerido('NumeroIdentidad', 50, crear),
    textoRequerido('PrimerNombre', 50, crear),
    textoRequerido('PrimerApellido', 50, crear),
    textoRequerido('NumTel', 15, crear),
    body('SegundoNombre').optional({ values: 'null' }).isString().isLength({ max: 50 }),
    body('SegundoApellido').optional({ values: 'null' }).isString().isLength({ max: 50 }),
    body('Correo').optional({ values: 'null' }).if(valor => valor !== '').isEmail().isLength({ max: 150 }),
    body('Activo').optional().custom(valor => typeof valor === 'boolean').withMessage('Activo debe ser true o false sin comillas')
];

/**
 * @swagger
 * /api/v1/clientes:
 *   get:
 *     tags:
 *       - Clientes
 *     summary: Listar clientes
 *     parameters:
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
 *                 $ref: '#/components/schemas/Cliente'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.get('/', filtrosListado, validarSolicitud, controladorClientes.listarClientes);
/**
 * @swagger
 * /api/v1/clientes/{id}:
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
 * /api/v1/clientes/{id}:
 *   get:
 *     tags:
 *       - Clientes
 *     summary: Obtener clientes por ID
 *     responses:
 *       '200':
 *         description: Recurso obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Cliente'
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

router.get('/:id', idPositivo, validarSolicitud, controladorClientes.obtenerCliente);
/**
 * @swagger
 * /api/v1/clientes:
 *   post:
 *     tags:
 *       - Clientes
 *     summary: Crear clientes
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Cliente'
 *     responses:
 *       '201':
 *         description: Recurso creado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Cliente'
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

router.post('/', cuerpoNoVacio, validarCampos(true), validarSolicitud, controladorClientes.crearCliente);
/**
 * @swagger
 * /api/v1/clientes/{id}:
 *   put:
 *     tags:
 *       - Clientes
 *     summary: Actualizar clientes
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Cliente'
 *     responses:
 *       '200':
 *         description: Recurso actualizado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Cliente'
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

router.put('/:id', idPositivo, cuerpoNoVacio, validarCampos(false), validarSolicitud, controladorClientes.actualizarCliente);
/**
 * @swagger
 * /api/v1/clientes/{id}:
 *   delete:
 *     tags:
 *       - Clientes
 *     summary: Eliminar clientes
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

router.delete('/:id', idPositivo, validarSolicitud, controladorClientes.eliminarCliente);

/**
 * @swagger
 * components:
 *   schemas:
 *     Cliente:
 *       type: object
 *       properties:
 *         IDCliente:
 *           type: integer
 *           readOnly: true
 *         NumeroIdentidad:
 *           type: string
 *           maxLength: 50
 *         PrimerNombre:
 *           type: string
 *           maxLength: 50
 *         SegundoNombre:
 *           type: string
 *           maxLength: 50
 *           nullable: true
 *         PrimerApellido:
 *           type: string
 *           maxLength: 50
 *         SegundoApellido:
 *           type: string
 *           maxLength: 50
 *           nullable: true
 *         NumTel:
 *           type: string
 *           maxLength: 15
 *         Correo:
 *           type: string
 *           format: email
 *           maxLength: 150
 *           nullable: true
 *         Activo:
 *           type: boolean
 *           default: true
 *           example: true
 *       required:
 *         - NumeroIdentidad
 *         - PrimerNombre
 *         - PrimerApellido
 *         - NumTel
 */

module.exports = router;
