

const { Router } = require('express');
const { body } = require('express-validator');
const controladorCatalogos = require('../controladores/controladorCatalogos');
const { idPositivo, cuerpoNoVacio, filtrosListado, validarSolicitud } = require('../configuraciones/validarSolicitud');
const { permitirRoles } = require('../configuraciones/passport');

const router = Router();
const validarCatalogo = (campo, maximo, crear) => [
    body(campo)[crear ? 'exists' : 'optional']().isString().trim().notEmpty().isLength({ max: maximo }),
    body('Activo').optional().custom(valor => typeof valor === 'boolean').withMessage('Activo debe ser true o false sin comillas'),
    body().custom(valor => Object.keys(valor).every(clave => clave === campo || (!crear && clave === 'Activo')))
        .withMessage('El cuerpo contiene campos no permitidos')
];
/**
 * @swagger
 * /api/v1/catalogos/roles:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Catálogos
 *     summary: Listar roles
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
 *                 $ref: '#/components/schemas/Rol'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.get('/roles', filtrosListado, validarSolicitud, controladorCatalogos.listarRoles);
/**
 * @swagger
 * /api/v1/catalogos/roles/{id}:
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
 * /api/v1/catalogos/roles/{id}:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Catálogos
 *     summary: Obtener roles por ID
 *     responses:
 *       '200':
 *         description: Recurso obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Rol'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '404':
 *         description: Recurso no encontrado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.get('/roles/:id', idPositivo, validarSolicitud, controladorCatalogos.obtenerRol);
/**
 * @swagger
 * /api/v1/catalogos/metodos-pago:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Catálogos
 *     summary: Listar métodos de pago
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
 *                 $ref: '#/components/schemas/MetodoPago'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.get('/metodos-pago', filtrosListado, validarSolicitud, controladorCatalogos.listarMetodosPago);
/**
 * @swagger
 * /api/v1/catalogos/metodos-pago/{id}:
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
 * /api/v1/catalogos/metodos-pago/{id}:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Catálogos
 *     summary: Obtener métodos de pago por ID
 *     responses:
 *       '200':
 *         description: Recurso obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MetodoPago'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '404':
 *         description: Recurso no encontrado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.get('/metodos-pago/:id', idPositivo, validarSolicitud, controladorCatalogos.obtenerMetodoPago);
/**
 * @swagger
 * /api/v1/catalogos/tipos-transaccion:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Catálogos
 *     summary: Listar tipos de transacción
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
 *                 $ref: '#/components/schemas/TipoTransaccion'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.get('/tipos-transaccion', filtrosListado, validarSolicitud, controladorCatalogos.listarTiposTransaccion);
/**
 * @swagger
 * /api/v1/catalogos/tipos-transaccion/{id}:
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
 * /api/v1/catalogos/tipos-transaccion/{id}:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Catálogos
 *     summary: Obtener tipos de transacción por ID
 *     responses:
 *       '200':
 *         description: Recurso obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TipoTransaccion'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '404':
 *         description: Recurso no encontrado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.get('/tipos-transaccion/:id', idPositivo, validarSolicitud, controladorCatalogos.obtenerTipoTransaccion);
/**
 * @swagger
 * /api/v1/catalogos/tipos-movimiento:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Catálogos
 *     summary: Listar tipos de movimiento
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
 *                 $ref: '#/components/schemas/TipoMovimiento'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.get('/tipos-movimiento', filtrosListado, validarSolicitud, controladorCatalogos.listarTiposMovimiento);
/**
 * @swagger
 * /api/v1/catalogos/tipos-movimiento/{id}:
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
 * /api/v1/catalogos/tipos-movimiento/{id}:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Catálogos
 *     summary: Obtener tipos de movimiento por ID
 *     responses:
 *       '200':
 *         description: Recurso obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TipoMovimiento'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '404':
 *         description: Recurso no encontrado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.get('/tipos-movimiento/:id', idPositivo, validarSolicitud, controladorCatalogos.obtenerTipoMovimiento);
/**
 * @swagger
 * /api/v1/catalogos/tipos-origen-semilla:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Catálogos
 *     summary: Listar tipos de origen de semilla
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
 *                 $ref: '#/components/schemas/TipoOrigenSemilla'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.get('/tipos-origen-semilla', filtrosListado, validarSolicitud, controladorCatalogos.listarTiposOrigen);
/**
 * @swagger
 * /api/v1/catalogos/tipos-origen-semilla/{id}:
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
 * /api/v1/catalogos/tipos-origen-semilla/{id}:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Catálogos
 *     summary: Obtener tipos de origen de semilla por ID
 *     responses:
 *       '200':
 *         description: Recurso obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TipoOrigenSemilla'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '404':
 *         description: Recurso no encontrado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.get('/tipos-origen-semilla/:id', idPositivo, validarSolicitud, controladorCatalogos.obtenerTipoOrigen);


/**
 * @swagger
 * /api/v1/catalogos/roles:
 *   post:
 *     tags: [Catálogos]
 *     summary: Crear roles
 *     description: Un Administrador puede crear un rol nuevo y asignarlo a usuarios. Los roles nuevos tienen acceso de solo consulta; solo el rol Administrador puede modificar datos.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               NombreRol:
 *                 type: string
 *                 description: Nombre del rol nuevo, por ejemplo Basico.
 *             required:
 *               - NombreRol
 *     responses:
 *       '201':
 *         description: Operación realizada correctamente
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Registro no encontrado
 *       '409':
 *         description: Nombre duplicado o valor protegido o en uso
 */
