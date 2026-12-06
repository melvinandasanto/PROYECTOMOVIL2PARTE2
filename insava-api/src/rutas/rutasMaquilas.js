const { Router } = require('express');
const { body } = require('express-validator');
const controladorMaquilas = require('../controladores/controladorMaquilas');
const Cliente = require('../modelos/cliente');
const TipoOrigen = require('../modelos/tipoOrigenSemilla');
const Producto = require('../modelos/producto');
const Maquila = require('../modelos/maquilaSemilla');
const { idPositivo, cuerpoNoVacio, filtrosListado, validarSolicitud, referenciaExistente, decimalDosLugares } = require('../configuraciones/validarSolicitud');

const router = Router();
const camposOperacion = ['IDCliente', 'IDTipoOrigen', 'IDProducto', 'CantidadMaquilada', 'PrecioPorUnidad', 'FechaInicio', 'FechaEntrega'];

router.get('/', filtrosListado, validarSolicitud, controladorMaquilas.listarMaquilas);
router.get('/:id', idPositivo, validarSolicitud, controladorMaquilas.obtenerMaquila);

/**
 * @swagger
 * /api/v1/maquilas:
 *   post:
 *     tags: [Maquilas]
 *     summary: Registrar una operación de maquila
 *     description: Crea la maquila y su transacción relacionada dentro de una sola operación atómica.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MaquilaOperacion'
 *     responses:
 *       '201':
 *         description: Maquila y transacción registradas
 *       '400':
 *         description: Datos o fechas inválidos
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Cliente, origen o producto no encontrado
 *       '409':
 *         description: Tipo de transacción Maquila no disponible
 */
router.post('/',
    cuerpoNoVacio,
    body('IDCliente').isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
        .bail().custom(referenciaExistente(Cliente)).withMessage('El cliente indicado no existe'),
    body('IDTipoOrigen').isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
        .bail().custom(referenciaExistente(TipoOrigen)).withMessage('El origen indicado no existe'),
    body('IDProducto').optional({ values: 'null' }).isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
        .bail().custom(referenciaExistente(Producto)).withMessage('El producto indicado no existe'),
    body('CantidadMaquilada').isFloat({ gt: 0 }).bail().custom(decimalDosLugares(8)),
    body('PrecioPorUnidad').isFloat({ min: 0 }).bail().custom(decimalDosLugares(8)),
    body('FechaInicio').matches(/^\d{4}-\d{2}-\d{2}$/).isISO8601({ strict: true }),
    body('FechaEntrega').matches(/^\d{4}-\d{2}-\d{2}$/).isISO8601({ strict: true }),
    body().custom(valor => Object.keys(valor).every(campo => camposOperacion.includes(campo)))
        .withMessage('La transacción asociada se genera automáticamente al registrar la maquila'),
    validarSolicitud, controladorMaquilas.crearMaquila);

/**
 * @swagger
 * /api/v1/maquilas/{id}/estado:
 *   patch:
 *     tags: [Maquilas]
 *     summary: Avanzar el estado de una maquila
 *     description: Solo permite transiciones válidas; la entrega o cancelación actualiza su transacción vinculada.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [EstadoMaquila]
 *             properties:
 *               EstadoMaquila:
 *                 type: string
 *                 enum: [Programada, EnProceso, Lista, Entregada, Cancelada]
 *     responses:
 *       '200':
 *         description: Estado actualizado
 *       '404':
 *         description: Maquila activa no encontrada
 *       '409':
 *         description: Cambio de estado no permitido o transacción vinculada inconsistente
 */
router.patch('/:id/estado', idPositivo, cuerpoNoVacio,
    body('EstadoMaquila').isIn(Maquila.rawAttributes.EstadoMaquila.values),
    body().custom(valor => Object.keys(valor).length === 1 && Object.keys(valor)[0] === 'EstadoMaquila'),
    validarSolicitud, controladorMaquilas.actualizarEstadoMaquila);

router.all('/', (req, res) => res.status(405).json({
    mensaje: 'Las maquilas se registran como operaciones y solo permiten consultar o cambiar su estado.',
    codigo: 'METODO_NO_PERMITIDO'
}));
router.all('/:id', (req, res) => res.status(405).json({
    mensaje: 'Los datos de una maquila registrada son inmutables; solo puede cambiarse su estado.',
    codigo: 'METODO_NO_PERMITIDO'
}));
router.all('/:id/estado', (req, res) => res.status(405).json({
    mensaje: 'Use PATCH para cambiar el estado de la maquila.',
    codigo: 'METODO_NO_PERMITIDO'
}));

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
 *           readOnly: true
 *         IDTipoOrigen:
 *           type: integer
 *         IDProducto:
 *           type: integer
 *           nullable: true
 *         CantidadMaquilada:
 *           type: number
 *         PrecioPorUnidad:
 *           type: number
 *         FechaInicio:
 *           type: string
 *           format: date
 *         FechaEntrega:
 *           type: string
 *           format: date
 *         EstadoMaquila:
 *           type: string
 *           enum: [Programada, EnProceso, Lista, Entregada, Cancelada]
 *         Activo:
 *           type: boolean
 *     MaquilaOperacion:
 *       type: object
 *       required: [IDCliente, IDTipoOrigen, CantidadMaquilada, PrecioPorUnidad, FechaInicio, FechaEntrega]
 *       properties:
 *         IDCliente:
 *           type: integer
 *         IDTipoOrigen:
 *           type: integer
 *         IDProducto:
 *           type: integer
 *           nullable: true
 *         CantidadMaquilada:
 *           type: number
 *         PrecioPorUnidad:
 *           type: number
 *         FechaInicio:
 *           type: string
 *           format: date
 *         FechaEntrega:
 *           type: string
 *           format: date
 */

module.exports = router;
