const argon2 = require('argon2');
const moment = require('moment');
const { randomInt } = require('crypto');
const db = require('../configuraciones/db');
const Usuario = require('../modelos/usuario');
const Rol = require('../modelos/rol');
const Sesion = require('../modelos/sesion');
const BitacoraAcceso = require('../modelos/bitacoraAcceso');
const { getToken, hashToken } = require('../configuraciones/passport');
const { obtenerTokenDeRequest } = require('../utilerias/autenticacion');
const { enviarCorreo } = require('../configuraciones/correo');
const { erroresDeSolicitud, responderCampo } = require('../configuraciones/validarSolicitud');

const buscarUsuario = async (identificador, opciones = {}) => {
    const buscar = (where) => Usuario.findOne({ where, include: [{ model: Rol }], ...opciones });
    if (identificador.includes('@')) return buscar({ Correo: identificador.trim().toLowerCase() });
    if (!/^\d+$/.test(identificador)) {
        const porNombre = await buscar({ NombreUsuario: identificador });
        if (porNombre) return porNombre;
    }
    return buscar({ NumeroIdentidad: identificador });
};

const validarEntrada = (req, res) => {
    const errores = erroresDeSolicitud(req);
    if (errores.length) {
        res.status(400).json({ errores });
        return false;
    }
    return true;
};

const registrarAcceso = async (identificador, exitoso, estadoUsuario) => {
    try {
        await BitacoraAcceso.create({
            usuario: identificador,
            fecha_hora: new Date(),
            status_usuario: estadoUsuario,
            intento_exitoso: exitoso
        });
    } catch (error) {
        console.error('Error al registrar acceso en bitácora:', error);
    }
};

exports.iniciarSesion = async (req, res) => {
    if (!validarEntrada(req, res)) return;
    const { usuario: identificador, contrasena, pin } = req.body;

    try {
        const usuario = await buscarUsuario(identificador);
        if (!usuario || !usuario.Activo) {
            await registrarAcceso(
                identificador,
                false,
                usuario && !usuario.Activo ? 'Inactivo' : 'No existe'
            );

            return res.status(401).json({
                error: 'Credenciales inválidas',
                codigo: 'CREDENCIALES_INVALIDAS'
            });
        }

        let credencialesValidas = false;
        if (contrasena && usuario.ClaveHash) {
            credencialesValidas = await argon2.verify(usuario.ClaveHash, contrasena).catch(() => false);
        }
        if (!credencialesValidas && pin && usuario.PinHash) {
            const pinVigente = usuario.PinExpiraEn && new Date(usuario.PinExpiraEn) > new Date() && usuario.PinIntentos < 5;
            if (pinVigente) {
                credencialesValidas = await argon2.verify(usuario.PinHash, pin).catch(() => false);
                if (credencialesValidas) {
                    usuario.PinHash = null;
                    usuario.PinExpiraEn = null;
                    usuario.PinIntentos = 0;
                    await usuario.save();
                } else {
                    usuario.PinIntentos += 1;
                    await usuario.save();
                }
            }
        }
        if (!credencialesValidas) {
            await registrarAcceso(identificador, false, 'Activo');

            return res.status(401).json({
                error: 'Credenciales inválidas',
                codigo: 'CREDENCIALES_INVALIDAS'
            });
        }

        const payload = {
            id: usuario.IDUsuario,
            usuario: usuario.NombreUsuario,
            nombre: [usuario.PrimerNombre, usuario.PrimerApellido].filter(Boolean).join(' '),
            correo: usuario.Correo,
            rol: usuario.Rol?.NombreRol
        };
        const token = getToken(payload);

        await Sesion.update(
            { estado: 'cerrada', fechaFin: new Date() },
            { where: { usuarioId: usuario.IDUsuario, estado: 'activa' } }
        );
        await Sesion.create({
            usuarioId: usuario.IDUsuario,
            token: hashToken(token),
            ip: req.ip || req.socket.remoteAddress || '127.0.0.1',
            estado: 'activa'
        });
        await registrarAcceso(identificador, true, 'Activo');

        return res.json({ mensaje: 'Inicio de sesión exitoso', token, usuario: payload });
    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        return res.status(500).json({ error: 'Error interno al procesar el inicio de sesión' });
    }
};

