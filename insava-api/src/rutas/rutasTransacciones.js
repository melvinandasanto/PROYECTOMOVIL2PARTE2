const { Router } = require('express');
const controladorTransacciones = require('../controladores/controladorTransacciones');
const { idPositivo, filtrosListado, validarSolicitud } = require('../configuraciones/validarSolicitud');

const router = Router();

/**
 * @swagger
 * /api/v1/transacciones:
 *   get:
 *     tags: [Transacciones]
 *     summary: Consultar transacciones generadas por operaciones
 *     description: Las transacciones son registros derivados de ventas o maquilas y no se crean ni editan directamente.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Lista de transacciones
 *       '401':
 *         description: Token ausente o inválido
 */
router.get('/', filtrosListado, validarSolicitud, controladorTransacciones.listarTransacciones);

/**
 * @swagger
 * /api/v1/transacciones/{id}:
 *   get:
 *     tags: [Transacciones]
 *     summary: Consultar una transacción
 *     description: La transacción solo puede consultarse; debe gestionarse desde su operación relacionada.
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
 *         description: Transacción encontrada
 *       '404':
 *         description: Transacción no encontrada
 */
router.get('/:id', idPositivo, validarSolicitud, controladorTransacciones.obtenerTransaccion);

const metodoNoPermitido = (req, res) => res.status(405).json({
    mensaje: 'Las transacciones se generan desde operaciones como ventas o maquilas y no se modifican directamente.',
    codigo: 'METODO_NO_PERMITIDO'
});

router.all('/', metodoNoPermitido);
router.all('/:id', metodoNoPermitido);

module.exports = router;
