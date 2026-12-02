

const { Router } = require('express');
const { body } = require('express-validator');
const controladorProductos = require('../controladores/controladorProductos');
const Proveedor = require('../modelos/proveedor');
const { idPositivo, cuerpoNoVacio, filtrosListado, validarSolicitud, referenciaExistente, decimalDosLugares } = require('../configuraciones/validarSolicitud');

const router = Router();
const validarCampos = (crear) => [
    body('Categoria')[crear ? 'exists' : 'optional']().isString().trim().notEmpty().isLength({ max: 50 }),
    body('Nombre')[crear ? 'exists' : 'optional']().isString().trim().notEmpty().isLength({ max: 100 }),
    body('Cantidad')[crear ? 'exists' : 'optional']().isFloat({ min: 0 }).bail().custom(decimalDosLugares()),
    body('PrecioUnitario')[crear ? 'exists' : 'optional']().isFloat({ min: 0 }).bail().custom(decimalDosLugares()),
    body('PorcentajeGerminacion').optional({ values: 'null' }).isFloat({ min: 0, max: 99.99 })
        .bail().custom(decimalDosLugares(2)),
    body('PrecioMaquila').optional({ values: 'null' }).isFloat({ min: 0 }).bail().custom(decimalDosLugares()),
    body('IDProveedor').optional({ values: 'null' }).isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
        .bail().custom(referenciaExistente(Proveedor)).withMessage('El proveedor indicado no existe'),
    body('Activo').optional().custom(valor => typeof valor === 'boolean').withMessage('Activo debe ser true o false sin comillas')
];

/**
 * @swagger
 * /api/v1/productos:
 *   get:
 *     tags:
 *       - Productos
 *     summary: Listar productos
 *     parameters:
 *       - in: query
 *         name: buscar
 *         required: false
 *         description: Texto a buscar
 *         schema:
 *           type: string
 *           maxLength: 100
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
 *                 $ref: '#/components/schemas/Producto'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.get('/', filtrosListado, validarSolicitud, controladorProductos.listarProductos);
/**
 * @swagger
 * /api/v1/productos/{id}:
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
 * /api/v1/productos/{id}:
 *   get:
 *     tags:
 *       - Productos
 *     summary: Obtener productos por ID
 *     responses:
 *       '200':
 *         description: Recurso obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Producto'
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

router.get('/:id', idPositivo, validarSolicitud, controladorProductos.obtenerProducto);
/**
 * @swagger
 * /api/v1/productos:
 *   post:
 *     tags:
 *       - Productos
 *     summary: Crear productos
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Producto'
 *     responses:
 *       '201':
 *         description: Recurso creado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Producto'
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

router.post('/', cuerpoNoVacio, validarCampos(true), validarSolicitud, controladorProductos.crearProducto);
/**
 * @swagger
 * /api/v1/productos/{id}:
 *   put:
 *     tags:
 *       - Productos
 *     summary: Actualizar productos
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Producto'
 *     responses:
 *       '200':
 *         description: Recurso actualizado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Producto'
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

router.put('/:id', idPositivo, cuerpoNoVacio, validarCampos(false), validarSolicitud, controladorProductos.actualizarProducto);
/**
 * @swagger
 * /api/v1/productos/{id}:
 *   delete:
 *     tags:
 *       - Productos
 *     summary: Eliminar productos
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

router.delete('/:id', idPositivo, validarSolicitud, controladorProductos.eliminarProducto);

/**
 * @swagger
 * components:
 *   schemas:
 *     Producto:
 *       type: object
 *       properties:
 *         IDProducto:
 *           type: integer
 *           readOnly: true
 *         Categoria:
 *           type: string
 *           maxLength: 50
 *         Nombre:
 *           type: string
 *           maxLength: 100
 *         Cantidad:
 *           type: number
 *           format: double
 *         PrecioUnitario:
 *           type: number
 *           format: double
 *         PorcentajeGerminacion:
 *           type: number
 *           format: double
 *           nullable: true
 *         PrecioMaquila:
 *           type: number
 *           format: double
 *           nullable: true
 *         IDProveedor:
 *           type: integer
 *           nullable: true
 *         Activo:
 *           type: boolean
 *           default: true
 *           example: true
 *       required:
 *         - Categoria
 *         - Nombre
 *         - Cantidad
 *         - PrecioUnitario
 */

module.exports = router;