router.post('/roles', permitirRoles('Administrador'), cuerpoNoVacio, validarCatalogo('NombreRol', 50, true), validarSolicitud, controladorCatalogos.crearRol);

/**
 * @swagger
 * /api/v1/catalogos/roles/{id}:
 *   put:
 *     tags: [Catálogos]
 *     summary: Actualizar roles
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               NombreRol:
 *                 type: string
 *               Activo:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       '200':
 *         description: Operación realizada correctamente
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Registro no encontrado
 *       '409':
 *         description: Nombre duplicado o valor protegido o en uso
 */
router.put('/roles/:id', permitirRoles('Administrador'), idPositivo, cuerpoNoVacio, validarCatalogo('NombreRol', 50, false), validarSolicitud, controladorCatalogos.actualizarRol);

/**
 * @swagger
 * /api/v1/catalogos/roles/{id}:
 *   delete:
 *     tags: [Catálogos]
 *     summary: Desactivar roles
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Operación realizada correctamente
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Registro no encontrado
 *       '409':
 *         description: Nombre duplicado o valor protegido o en uso
 */
router.delete('/roles/:id', permitirRoles('Administrador'), idPositivo, validarSolicitud, controladorCatalogos.eliminarRol);

/**
 * @swagger
 * /api/v1/catalogos/metodos-pago:
 *   post:
 *     tags: [Catálogos]
 *     summary: Crear metodos-pago
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               NombreMetodo:
 *                 type: string
 *             required:
 *               - NombreMetodo
 *     responses:
 *       '201':
 *         description: Operación realizada correctamente
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Registro no encontrado
 *       '409':
 *         description: Nombre duplicado o valor protegido o en uso
 */
router.post('/metodos-pago', permitirRoles('Administrador'), cuerpoNoVacio, validarCatalogo('NombreMetodo', 50, true), validarSolicitud, controladorCatalogos.crearMetodoPago);

/**
 * @swagger
 * /api/v1/catalogos/metodos-pago/{id}:
 *   put:
 *     tags: [Catálogos]
 *     summary: Actualizar metodos-pago
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               NombreMetodo:
 *                 type: string
 *               Activo:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       '200':
 *         description: Operación realizada correctamente
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Registro no encontrado
 *       '409':
 *         description: Nombre duplicado o valor protegido o en uso
 */
router.put('/metodos-pago/:id', permitirRoles('Administrador'), idPositivo, cuerpoNoVacio, validarCatalogo('NombreMetodo', 50, false), validarSolicitud, controladorCatalogos.actualizarMetodoPago);

