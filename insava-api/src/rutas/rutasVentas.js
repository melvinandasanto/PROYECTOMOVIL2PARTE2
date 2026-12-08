

const express = require('express');
const { body, query } = require('express-validator');
const controladorVentas = require('../controladores/controladorVentas');
const Cliente = require('../modelos/cliente');
const MetodoPago = require('../modelos/metodoPago');
const Producto = require('../modelos/producto');
const { idPositivo, validarSolicitud, referenciaExistente, decimalDosLugares } = require('../configuraciones/validarSolicitud');
const { permitirRoles } = require('../configuraciones/passport');

const router = express.Router();
/**
 * @swagger
 * /api/v1/ventas:
 *   get:
 *     tags: [Ventas]
 *     summary: Listar ventas
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: incluirInactivos
 *         schema:
 *           type: boolean
 *         description: Incluir ventas canceladas
 *     responses:
 *       '200':
 *         description: Lista de ventas
 *       '400':
 *         description: Filtro inválido
 *       '401':
 *         description: Token ausente o inválido
 */
router.get('/', query('incluirInactivos').optional().isIn(['true', 'false']),
    validarSolicitud, controladorVentas.listar);
/**
 * @swagger
 * /api/v1/ventas:
 *   post:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Ventas
 *     summary: Registrar una venta
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Venta'
 *     responses:
 *       '201':
 *         description: Venta registrada correctamente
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

router.post('/',
    body('IDCliente').isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
        .bail().custom(referenciaExistente(Cliente)).withMessage('El cliente indicado no existe'),
    body('IDMetodoPago').isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }).withMessage('Selecciona un método de pago.')
        .bail().custom(referenciaExistente(MetodoPago)).withMessage('El método de pago indicado no existe'),
    body('detalles').isArray({ min: 1 }).withMessage('Agrega al menos un producto a la venta.'),
    body('detalles.*.IDProducto').isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
        .bail().custom(referenciaExistente(Producto)).withMessage('Un producto indicado no existe'),
    body('detalles.*.CantidadVendida').isFloat({ gt: 0 }).bail().custom(decimalDosLugares()),
    validarSolicitud, controladorVentas.crear);
/**
 * @swagger
 * /api/v1/ventas/{id}:
 *   security:
 *     - bearerAuth: []
 */

/**
 * @swagger
 * /api/v1/ventas/{id}:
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
 * /api/v1/ventas/{id}:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Ventas
 *     summary: Obtener una venta
 *     responses:
 *       '200':
 *         description: Venta obtenida correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Venta'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '404':
 *         description: Venta no encontrada
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.get('/:id', idPositivo, validarSolicitud, controladorVentas.obtener);
/**
 * @swagger
 * /api/v1/ventas/{id}:
 *   put:
 *     tags: [Ventas]
 *     summary: Modificación no permitida para ventas registradas
 *     description: La factura es un registro histórico. Para corregir una venta, debe cancelarse con trazabilidad y registrarse nuevamente.
 *     security:
 *       - bearerAuth: []
 *     responses:
*       '409':
*         description: Una venta registrada es inmutable
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 */
router.put('/:id', permitirRoles('Administrador'), idPositivo, validarSolicitud, (req, res) => (
    res.status(409).json({
        mensaje: 'Una venta registrada no se modifica. Cancélala y registra una nueva para conservar el historial.',
        codigo: 'VENTA_INMUTABLE'
    })
));
/**
 * @swagger
 * /api/v1/ventas/{id}:
 *   delete:
 *     tags: [Ventas]
 *     summary: Cancelar una venta y restaurar su inventario
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Venta cancelada
 *       '400':
 *         description: ID inválido
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Venta no encontrada
 *       '409':
 *         description: Detalles y movimientos inconsistentes
 */
router.delete('/:id', permitirRoles('Administrador'), idPositivo, validarSolicitud, controladorVentas.eliminar);
/**
 * @swagger
 * components:
 *   schemas:
 *     DetalleVentaEntrada:
 *       type: object
 *       properties:
 *         IDProducto:
 *           type: integer
 *         CantidadVendida:
 *           type: number
 *           format: double
 *       required:
 *         - IDProducto
 *         - CantidadVendida
 *     Venta:
 *       type: object
 *       properties:
 *         IDCliente:
 *           type: integer
 *         IDMetodoPago:
 *           type: integer
 *         IDUsuario:
 *           type: integer
 *           nullable: true
 *         detalles:
 *           type: array
 *           minItems: 1
 *           items:
 *             $ref: '#/components/schemas/DetalleVentaEntrada'
 *       required:
 *         - IDCliente
 *         - IDMetodoPago
 *         - detalles
 */

module.exports = router;
