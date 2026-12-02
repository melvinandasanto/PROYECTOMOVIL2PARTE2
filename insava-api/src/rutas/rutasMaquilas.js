

const { Router } = require('express');
const { body } = require('express-validator');
const controladorMaquilas = require('../controladores/controladorMaquilas');
const Maquila = require('../modelos/maquilaSemilla');
const Transaccion = require('../modelos/transaccion');
const TipoOrigen = require('../modelos/tipoOrigenSemilla');
const Producto = require('../modelos/producto');
const { idPositivo, cuerpoNoVacio, filtrosListado, validarSolicitud, referenciaExistente, decimalDosLugares } = require('../configuraciones/validarSolicitud');

const router = Router();
const validarCampos = (crear) => [
    body('IDTransaccion')[crear ? 'exists' : 'optional']().isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
        .bail().custom(referenciaExistente(Transaccion)).withMessage('La transacción indicada no existe'),
    body('IDTipoOrigen')[crear ? 'exists' : 'optional']().isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
        .bail().custom(referenciaExistente(TipoOrigen)).withMessage('El tipo de origen indicado no existe'),
    body('IDProducto').optional({ values: 'null' }).isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
        .bail().custom(referenciaExistente(Producto)).withMessage('El producto indicado no existe'),
    body('CantidadMaquilada')[crear ? 'exists' : 'optional']().isFloat({ gt: 0 }).bail().custom(decimalDosLugares()),
    body('PrecioPorUnidad')[crear ? 'exists' : 'optional']().isFloat({ min: 0 }).bail().custom(decimalDosLugares()),
    body('FechaInicio')[crear ? 'exists' : 'optional']().isISO8601({ strict: true }),
    body('FechaEntrega')[crear ? 'exists' : 'optional']().isISO8601({ strict: true }),
    body('EstadoMaquila').optional().isIn(Maquila.rawAttributes.EstadoMaquila.values),
    body('Activo').optional().custom(valor => typeof valor === 'boolean').withMessage('Activo debe ser true o false sin comillas')
];

/**
 * @swagger
 * /api/v1/maquilas:
 *   get:
 *     tags:
 *       - Maquilas
 *     summary: Listar maquilas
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
 *                 $ref: '#/components/schemas/Maquila'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.get('/', filtrosListado, validarSolicitud, controladorMaquilas.listarMaquilas);
/**
 * @swagger
 * /api/v1/maquilas/{id}:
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
 * /api/v1/maquilas/{id}:
 *   get:
 *     tags:
 *       - Maquilas
 *     summary: Obtener maquilas por ID
 *     responses:
 *       '200':
 *         description: Recurso obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Maquila'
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

router.get('/:id', idPositivo, validarSolicitud, controladorMaquilas.obtenerMaquila);
/**
 * @swagger
 * /api/v1/maquilas:
 *   post:
 *     tags:
 *       - Maquilas
 *     summary: Crear maquilas
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Maquila'
 *     responses:
 *       '201':
 *         description: Recurso creado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Maquila'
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

router.post('/', cuerpoNoVacio, validarCampos(true), validarSolicitud, controladorMaquilas.crearMaquila);
/**
 * @swagger
 * /api/v1/maquilas/{id}:
 *   put:
 *     tags:
 *       - Maquilas
 *     summary: Actualizar maquilas
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Maquila'
 *     responses:
 *       '200':
 *         description: Recurso actualizado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Maquila'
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

router.put('/:id', idPositivo, cuerpoNoVacio, validarCampos(false), validarSolicitud, controladorMaquilas.actualizarMaquila);
/**
 * @swagger
 * /api/v1/maquilas/{id}:
 *   delete:
 *     tags:
 *       - Maquilas
 *     summary: Eliminar maquilas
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

router.delete('/:id', idPositivo, validarSolicitud, controladorMaquilas.eliminarMaquila);

/**
 * @swagger
 * components:
 *   schemas:
 *     Maquila:
 *       type: object
 *       properties:
 *         IDMaquila:
 *           type: integer
 *           readOnly: true
 *         IDTransaccion:
 *           type: integer
 *         IDTipoOrigen:
 *           type: integer
 *         IDProducto:
 *           type: integer
 *           nullable: true
 *         CantidadMaquilada:
 *           type: number
 *           format: double
 *         PrecioPorUnidad:
 *           type: number
 *           format: double
 *         FechaInicio:
 *           type: string
 *           format: date
 *         FechaEntrega:
 *           type: string
 *           format: date
 *         EstadoMaquila:
 *           type: string
 *           enum:
 *             - Programada
 *             - EnProceso
 *             - Lista
 *             - Entregada
 *             - Cancelada
 *         Activo:
 *           type: boolean
 *           default: true
 *           example: true
 *       required:
 *         - IDTransaccion
 *         - IDTipoOrigen
 *         - CantidadMaquilada
 *         - PrecioPorUnidad
 *         - FechaInicio
 *         - FechaEntrega
 */

module.exports = router;