/**
 * @swagger
 * /api/v1/catalogos/metodos-pago/{id}:
 *   delete:
 *     tags: [Catálogos]
 *     summary: Desactivar metodos-pago
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Operación realizada correctamente
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Registro no encontrado
 *       '409':
 *         description: Nombre duplicado o valor protegido o en uso
 */
router.delete('/metodos-pago/:id', permitirRoles('Administrador'), idPositivo, validarSolicitud, controladorCatalogos.eliminarMetodoPago);

/**
 * @swagger
 * /api/v1/catalogos/tipos-transaccion:
 *   post:
 *     tags: [Catálogos]
 *     summary: Crear tipos-transaccion
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               NombreTipo:
 *                 type: string
 *             required:
 *               - NombreTipo
 *     responses:
 *       '201':
 *         description: Operación realizada correctamente
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Registro no encontrado
 *       '409':
 *         description: Nombre duplicado o valor protegido o en uso
 */
router.post('/tipos-transaccion', permitirRoles('Administrador'), cuerpoNoVacio, validarCatalogo('NombreTipo', 100, true), validarSolicitud, controladorCatalogos.crearTipoTransaccion);

/**
 * @swagger
 * /api/v1/catalogos/tipos-transaccion/{id}:
 *   put:
 *     tags: [Catálogos]
 *     summary: Actualizar tipos-transaccion
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               NombreTipo:
 *                 type: string
 *               Activo:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       '200':
 *         description: Operación realizada correctamente
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Registro no encontrado
 *       '409':
 *         description: Nombre duplicado o valor protegido o en uso
 */
router.put('/tipos-transaccion/:id', permitirRoles('Administrador'), idPositivo, cuerpoNoVacio, validarCatalogo('NombreTipo', 100, false), validarSolicitud, controladorCatalogos.actualizarTipoTransaccion);

/**
 * @swagger
 * /api/v1/catalogos/tipos-transaccion/{id}:
 *   delete:
 *     tags: [Catálogos]
 *     summary: Desactivar tipos-transaccion
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Operación realizada correctamente
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Registro no encontrado
 *       '409':
 *         description: Nombre duplicado o valor protegido o en uso
 */
router.delete('/tipos-transaccion/:id', permitirRoles('Administrador'), idPositivo, validarSolicitud, controladorCatalogos.eliminarTipoTransaccion);

/**
 * @swagger
 * /api/v1/catalogos/tipos-movimiento:
 *   post:
 *     tags: [Catálogos]
 *     summary: Crear tipos-movimiento
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               NombreMovimiento:
 *                 type: string
 *             required:
 *               - NombreMovimiento
 *     responses:
 *       '201':
 *         description: Operación realizada correctamente
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Registro no encontrado
 *       '409':
 *         description: Nombre duplicado o valor protegido o en uso
 */
router.post('/tipos-movimiento', permitirRoles('Administrador'), cuerpoNoVacio, validarCatalogo('NombreMovimiento', 50, true), validarSolicitud, controladorCatalogos.crearTipoMovimiento);

/**
 * @swagger
 * /api/v1/catalogos/tipos-movimiento/{id}:
 *   put:
 *     tags: [Catálogos]
 *     summary: Actualizar tipos-movimiento
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               NombreMovimiento:
 *                 type: string
 *               Activo:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       '200':
 *         description: Operación realizada correctamente
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Registro no encontrado
 *       '409':
 *         description: Nombre duplicado o valor protegido o en uso
 */
router.put('/tipos-movimiento/:id', permitirRoles('Administrador'), idPositivo, cuerpoNoVacio, validarCatalogo('NombreMovimiento', 50, false), validarSolicitud, controladorCatalogos.actualizarTipoMovimiento);

/**
 * @swagger
 * /api/v1/catalogos/tipos-movimiento/{id}:
 *   delete:
 *     tags: [Catálogos]
 *     summary: Desactivar tipos-movimiento
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Operación realizada correctamente
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Registro no encontrado
 *       '409':
 *         description: Nombre duplicado o valor protegido o en uso
 */
