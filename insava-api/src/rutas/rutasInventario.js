

const express = require('express');
const { body, query } = require('express-validator');
const controladorMovimientos = require('../controladores/controladorMovimientos');
const Producto = require('../modelos/producto');
const TipoMovimiento = require('../modelos/tipoMovimiento');
const { permitirRoles } = require('../configuraciones/passport');
const { idPositivo, cuerpoNoVacio, validarSolicitud, referenciaExistente, decimalDosLugares } = require('../configuraciones/validarSolicitud');

const router = express.Router();
/**
 * @swagger
 * /api/v1/inventario/movimientos:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Inventario
 *     summary: Listar movimientos de inventario
 *     parameters:
 *       - in: query
 *         name: productoId
 *         required: false
 *         description: Filtrar por ID del producto
 *         schema:
 *           type: integer
 *           minimum: 1
 *       - in: query
 *         name: incluirInactivos
 *         required: false
 *         description: Incluir registros inactivos
 *         schema:
 *           type: boolean
 *     responses:
 *       '200':
 *         description: Movimientos obtenidos correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Movimiento'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.get('/movimientos',
    query('incluirInactivos').optional().isIn(['true', 'false']),
    query('productoId').optional().isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }),
    validarSolicitud, controladorMovimientos.listar);
/**
 * @swagger
 * /api/v1/inventario/movimientos/{id}:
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
 * /api/v1/inventario/movimientos/{id}:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Inventario
 *     summary: Obtener movimiento de inventario
 *     responses:
 *       '200':
 *         description: Movimiento obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Movimiento'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '404':
 *         description: Movimiento no encontrado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.get('/movimientos/:id', idPositivo, validarSolicitud, controladorMovimientos.obtener);
/**
 * @swagger
 * /api/v1/inventario/movimientos:
 *   post:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Inventario
 *     summary: Crear movimiento de inventario
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Movimiento'
 *     responses:
 *       '201':
 *         description: Movimiento creado correctamente
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: No existe el cliente, producto o tipo solicitado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.post('/movimientos',
    body('IDProducto').isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
        .bail().custom(referenciaExistente(Producto)).withMessage('El producto indicado no existe'),
    body('IDTipoMovimiento').isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
        .bail().custom(referenciaExistente(TipoMovimiento)).withMessage('El tipo de movimiento indicado no existe'),
    body('CantidadMovida').isFloat({ gt: 0 }).bail().custom(decimalDosLugares()),
    body('Descripcion').optional({ values: 'null' }).isString(),
    body().custom(valor => Object.keys(valor).every(clave =>
        ['IDProducto', 'IDTipoMovimiento', 'CantidadMovida', 'Descripcion'].includes(clave)))
        .withMessage('Los movimientos manuales no pueden indicar una transacción; los genera la operación correspondiente'),
    validarSolicitud, controladorMovimientos.crear);
/**
 * @swagger
 * /api/v1/inventario/movimientos/{id}:
 *   put:
 *     security:
 *       - bearerAuth: []
 *     tags: [Inventario]
 *     summary: Corregir la cantidad o descripción de un movimiento manual
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               CantidadMovida:
 *                 type: number
 *                 minimum: 0.01
 *               Descripcion:
 *                 type: string
 *     responses:
 *       '200':
 *         description: Movimiento e inventario actualizados
 *       '400':
 *         description: Datos inválidos o inventario insuficiente
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Movimiento no encontrado
 *       '409':
 *         description: Movimiento ligado a una transacción
 */
router.put('/movimientos/:id', permitirRoles('Administrador'), idPositivo, cuerpoNoVacio,
    body('CantidadMovida').optional().isFloat({ gt: 0 }).bail().custom(decimalDosLugares()),
    body('Descripcion').optional({ values: 'null' }).isString(),
    body().custom(valor => Object.keys(valor).every(clave => ['CantidadMovida', 'Descripcion'].includes(clave))),
    validarSolicitud, controladorMovimientos.actualizar);
/**
 * @swagger
 * /api/v1/inventario/movimientos/{id}:
 *   delete:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Inventario
 *     summary: Eliminar movimiento de inventario
 *     responses:
 *       '200':
 *         description: Movimiento desactivado e inventario ajustado
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Movimiento no encontrado
 *       '409':
 *         description: Los movimientos ligados a transacciones no se desactivan por separado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.delete('/movimientos/:id', permitirRoles('Administrador'), idPositivo, validarSolicitud, controladorMovimientos.eliminar);
/**
 * @swagger
 * components:
 *   schemas:
 *     Movimiento:
 *       type: object
 *       properties:
 *         IDMovimiento:
 *           type: integer
 *           readOnly: true
 *         IDProducto:
 *           type: integer
 *         IDTipoMovimiento:
 *           type: integer
 *         CantidadMovida:
 *           type: number
 *           format: double
 *         FechaMovimiento:
 *           type: string
 *           format: date-time
 *           readOnly: true
 *         Descripcion:
 *           type: string
 *           nullable: true
 *         IDTransaccion:
 *           type: integer
 *           nullable: true
 *           readOnly: true
 *         Activo:
 *           type: boolean
 *           default: true
 *           example: true
 *       required:
 *         - IDProducto
 *         - IDTipoMovimiento
 *         - CantidadMovida
 */

module.exports = router;
