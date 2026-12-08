


const express = require('express');
const { body } = require('express-validator');
const controladorUsuarios = require('../controladores/controladorUsuarios');
const { idPositivo, cuerpoNoVacio, validarSolicitud, nombreValido, identidadValida, correoGmail, contrasenaValida } = require('../configuraciones/validarSolicitud');

const {
    validarAutenticacion,
    permitirRoles
} = require('../configuraciones/passport');

const router = express.Router();
const camposUsuario = (crear) => [
    body('NumeroIdentidad')[crear ? 'exists' : 'optional']().custom(identidadValida)
        .withMessage('Escribe los 13 dígitos de la identidad hondureña, sin espacios ni guiones.'),
    body('NombreUsuario')[crear ? 'exists' : 'optional']().isString().trim()
        .matches(/^[A-Za-z][A-Za-z0-9._-]{2,49}$/).withMessage('Usa de 3 a 50 caracteres y empieza con una letra.'),
    body('PrimerNombre')[crear ? 'exists' : 'optional']().isString().trim().notEmpty().isLength({ max: 50 })
        .bail().custom(nombreValido).withMessage('Escribe un nombre sin números.'),
    body('PrimerApellido')[crear ? 'exists' : 'optional']().isString().trim().notEmpty().isLength({ max: 50 })
        .bail().custom(nombreValido).withMessage('Escribe un apellido sin números.'),
    body('SegundoNombre').optional({ values: 'null' }).isString().trim().isLength({ max: 50 })
        .bail().custom(valor => !valor || nombreValido(valor)).withMessage('Escribe un nombre sin números.'),
    body('SegundoApellido').optional({ values: 'null' }).isString().trim().isLength({ max: 50 })
        .bail().custom(valor => !valor || nombreValido(valor)).withMessage('Escribe un apellido sin números.'),
    correoGmail(crear),
    body('contrasena')[crear ? 'exists' : 'optional']().custom(contrasenaValida)
        .withMessage('Usa al menos ocho caracteres sin contar los espacios de los extremos.'),
    body('IDRol')[crear ? 'exists' : 'optional']().isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }).withMessage('Selecciona un rol válido.')
        .bail().custom(valor => typeof valor === 'number' || typeof valor === 'string')
        .withMessage('Selecciona un rol válido.')
];

// Proteger todas las rutas: solamente Administradores.
router.use(validarAutenticacion, permitirRoles('Administrador'));