router.delete('/tipos-movimiento/:id', permitirRoles('Administrador'), idPositivo, validarSolicitud, controladorCatalogos.eliminarTipoMovimiento);

/**
 * @swagger
 * /api/v1/catalogos/tipos-origen-semilla:
 *   post:
 *     tags: [Catálogos]
 *     summary: Crear tipos-origen-semilla
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               NombreOrigen:
 *                 type: string
 *             required:
 *               - NombreOrigen
 *     responses:
 *       '201':
 *         description: Operación realizada correctamente
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Registro no encontrado
 *       '409':
 *         description: Nombre duplicado o valor protegido o en uso
 */
router.post('/tipos-origen-semilla', permitirRoles('Administrador'), cuerpoNoVacio, validarCatalogo('NombreOrigen', 50, true), validarSolicitud, controladorCatalogos.crearTipoOrigen);

/**
 * @swagger
 * /api/v1/catalogos/tipos-origen-semilla/{id}:
 *   put:
 *     tags: [Catálogos]
 *     summary: Actualizar tipos-origen-semilla
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               NombreOrigen:
 *                 type: string
 *               Activo:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       '200':
 *         description: Operación realizada correctamente
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Registro no encontrado
 *       '409':
 *         description: Nombre duplicado o valor protegido o en uso
 */
router.put('/tipos-origen-semilla/:id', permitirRoles('Administrador'), idPositivo, cuerpoNoVacio, validarCatalogo('NombreOrigen', 50, false), validarSolicitud, controladorCatalogos.actualizarTipoOrigen);

/**
 * @swagger
 * /api/v1/catalogos/tipos-origen-semilla/{id}:
 *   delete:
 *     tags: [Catálogos]
 *     summary: Desactivar tipos-origen-semilla
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Operación realizada correctamente
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Token ausente o inválido
 *       '403':
 *         description: Se requiere el rol Administrador
 *       '404':
 *         description: Registro no encontrado
 *       '409':
 *         description: Nombre duplicado o valor protegido o en uso
 */
router.delete('/tipos-origen-semilla/:id', permitirRoles('Administrador'), idPositivo, validarSolicitud, controladorCatalogos.eliminarTipoOrigen);

/**
 * @swagger
 * components:
 *   schemas:
 *     Rol:
 *       type: object
 *       properties:
 *         IDRol:
 *           type: integer
 *           readOnly: true
 *         NombreRol:
 *           type: string
 *           maxLength: 50
 *         Activo:
 *           type: boolean
 *           default: true
 *           example: true
 *       required:
 *         - NombreRol
 *     MetodoPago:
 *       type: object
 *       properties:
 *         IDMetodoPago:
 *           type: integer
 *           readOnly: true
 *         NombreMetodo:
 *           type: string
 *           maxLength: 50
 *         Activo:
 *           type: boolean
 *           default: true
 *           example: true
 *       required:
 *         - NombreMetodo
 *     TipoTransaccion:
 *       type: object
 *       properties:
 *         IDTipoTransaccion:
 *           type: integer
 *           readOnly: true
 *         NombreTipo:
 *           type: string
 *           maxLength: 100
 *         Activo:
 *           type: boolean
 *           default: true
 *           example: true
 *       required:
 *         - NombreTipo
 *     TipoMovimiento:
 *       type: object
 *       properties:
 *         IDTipoMovimiento:
 *           type: integer
 *           readOnly: true
 *         NombreMovimiento:
 *           type: string
 *           maxLength: 50
 *         Activo:
 *           type: boolean
 *           default: true
 *           example: true
 *       required:
 *         - NombreMovimiento
 *     TipoOrigenSemilla:
 *       type: object
 *       properties:
 *         IDTipoOrigen:
 *           type: integer
 *           readOnly: true
 *         NombreOrigen:
 *           type: string
 *           maxLength: 50
 *         Activo:
 *           type: boolean
 *           default: true
 *           example: true
 *       required:
 *         - NombreOrigen
 */

module.exports = router;