exports.cerrarSesion = async (req, res) => {
    try {
        const cerrarTodas = req.query.todas === 'true';
        const where = { usuarioId: req.user.IDUsuario, estado: 'activa' };
        if (!cerrarTodas) where.token = hashToken(obtenerTokenDeRequest(req));

        const [cerradas] = await Sesion.update(
            { estado: cerrarTodas ? 'revocada' : 'cerrada', fechaFin: new Date() },
            { where }
        );
        if (cerradas === 0) return res.status(404).json({ error: 'No se encontró una sesión activa para cerrar' });
        return res.json({ mensaje: cerrarTodas ? `Se cerraron ${cerradas} sesión(es) correctamente` : 'Sesión cerrada correctamente' });
    } catch (error) {
        console.error('Error al cerrar sesión:', error);
        return res.status(500).json({ error: 'Error interno al cerrar la sesión' });
    }
};



exports.obtenerPerfil = (req, res) => res.json({
    mensaje: 'Usuario autenticado correctamente',
    usuario: { ...req.user.toJSON(), rol: req.user.rol }
});

exports.enviarPin = async (req, res) => {
    if (!validarEntrada(req, res)) return;
    let usuario;
    let pinHash;
    try {
        usuario = req.user
            ? await Usuario.findByPk(req.user.IDUsuario)
            : await buscarUsuario(req.body.usuario);
        if (!usuario || !usuario.Activo || !usuario.Correo) {
            return res.status(404).json({ error: 'Usuario no encontrado o sin correo registrado' });
        }

        const pin = String(randomInt(100000, 1000000));
        pinHash = await argon2.hash(pin, { type: argon2.argon2id });
        usuario.PinHash = pinHash;
        usuario.PinExpiraEn = moment().add(10, 'minutes').toDate();
        usuario.PinIntentos = 0;
        await usuario.save();
        await enviarCorreo(usuario.Correo, 'PIN temporal de autenticación INSAVA', `Hola ${usuario.PrimerNombre},\n\nTu PIN temporal es: ${pin}.`);
        return res.json({ mensaje: 'PIN temporal enviado correctamente' });
    } catch (error) {
        if (usuario && pinHash) {
            await Usuario.update(
                { PinHash: null, PinExpiraEn: null, PinIntentos: 0 },
                { where: { IDUsuario: usuario.IDUsuario, PinHash: pinHash } }
            ).catch(() => undefined);
        }
        console.error('Error al enviar PIN:', error.code || error.name);
        return res.status(500).json({ error: 'Error al enviar el PIN por correo electrónico' });
    }
};

const actualizarContrasenaConPin = async (req, res, usuarioAutenticado) => {
    if (!validarEntrada(req, res)) return;
    try {
        const resultado = await db.transaction(async (transaction) => {
            const usuario = usuarioAutenticado
                ? await Usuario.findByPk(req.user.IDUsuario, { transaction, lock: transaction.LOCK.UPDATE })
                : await buscarUsuario(req.body.usuario, { transaction, lock: transaction.LOCK.UPDATE });

            const pinVigente = usuario?.Activo && usuario.PinHash && usuario.PinExpiraEn
                && new Date(usuario.PinExpiraEn) > new Date() && usuario.PinIntentos < 5;
            const pinValido = pinVigente && await argon2.verify(usuario.PinHash, req.body.pin).catch(() => false);
            if (!pinValido) {
                if (pinVigente) {
                    usuario.PinIntentos += 1;
                    await usuario.save({ transaction });
                }
                return null;
            }

            usuario.ClaveHash = await argon2.hash(req.body.nuevaContrasena, { type: argon2.argon2id });
            usuario.PinHash = null;
            usuario.PinExpiraEn = null;
            usuario.PinIntentos = 0;
            await usuario.save({ transaction });
            await Sesion.update(
                { estado: 'revocada', fechaFin: new Date() },
                { where: { usuarioId: usuario.IDUsuario, estado: 'activa' }, transaction }
            );
            return { correo: usuario.Correo, nombre: usuario.PrimerNombre };
        });

        if (!resultado) return responderCampo(res, 'pin', 'PIN incorrecto o vencido. Solicita otro si ya expiró.');
        if (resultado.correo) {
            try {
                await enviarCorreo(resultado.correo, 'Contraseña actualizada - INSAVA',
                    `Hola ${resultado.nombre},\n\nLa contraseña de tu cuenta fue actualizada.`);
            } catch (error) {
                console.error('No se pudo enviar la confirmación:', error);
                return res.json({ mensaje: 'Contraseña actualizada correctamente', aviso: 'No se pudo enviar el correo de confirmación' });
            }
        }
        return res.json({ mensaje: 'Contraseña actualizada correctamente' });
    } catch (error) {
        console.error('Error al actualizar contraseña:', error);
        return res.status(500).json({ error: 'Error al actualizar la contraseña' });
    }
};

exports.actualizarContrasena = (req, res) => actualizarContrasenaConPin(req, res, true);
exports.recuperarContrasena = (req, res) => actualizarContrasenaConPin(req, res, false);
