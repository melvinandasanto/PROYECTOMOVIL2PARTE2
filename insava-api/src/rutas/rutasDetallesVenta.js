const { Router } = require('express');
const { query } = require('express-validator');
const controladorDetallesVenta = require('../controladores/controladorDetallesVenta');
const { idPositivo, validarSolicitud } = require('../configuraciones/validarSolicitud');

const router = Router();

/**
 * @swagger
 * /api/v1/detalles-venta:
 *   get:
 *     tags: [Detalles de venta]
 *     summary: Consultar los detalles derivados de ventas
 *     description: Los detalles se generan dentro del registro de venta y solo pueden consultarse.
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
 *         description: Lista de detalles de venta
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
 *   get:
 *     tags: [Detalles de venta]
 *     summary: Consultar un detalle derivado de una venta
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       '200':
 *         description: Detalle encontrado
 *       '404':
 *         description: Detalle no encontrado
 */
router.get('/:id', idPositivo, validarSolicitud, controladorDetallesVenta.obtener);

const metodoNoPermitido = (req, res) => res.status(405).json({
    mensaje: 'Los detalles se generan junto con la venta y no se modifican por separado.',
    codigo: 'METODO_NO_PERMITIDO'
});

router.all('/', metodoNoPermitido);
router.all('/:id', metodoNoPermitido);

module.exports = router;
