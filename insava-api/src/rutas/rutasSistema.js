

const { Router } = require('express');
const router = Router();

/**
 * @swagger
 * /:
 *   get:
 *     tags:
 *       - Sistema
 *     summary: Comprobar estado de la API
 *     security: []
 *     responses:
 *       '200':
 *         description: API disponible
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 mensaje:
 *                   type: string
 *                 estado:
 *                   type: string
 */

router.get('/', (req, res) => {
    res.json({
        mensaje: 'Bienvenido a la API de INSAVA',
        estado: 'Servidor funcionando correctamente'
    });
});

module.exports = router;
