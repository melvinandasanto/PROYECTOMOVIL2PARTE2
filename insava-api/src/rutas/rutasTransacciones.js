

const { Router } = require('express');
const { body } = require('express-validator');
const controladorTransacciones = require('../controladores/controladorTransacciones');
const Transaccion = require('../modelos/transaccion');
const Cliente = require('../modelos/cliente');
const TipoTransaccion = require('../modelos/tipoTransaccion');
const MetodoPago = require('../modelos/metodoPago');
const { idPositivo, cuerpoNoVacio, filtrosListado, validarSolicitud, referenciaExistente, decimalDosLugares } = require('../configuraciones/validarSolicitud');

const router = Router();
const validarCampos = (crear) => [
    body('IDCliente')[crear ? 'exists' : 'optional']().isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
        .bail().custom(referenciaExistente(Cliente)).withMessage('El cliente indicado no existe'),
    body('IDTipoTransaccion')[crear ? 'exists' : 'optional']().isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
        .bail().custom(referenciaExistente(TipoTransaccion)).withMessage('El tipo de transacción indicado no existe'),
    body('IDMetodoPago').optional({ values: 'null' }).isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
        .bail().custom(referenciaExistente(MetodoPago)).withMessage('El método de pago indicado no existe'),
    body('FechaEntrada').optional().isISO8601(),
    body('FechaCreacion').optional().isISO8601(),
    body('FechaSalida').optional({ values: 'null' }).isISO8601(),
    body('Estado').optional().isIn(Transaccion.rawAttributes.Estado.values),
    body('Total').optional().isFloat({ min: 0 }).bail().custom(decimalDosLugares(10)),
    body('Activo').optional().custom(valor => typeof valor === 'boolean').withMessage('Activo debe ser true o false sin comillas')
];

/**
 * @swagger
 * /api/v1/transacciones:
 *   get:
 *     tags:
 *       - Transacciones
 *     summary: Listar transacciones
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
 *                 $ref: '#/components/schemas/Transaccion'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.get('/', filtrosListado, validarSolicitud, controladorTransacciones.listarTransacciones);
/**
 * @swagger
 * /api/v1/transacciones/{id}:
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
 * /api/v1/transacciones/{id}:
 *   get:
 *     tags:
 *       - Transacciones
 *     summary: Obtener transacciones por ID
 *     responses:
 *       '200':
 *         description: Recurso obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Transaccion'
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

router.get('/:id', idPositivo, validarSolicitud, controladorTransacciones.obtenerTransaccion);
/**
 * @swagger
 * /api/v1/transacciones:
 *   post:
 *     tags:
 *       - Transacciones
 *     summary: Crear transacciones
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Transaccion'
 *     responses:
 *       '201':
 *         description: Recurso creado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Transaccion'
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

router.post('/', cuerpoNoVacio, validarCampos(true), validarSolicitud, controladorTransacciones.crearTransaccion);
/**
 * @swagger
 * /api/v1/transacciones/{id}:
 *   put:
 *     tags:
 *       - Transacciones
 *     summary: Actualizar transacciones
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Transaccion'
 *     responses:
 *       '200':
 *         description: Recurso actualizado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Transaccion'
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Recurso no encontrado
 *       '409':
 *         description: La transacción tiene operaciones vinculadas
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.put('/:id', idPositivo, cuerpoNoVacio, validarCampos(false), validarSolicitud, controladorTransacciones.actualizarTransaccion);
/**
 * @swagger
 * /api/v1/transacciones/{id}:
 *   delete:
 *     tags:
 *       - Transacciones
 *     summary: Eliminar transacciones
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
 *       '409':
 *         description: La transacción tiene operaciones vinculadas
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.delete('/:id', idPositivo, validarSolicitud, controladorTransacciones.eliminarTransaccion);

/**
 * @swagger
 * components:
 *   schemas:
 *     Transaccion:
 *       type: object
 *       properties:
 *         IDTransaccion:
 *           type: integer
 *           readOnly: true
 *         IDCliente:
 *           type: integer
 *         FechaEntrada:
 *           type: string
 *           format: date-time
 *         FechaCreacion:
 *           type: string
 *           format: date-time
 *         FechaSalida:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         IDMetodoPago:
 *           type: integer
 *           nullable: true
 *         IDTipoTransaccion:
 *           type: integer
 *         IDUsuario:
 *           type: integer
 *           nullable: true
 *         Estado:
 *           type: string
 *           enum:
 *             - Pendiente
 *             - Confirmada
 *             - Completada
 *             - Cancelada
 *         Total:
 *           type: number
 *           format: double
 *         Activo:
 *           type: boolean
 *           default: true
 *           example: true
 *       required:
 *         - IDCliente
 *         - IDTipoTransaccion
 */

module.exports = router;
