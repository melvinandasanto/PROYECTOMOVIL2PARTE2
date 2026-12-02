const { Router } = require('express');
const { body } = require('express-validator');
const controladorGastoperativo = require('../controladores/controladorGastoperativo');
const GastoOperativo = require('../modelos/gastoperativo');
const { idPositivo, cuerpoNoVacio, filtrosListado, validarSolicitud, decimalDosLugares } = require('../configuraciones/validarSolicitud');

const router = Router();
const validarCampos = (crear) => [
    body('Fecha').optional().isISO8601(),
    body('TipoGasto')[crear ? 'exists' : 'optional']().isIn(GastoOperativo.rawAttributes.TipoGasto.values),
    body('Descripcion')[crear ? 'exists' : 'optional']().isString().trim().notEmpty().isLength({ max: 200 }),
    body('Monto')[crear ? 'exists' : 'optional']().isFloat({ gt: 0 }).bail().custom(decimalDosLugares()),
    body('Usuario')[crear ? 'exists' : 'optional']().isString().trim().notEmpty().isLength({ max: 100 }),
    body('Estado').optional().isIn(GastoOperativo.rawAttributes.Estado.values),
    body('Activo').optional().custom(valor => typeof valor === 'boolean').withMessage('Activo debe ser true o false sin comillas')
];

/**
 * @swagger
 * /api/v1/gastos-operativos:
 *   get:
 *     tags:
 *       - GastosOperativos
 *     summary: Listar gastosoperativos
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
 *                 $ref: '#/components/schemas/GastoOperativo'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.get('/', filtrosListado, validarSolicitud, controladorGastoperativo.listarGastos);
/**
 * @swagger
 * /api/v1/gastos-operativos/{id}:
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
 * /api/v1/gastos-operativos/{id}:
 *   get:
 *     tags:
 *       - GastosOperativos
 *     summary: Obtener gastosoperativos por ID
 *     responses:
 *       '200':
 *         description: Recurso obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GastoOperativo'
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

router.get('/:id', idPositivo, validarSolicitud, controladorGastoperativo.obtenerGasto);
/**
 * @swagger
 * /api/v1/gastos-operativos:
 *   post:
 *     tags:
 *       - GastosOperativos
 *     summary: Crear gastosoperativos
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/GastoOperativo'
 *     responses:
 *       '201':
 *         description: Recurso creado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GastoOperativo'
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

router.post('/', cuerpoNoVacio, validarCampos(true), validarSolicitud, controladorGastoperativo.crearGasto);
/**
 * @swagger
 * /api/v1/gastos-operativos/{id}:
 *   put:
 *     tags:
 *       - GastosOperativos
 *     summary: Actualizar gastosoperativos
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/GastoOperativo'
 *     responses:
 *       '200':
 *         description: Recurso actualizado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GastoOperativo'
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

router.put('/:id', idPositivo, cuerpoNoVacio, validarCampos(false), validarSolicitud, controladorGastoperativo.actualizarGasto);
/**
 * @swagger
 * /api/v1/gastos-operativos/{id}:
 *   delete:
 *     tags:
 *       - GastosOperativos
 *     summary: Eliminar gastosoperativos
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

router.delete('/:id', idPositivo, validarSolicitud, controladorGastoperativo.eliminarGasto);

/**
 * @swagger
 * components:
 *   schemas:
 *     GastoOperativo:
 *       type: object
 *       properties:
 *         IDGasto:
 *           type: integer
 *           readOnly: true
 *         Fecha:
 *           type: string
 *           format: date-time
 *         TipoGasto:
 *           type: string
 *           enum:
 *             - Planilla
 *             - Alquiler
 *             - Energía eléctrica
 *             - Agua
 *             - Internet / Teléfono
 *             - Combustible
 *             - Mantenimiento
 *             - Papelería / Oficina
 *             - Impuestos
 *             - Otros
 *         Descripcion:
 *           type: string
 *           maxLength: 200
 *         Monto:
 *           type: number
 *           format: double
 *         Usuario:
 *           type: string
 *           maxLength: 100
 *         Estado:
 *           type: string
 *           enum:
 *             - Registrado
 *             - Anulado
 *         Activo:
 *           type: boolean
 *           default: true
 *           example: true
 *       required:
 *         - TipoGasto
 *         - Descripcion
 *         - Monto
 *         - Usuario
 */

module.exports = router;
