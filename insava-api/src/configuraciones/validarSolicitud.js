const { body, param, query, validationResult } = require('express-validator');

const idPositivo = param('id').isInt({ min: 1, max: Number.MAX_SAFE_INTEGER })
    .withMessage('El ID debe ser un entero positivo');
const cuerpoNoVacio = body().isObject({ strict: true })
    .withMessage('El cuerpo debe ser un objeto JSON')
    .bail()
    .custom((valor) => Object.keys(valor).length > 0)
    .withMessage('Debe enviar al menos un campo');
const filtrosListado = [
    query('buscar').optional().isString().isLength({ max: 100 })
        .withMessage('La búsqueda debe ser texto de hasta 100 caracteres'),
    query('incluirInactivos').optional().isIn(['true', 'false'])
        .withMessage('incluirInactivos debe ser true o false')
];

function validarSolicitud(req, res, next) {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
        return res.status(400).json({
            errores: errores.array({ onlyFirstError: true }).map(({ path, msg }) => ({
                campo: path,
                mensaje: msg
            }))
        });
    }
    next();
}

const referenciaExistente = (Modelo) => async (id) => Boolean(await Modelo.findByPk(id));
const decimalDosLugares = (maxEnteros = 8) => (valor) =>
    new RegExp(`^\\d{1,${maxEnteros}}(?:\\.\\d{1,2})?$`).test(String(valor));

module.exports = { idPositivo, cuerpoNoVacio, filtrosListado, validarSolicitud, referenciaExistente, decimalDosLugares };
