require('dotenv').config();
const crypto = require('crypto');
const passport = require('passport');
const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const jwt = require('jsonwebtoken');
const Usuario = require('../modelos/usuario');
const Rol = require('../modelos/rol');
const Sesion = require('../modelos/sesion');

const { CLAVE_TOKEN } = process.env;

if (!CLAVE_TOKEN || CLAVE_TOKEN.length < 32) {
    throw new Error('CLAVE_TOKEN no está definida o es demasiado corta (mínimo 32 caracteres)');
}

const ALGORITMO = 'HS256';
const EXPIRACION_DEFECTO = '10d';
const ESTADO_SESION_ACTIVA = 'activa';
const extraerToken = ExtractJwt.fromAuthHeaderAsBearerToken();
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const opts = {
    jwtFromRequest: extraerToken,
    secretOrKey: CLAVE_TOKEN,
    algorithms: [ALGORITMO],
    passReqToCallback: true
};

passport.use(new JwtStrategy(opts, async (req, payload, done) => {
    try {
        const usuarioId = payload.id;
        const token = extraerToken(req);
        if (!usuarioId || !token) {
            return done(null, false, { message: 'El token no contiene un identificador válido' });
        }

        const sesion = await Sesion.findOne({
            where: { usuarioId, token: hashToken(token), estado: ESTADO_SESION_ACTIVA }
        });
        if (!sesion) {
            return done(null, false, { message: 'Sesión cerrada o no registrada. Inicie sesión nuevamente' });
        }

        const usuario = await Usuario.findByPk(usuarioId, {
            include: [{ model: Rol }],
            attributes: { exclude: ['ClaveHash', 'PinHash', 'PinExpiraEn', 'PinIntentos'] }
        });
        if (!usuario) return done(null, false, { message: 'Usuario no encontrado' });
        if (!usuario.Activo) return done(null, false, { message: 'El usuario se encuentra inactivo o deshabilitado' });

        usuario.rol = usuario.Rol?.NombreRol;
        return done(null, usuario);
    } catch (error) {
        return done(error, false);
    }
}));

const getToken = (data) => jwt.sign(data, CLAVE_TOKEN, { algorithm: ALGORITMO, expiresIn: EXPIRACION_DEFECTO });

const validarAutenticacion = (req, res, next) => {
    passport.authenticate('jwt', { session: false }, (error, usuario, info) => {
        if (error) return res.status(500).json({ error: 'Error interno de autenticación' });
        if (!usuario) {
            const mensaje = info?.message || 'Token no proporcionado o inválido';
            return res.status(401).json({ error: mensaje, codigo: 'NO_AUTENTICADO' });
        }
        req.user = usuario;
        next();
    })(req, res, next);
};

const permitirRoles = (...roles) => (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Token no proporcionado o inválido', codigo: 'NO_AUTENTICADO' });
    if (!roles.includes(req.user.rol)) return res.status(403).json({ error: 'No tiene permisos para realizar esta acción', codigo: 'ACCESO_DENEGADO' });
    next();
};

const soloConsultaOAdministrador = (req, res, next) => {
    if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
    return permitirRoles('Administrador')(req, res, next);
};

module.exports = { 
    passport, 
    getToken, 
    validarAutenticacion, 
    permitirRoles, 
    soloConsultaOAdministrador,
    hashToken 
};
