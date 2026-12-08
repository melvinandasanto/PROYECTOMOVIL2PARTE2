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

function erroresDeSolicitud(req) {
    return validationResult(req).array({ onlyFirstError: true }).map(({ path, msg }) => ({ campo: path, mensaje: msg }));
}

function validarSolicitud(req, res, next) {
    const errores = erroresDeSolicitud(req);
    if (errores.length) return res.status(400).json({ errores });
    next();
}

const referenciaExistente = (Modelo) => async (id) => Boolean(await Modelo.findByPk(id));
const decimalDosLugares = (maxEnteros = 8) => (valor) =>
    (typeof valor === 'number' || typeof valor === 'string') &&
    new RegExp(`^\\d{1,${maxEnteros}}(?:\\.\\d{1,2})?$`).test(String(valor));

const nombreValido = (valor) => /^\p{L}[\p{L}\p{M} .’'-]*$/u.test(valor);
const identidadValida = (valor) => typeof valor === 'string' && /^\d{13}$/.test(valor);
const telefonoValido = (valor) => typeof valor === 'string' && /^\d{8}$/.test(valor);
const correoGmailValido = (valor) => typeof valor === 'string' && valor.length <= 150 &&
    /^[a-z\d]+(?:\.[a-z\d]+)*(?:\+[a-z\d_-]+(?:\.[a-z\d_-]+)*)?@gmail\.com$/i.test(valor);
function correoGmail(crear) {
    const campo = body('Correo');
    if (!crear) campo.optional();
    return campo.custom((valor) => typeof valor === 'string' && Boolean(valor.trim()))
        .withMessage('Escribe el correo de Gmail.').bail().trim()
        .custom(correoGmailValido).withMessage('Escribe una dirección válida que termine en @gmail.com y tenga hasta 150 caracteres.')
        .bail().customSanitizer((valor) => valor.toLowerCase());
}
const contrasenaValida = (valor) => typeof valor === 'string' && valor.trim().length >= 8;
const responderCampo = (res, campo, mensaje, estado = 400) =>
    res.status(estado).json({ mensaje, errores: [{ campo, mensaje }] });

module.exports = {
    idPositivo, cuerpoNoVacio, filtrosListado, validarSolicitud, erroresDeSolicitud, responderCampo,
    referenciaExistente, decimalDosLugares, nombreValido, identidadValida, telefonoValido,
    correoGmail, correoGmailValido, contrasenaValida
};