/**
 * @swagger
 * /api/v1/usuarios:
 *   get:
 *     tags:
 *       - Usuarios
 *     summary: Listar usuarios
 *     responses:
 *       '200':
 *         description: Lista obtenida correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Usuario'
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '403':
 *         description: El usuario autenticado no tiene permiso para esta operación
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.get('/', controladorUsuarios.listarUsuarios);
/**
 * @swagger
 * /api/v1/usuarios/{id}:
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
 * /api/v1/usuarios/{id}:
 *   get:
 *     tags:
 *       - Usuarios
 *     summary: Obtener usuarios por ID
 *     responses:
 *       '200':
 *         description: Recurso obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Usuario'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '403':
 *         description: El usuario autenticado no tiene permiso para esta operación
 *       '404':
 *         description: Recurso no encontrado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.get('/:id', idPositivo, validarSolicitud, controladorUsuarios.obtenerUsuarioPorId);
/**
 * @swagger
 * /api/v1/usuarios:
 *   post:
 *     tags:
 *       - Usuarios
 *     summary: Crear usuarios
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CrearUsuario'
 *     responses:
 *       '201':
 *         description: Usuario guardado. Si se proporciono Correo, se intenta enviar un aviso de creacion; si falla, la respuesta incluye aviso.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 mensaje:
 *                   type: string
 *                 usuario:
 *                   $ref: '#/components/schemas/Usuario'
 *                 aviso:
 *                   type: string
 *                   description: Solo aparece cuando el correo no pudo enviarse.
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '403':
 *         description: El usuario autenticado no tiene permiso para esta operación
 *       '409':
 *         description: Datos duplicados o protección del último administrador
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.post('/', cuerpoNoVacio, camposUsuario(true), validarSolicitud, controladorUsuarios.crearUsuario);
/**
 * @swagger
 * /api/v1/usuarios/{id}:
 *   put:
 *     tags:
 *       - Usuarios
 *     summary: Actualizar usuarios
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Usuario'
 *     responses:
 *       '200':
 *         description: Recurso actualizado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Usuario'
 *       '400':
 *         description: Datos inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '403':
 *         description: El usuario autenticado no tiene permiso para esta operación
 *       '404':
 *         description: Recurso no encontrado
 *       '409':
 *         description: Datos duplicados o protección del último administrador
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.put('/:id', idPositivo, cuerpoNoVacio, camposUsuario(false), validarSolicitud, controladorUsuarios.actualizarUsuario);
/**
 * @swagger
 * /api/v1/usuarios/{id}:
 *   delete:
 *     tags:
 *       - Usuarios
 *     summary: Eliminar usuarios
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
 *         description: El usuario autenticado no tiene permiso para esta operación
 *       '404':
 *         description: Recurso no encontrado
 *       '409':
 *         description: Datos duplicados o protección del último administrador
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.delete('/:id', idPositivo, validarSolicitud, controladorUsuarios.eliminarUsuario);

/**
 * @swagger
 * components:
 *   schemas:
 *     Usuario:
 *       type: object
 *       properties:
 *         IDUsuario:
 *           type: integer
 *           readOnly: true
 *         NumeroIdentidad:
 *           type: string
 *           description: Para cambios, DNI hondureño de 13 dígitos sin separadores
 *         NombreUsuario:
 *           type: string
 *           maxLength: 50
 *         PrimerNombre:
 *           type: string
 *           maxLength: 50
 *         SegundoNombre:
 *           type: string
 *           maxLength: 50
 *           nullable: true
 *         PrimerApellido:
 *           type: string
 *           maxLength: 50
 *         SegundoApellido:
 *           type: string
 *           maxLength: 50
 *           nullable: true
 *         Correo:
 *           type: string
 *           format: email
 *           maxLength: 150
 *           nullable: true
 *           description: Cuando se cambia, debe ser una dirección @gmail.com. Los registros anteriores pueden tener otro valor.
 *         IDRol:
 *           type: integer
 *         Rol:
 *           $ref: '#/components/schemas/Rol'
 *         Activo:
 *           type: boolean
 *           default: true
 *           example: true
 *       required:
 *         - NumeroIdentidad
 *         - NombreUsuario
 *         - PrimerNombre
 *         - PrimerApellido
 *         - IDRol
 *     CrearUsuario:
 *       type: object
 *       properties:
 *         NumeroIdentidad:
 *           type: string
 *           pattern: '^[0-9]{13}$'
 *           description: DNI hondureño sin separadores
 *         NombreUsuario:
 *           type: string
 *           minLength: 3
 *           maxLength: 50
 *           pattern: ^[A-Za-z][A-Za-z0-9._-]{2,49}$
 *         PrimerNombre:
 *           type: string
 *           maxLength: 50
 *         SegundoNombre:
 *           type: string
 *           maxLength: 50
 *           nullable: true
 *         PrimerApellido:
 *           type: string
 *           maxLength: 50
 *         SegundoApellido:
 *           type: string
 *           maxLength: 50
 *           nullable: true
 *         Correo:
 *           type: string
 *           format: email
 *           maxLength: 150
 *           description: Dirección @gmail.com que recibe el aviso de alta y los PIN de recuperación.
 *         contrasena:
 *           type: string
 *           format: password
 *           minLength: 8
 *           writeOnly: true
 *         IDRol:
 *           type: integer
 *           description: ID de cualquier rol activo. Consultar GET /api/v1/catalogos/roles; solo Administrador puede modificar datos y los otros roles son de solo consulta.
 *       required:
 *         - NumeroIdentidad
 *         - NombreUsuario
 *         - PrimerNombre
 *         - PrimerApellido
 *         - Correo
 *         - contrasena
 *         - IDRol
 */

module.exports = router;
