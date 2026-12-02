

const { Router } = require('express');
const controladorAuditoria = require('../controladores/controladorAuditoria');
const { idPositivo, filtrosListado, validarSolicitud } = require('../configuraciones/validarSolicitud');

const router = Router();
/**
 * @swagger
 * /api/v1/auditoria:
 *   get:
 *     tags:
 *       - Auditoría
 *     summary: Listar registros de auditoría
 *     parameters:
 *       - in: query
 *         name: buscar
 *         required: false
 *         description: Texto a buscar
 *         schema:
 *           type: string
 *           maxLength: 100
 *     responses:
 *       '200':
 *         description: Registros obtenidos correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Auditoria'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '403':
 *         description: El usuario autenticado no tiene permiso para esta operación
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.get('/', filtrosListado, validarSolicitud, controladorAuditoria.listarAuditoria);
/**
 * @swagger
 * /api/v1/auditoria/{id}:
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
 * /api/v1/auditoria/{id}:
 *   get:
 *     tags:
 *       - Auditoría
 *     summary: Obtener registro de auditoría
 *     responses:
 *       '200':
 *         description: Registro obtenido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Auditoria'
 *       '400':
 *         description: Datos de entrada inválidos
 *       '401':
 *         description: Falta el JWT, es inválido o la sesión fue revocada
 *       '403':
 *         description: El usuario autenticado no tiene permiso para esta operación
 *       '404':
 *         description: Registro no encontrado
 *       '500':
 *         description: Error interno del servidor o del servicio de correo
 *     security:
 *       - bearerAuth: []
 */

router.get('/:id', idPositivo, validarSolicitud, controladorAuditoria.obtenerAuditoria);
/**
 * @swagger
 * components:
 *   schemas:
 *     Auditoria:
 *       type: object
 *       properties:
 *         IDAuditoria:
 *           type: integer
 *           readOnly: true
 *         IDUsuario:
 *           type: integer
 *           nullable: true
 *         Modulo:
 *           type: string
 *           maxLength: 80
 *         Accion:
 *           type: string
 *           maxLength: 30
 *         Entidad:
 *           type: string
 *           maxLength: 80
 *         EntidadId:
 *           type: integer
 *           nullable: true
 *         DatosAnteriores:
 *           type: object
 *           nullable: true
 *         DatosNuevos:
 *           type: object
 *           nullable: true
 *         Fecha:
 *           type: string
 *           format: date-time
 *         DireccionIP:
 *           type: string
 *           maxLength: 45
 *           nullable: true
 *       required:
 *         - Modulo
 *         - Accion
 *         - Entidad
 */

module.exports = router;
