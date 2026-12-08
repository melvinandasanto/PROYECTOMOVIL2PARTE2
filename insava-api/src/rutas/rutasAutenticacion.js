

const { Router } = require('express');
const { body, query } = require('express-validator');
const { rateLimit } = require('express-rate-limit');
const controladorAutenticacion = require('../controladores/controladorAutenticacion');
const { validarAutenticacion } = require('../configuraciones/passport');
const { validarSolicitud, contrasenaValida } = require('../configuraciones/validarSolicitud');

const router = Router();
const usuarioRequerido = body('usuario').isString().trim().notEmpty().isLength({ max: 150 })
    .withMessage('Ingresa tu usuario, correo o identidad. Usa hasta 150 caracteres.').bail()
    .if(valor => valor.includes('@')).isEmail().withMessage('Escribe una dirección de correo válida.');
const limitar = (max) => rateLimit({ windowMs: 15 * 60 * 1000, limit: max,
    handler: (req, res) => res.status(429).json({ error: 'Demasiadas solicitudes. Intente más tarde.' }) });
const limitarPin = limitar(3);

/**
 * @swagger
 * /api/v1/autenticacion/iniciar-sesion:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Iniciar sesión y obtener un token JWT
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Login'
 *           example:
 *             usuario: ''
 *             contrasena: ''
 *     responses:
 *       '200':
 *         description: Inicio de sesión exitoso; incluye el rol y un JWT
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InicioSesionRespuesta'
 *       '400':
 *         description: Datos incompletos
 *       '401':
 *         description: Credenciales inválidas
 *       '429':
 *         description: Límite temporal de solicitudes superado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.post('/iniciar-sesion', limitar(20), usuarioRequerido,
    body('contrasena').optional().isString().notEmpty().withMessage('Ingresa una contraseña.'),
    body('pin').optional().isString().matches(/^\d{6}$/).withMessage('El PIN debe tener seis dígitos.'),
    body().custom(({ contrasena, pin }) => Boolean(contrasena || pin))
        .withMessage('Debe enviar una contraseña o un PIN'),
    validarSolicitud, controladorAutenticacion.iniciarSesion);
/**
 * @swagger
 * /api/v1/autenticacion/cerrar-sesion:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Cerrar la sesión actual
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: todas
 *         required: false
 *         description: Cerrar todas las sesiones activas
 *         schema:
 *           type: boolean
 *     responses:
 *       '200':
 *         description: Sesión cerrada correctamente
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Token no proporcionado o inválido
 *       '404':
 *         description: No existe una sesión activa para cerrar
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.post('/cerrar-sesion', validarAutenticacion,
    query('todas').optional().isIn(['true', 'false']), validarSolicitud, controladorAutenticacion.cerrarSesion);

/**
 * @swagger
 * /api/v1/autenticacion/perfil:
 *   get:
 *     tags:
 *       - Autenticación
 *     summary: Obtener el perfil autenticado
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Perfil obtenido correctamente
 *       '401':
 *         description: Token no proporcionado o inválido
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.get('/perfil', validarAutenticacion, controladorAutenticacion.obtenerPerfil);
/**
 * @swagger
 * /api/v1/autenticacion/enviar-pin:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Enviar PIN temporal por correo
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EnviarPin'
 *     responses:
 *       '200':
 *         description: PIN temporal enviado correctamente
 *       '400':
 *         description: Datos de entrada inválidos
 *       '404':
 *         description: Usuario no encontrado o sin correo
 *       '429':
 *         description: Límite temporal de solicitudes superado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.post('/enviar-pin', limitarPin, usuarioRequerido, validarSolicitud, controladorAutenticacion.enviarPin);

/**
 * @swagger
 * /api/v1/autenticacion/perfil/enviar-pin:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Enviar un PIN al correo de la cuenta autenticada
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: PIN temporal enviado al correo de la cuenta
 *       '401':
 *         description: Sesión inexistente, vencida o revocada
 *       '404':
 *         description: La cuenta no tiene un correo disponible
 *       '429':
 *         description: Límite temporal de solicitudes superado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */
