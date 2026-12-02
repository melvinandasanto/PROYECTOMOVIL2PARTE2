const { Router } = require('express');
const { body, query } = require('express-validator');
const controladorDetallesVenta = require('../controladores/controladorDetallesVenta');
const { permitirRoles } = require('../configuraciones/passport');
const { idPositivo, cuerpoNoVacio, validarSolicitud, decimalDosLugares } = require('../configuraciones/validarSolicitud');

const router = Router();

/**
 * @swagger
 * /api/v1/detalles-venta:
 *   get:
 *     tags: [Detalles de venta]
 *     summary: Listar detalles de venta
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: transaccionId
 *         schema:
 *           type: integer
 *           minimum: 1
 *       - in: query
 *         name: incluirInactivos
 *         schema:
 *           type: boolean
 *     responses:
 *       '200':
 *         description: Lista de detalles
 *       '400':
 *         description: Filtro inválido
 *       '401':
 *         description: Token ausente o inválido
 */
router.get('/',
    query('transaccionId').optional().isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }),
    query('incluirInactivos').optional().isIn(['true', 'false']),
    validarSolicitud, controladorDetallesVenta.listar);

/**
 * @swagger
 * /api/v1/detalles-venta/{id}:
 *   parameters:
 *     - in: path
 *       name: id
 *       required: true
 *       schema:
 *         type: integer
 *         minimum: 1
 */
/**
 * @swagger
 * /api/v1/detalles-venta/{id}:
 *   get:
 *     tags: [Detalles de venta]
 *     summary: Consultar un detalle de venta
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Detalle encontrado
 *       '400':
 *         description: ID inválido
 *       '401':
 *         description: Token ausente o inválido
 *       '404':
 *         description: Detalle no encontrado
 */
router.get('/:id', idPositivo, validarSolicitud, controladorDetallesVenta.obtener);

/**
 * @swagger
 * /api/v1/detalles-venta:
 *   post:
 *     tags: [Detalles de venta]
 *     summary: Agregar un producto a una venta activa
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [IDTransaccion, IDProducto, CantidadVendida]
 *             properties:
 *               IDTransaccion:
 *                 type: integer
 *               IDProducto:
 *                 type: integer
 *               CantidadVendida:
 *                 type: number
 *                 minimum: 0.01
 *     responses:
 *       '201':
 *         description: Detalle creado y stock descontado
 *       '400':
 *         description: Datos inválidos o stock insuficiente
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Venta o producto no encontrado
 *       '409':
 *         description: Producto duplicado en la venta
 */
router.post('/', permitirRoles('Administrador'), cuerpoNoVacio,
    body('IDTransaccion').isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }),
    body('IDProducto').isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }),
    body('CantidadVendida').isFloat({ gt: 0 }).bail().custom(decimalDosLugares()),
    body().custom(valor => Object.keys(valor).every(clave => ['IDTransaccion', 'IDProducto', 'CantidadVendida'].includes(clave))),
    validarSolicitud, controladorDetallesVenta.crear);

/**
 * @swagger
 * /api/v1/detalles-venta/{id}:
 *   put:
 *     tags: [Detalles de venta]
 *     summary: Corregir cantidad de un detalle y ajustar stock
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [CantidadVendida]
 *             properties:
 *               CantidadVendida:
 *                 type: number
 *                 minimum: 0.01
 *     responses:
 *       '200':
 *         description: Detalle, stock y total actualizados
 *       '400':
 *         description: Datos inválidos o stock insuficiente
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Detalle no encontrado
 *       '409':
 *         description: Movimiento de inventario inconsistente
 */
router.put('/:id', permitirRoles('Administrador'), idPositivo, cuerpoNoVacio,
    body('CantidadVendida').isFloat({ gt: 0 }).bail().custom(decimalDosLugares()),
    body().custom(valor => Object.keys(valor).every(clave => clave === 'CantidadVendida')),
    validarSolicitud, controladorDetallesVenta.actualizar);

/**
 * @swagger
 * /api/v1/detalles-venta/{id}:
 *   delete:
 *     tags: [Detalles de venta]
 *     summary: Desactivar detalle y restaurar stock
 *     description: Si es el último detalle activo, también cancela la venta.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Detalle desactivado
 *       '400':
 *         description: ID inválido
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Detalle no encontrado
 *       '409':
 *         description: Movimiento de inventario inconsistente
 */
router.delete('/:id', permitirRoles('Administrador'), idPositivo, validarSolicitud, controladorDetallesVenta.eliminar);

/**
 * @swagger
 * components:
 *   schemas:
 *     VentaProducto:
 *       type: object
 *       properties:
 *         IDVentaProducto:
 *           type: integer
 *           readOnly: true
 *         IDTransaccion:
 *           type: integer
 *         IDProducto:
 *           type: integer
 *         CantidadVendida:
 *           type: number
 *           format: double
 *         PrecioUnitarioAplicado:
 *           type: number
 *           format: double
 *         Subtotal:
 *           type: number
 *           format: double
 *         TotalVenta:
 *           type: number
 *           format: double
 *         Activo:
 *           type: boolean
 *           default: true
 *           example: true
 *       required:
 *         - IDTransaccion
 *         - IDProducto
 *         - CantidadVendida
 *         - PrecioUnitarioAplicado
 *         - Subtotal
 *         - TotalVenta
 */

module.exports = router;