router.post('/perfil/enviar-pin', validarAutenticacion, limitarPin, controladorAutenticacion.enviarPin);
const validarPin = body('pin').isString().matches(/^\d{6}$/).withMessage('El PIN debe tener seis dígitos');
const validarNuevaContrasena = body('nuevaContrasena').custom(contrasenaValida)
    .withMessage('Usa al menos ocho caracteres sin contar los espacios de los extremos.');
/**
 * @swagger
 * /api/v1/autenticacion/recuperar:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Recuperar la contraseña con correo o identidad y PIN, sin JWT
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RecuperarContrasena'
 *     responses:
 *       '200':
 *         description: Contraseña actualizada; las sesiones anteriores quedan revocadas
 *       '400':
 *         description: Datos inválidos o PIN vencido
 *       '429':
 *         description: Demasiadas solicitudes
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.post('/recuperar', limitar(10), usuarioRequerido, validarPin, validarNuevaContrasena,
    validarSolicitud, controladorAutenticacion.recuperarContrasena);
/**
 * @swagger
 * /api/v1/autenticacion/contrasena:
 *   put:
 *     tags:
 *       - Autenticación
 *     summary: Actualizar contraseña con PIN temporal
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ActualizarContrasena'
 *     responses:
 *       '200':
 *         description: Contraseña actualizada correctamente
 *       '400':
 *         description: PIN incorrecto o datos inválidos
 *       '401':
 *         description: Token no proporcionado o inválido
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 */

router.put('/contrasena', validarAutenticacion, validarPin, validarNuevaContrasena,
    validarSolicitud, controladorAutenticacion.actualizarContrasena);

/**
 * @swagger
 * components:
 *   schemas:
 *     Login:
 *       type: object
 *       properties:
 *         usuario:
 *           type: string
 *           description: Nombre de usuario, número de identidad o correo electrónico
 *         contrasena:
 *           type: string
 *           format: password
 *           writeOnly: true
 *         pin:
 *           type: string
 *           format: password
 *           writeOnly: true
 *       required:
 *         - usuario
 *     InicioSesionRespuesta:
 *       type: object
 *       properties:
 *         mensaje:
 *           type: string
 *         token:
 *           type: string
 *           description: JWT para el botón Authorize; no lo compartas
 *         usuario:
 *           type: object
 *           properties:
 *             id:
 *               type: integer
 *             usuario:
 *               type: string
 *               description: Nombre de usuario
 *             nombre:
 *               type: string
 *             correo:
 *               type: string
 *               nullable: true
 *             rol:
 *               type: string
 *               enum:
 *                 - Administrador
 *                 - Empleado
 *     EnviarPin:
 *       type: object
 *       properties:
 *         usuario:
 *           type: string
 *           description: Nombre de usuario, número de identidad o correo electrónico
 *       required:
 *         - usuario
 *     ActualizarContrasena:
 *       type: object
 *       properties:
 *         pin:
 *           type: string
 *           format: password
 *         nuevaContrasena:
 *           type: string
 *           format: password
 *           minLength: 8
 *           writeOnly: true
 *       required:
 *         - pin
 *         - nuevaContrasena
 *     RecuperarContrasena:
 *       type: object
 *       properties:
 *         usuario:
 *           type: string
 *           description: Nombre de usuario, número de identidad o correo electrónico
 *         pin:
 *           type: string
 *           pattern: ^[0-9]{6}$
 *           description: PIN recibido por correo
 *         nuevaContrasena:
 *           type: string
 *           format: password
 *           minLength: 8
 *           writeOnly: true
 *       required:
 *         - usuario
 *         - pin
 *         - nuevaContrasena
 */

module.exports = router;
