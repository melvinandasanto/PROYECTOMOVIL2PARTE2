const { Op } = require('sequelize');
const Rol = require('../modelos/rol');
const MetodoPago = require('../modelos/metodoPago');
const TipoTransaccion = require('../modelos/tipoTransaccion');
const TipoMovimiento = require('../modelos/tipoMovimiento');
const TipoOrigen = require('../modelos/tipoOrigenSemilla');
const Usuario = require('../modelos/usuario');
const Transaccion = require('../modelos/transaccion');
const MovimientoProducto = require('../modelos/movimientoProducto');
const MaquilaSemilla = require('../modelos/maquilaSemilla');

const catalogos = {
    rol: { modelo: Rol, id: 'IDRol', nombre: 'NombreRol', reservados: ['Administrador', 'Empleado'], referencia: Usuario },
    metodoPago: { modelo: MetodoPago, id: 'IDMetodoPago', nombre: 'NombreMetodo', reservados: ['Contado', 'Crédito'], referencia: Transaccion },
    tipoTransaccion: { modelo: TipoTransaccion, id: 'IDTipoTransaccion', nombre: 'NombreTipo', reservados: ['Venta de producto', 'Maquila'], referencia: Transaccion },
    tipoMovimiento: { modelo: TipoMovimiento, id: 'IDTipoMovimiento', nombre: 'NombreMovimiento', reservados: ['Ingreso', 'Salida'], referencia: MovimientoProducto },
    tipoOrigen: { modelo: TipoOrigen, id: 'IDTipoOrigen', nombre: 'NombreOrigen', reservados: ['Stock', 'Cliente'], referencia: MaquilaSemilla }
};

async function crearCatalogo(req, res, next, config) {
    try {
        const nombre = req.body[config.nombre].trim();
        const existente = await config.modelo.findOne({ where: { [config.nombre]: nombre } });
        if (existente) return res.status(409).json({ mensaje: 'El nombre ya existe en este catálogo' });
        const registro = await config.modelo.create({ [config.nombre]: nombre, Activo: true });
        return res.status(201).json(registro);
    } catch (error) { return next(error); }
}

async function actualizarCatalogo(req, res, next, config) {
    try {
        const registro = await config.modelo.findOne({ where: { [config.id]: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        const nombreActual = registro[config.nombre];
        const nuevoNombre = req.body[config.nombre];
        const desactivar = req.body.Activo === false;
        if (config.reservados.includes(nombreActual) && ((nuevoNombre && nuevoNombre !== nombreActual) || desactivar)) {
            return res.status(409).json({ mensaje: 'Este valor es necesario para el funcionamiento del sistema' });
        }
        if (nuevoNombre && nuevoNombre !== nombreActual) {
            const existente = await config.modelo.findOne({ where: { [config.nombre]: nuevoNombre } });
            if (existente) return res.status(409).json({ mensaje: 'El nombre ya existe en este catálogo' });
        }
        if (desactivar && await config.referencia.count({ where: { [config.id]: registro[config.id] } }) > 0) {
            return res.status(409).json({ mensaje: 'El valor está en uso y no se puede desactivar' });
        }
        const cambios = {};
        if (nuevoNombre !== undefined) cambios[config.nombre] = nuevoNombre;
        if (req.body.Activo !== undefined) cambios.Activo = req.body.Activo;
        await registro.update(cambios);
        return res.json(registro);
    } catch (error) { return next(error); }
}

async function eliminarCatalogo(req, res, next, config) {
    try {
        const registro = await config.modelo.findOne({ where: { [config.id]: req.params.id, Activo: true } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        if (config.reservados.includes(registro[config.nombre])) {
            return res.status(409).json({ mensaje: 'Este valor es necesario para el funcionamiento del sistema' });
        }
        if (await config.referencia.count({ where: { [config.id]: registro[config.id] } }) > 0) {
            return res.status(409).json({ mensaje: 'El valor está en uso y no se puede desactivar' });
        }
        await registro.update({ Activo: false });
        return res.json({ mensaje: 'Registro desactivado correctamente' });
    } catch (error) { return next(error); }
}

const listarRoles = async (req, res, next) => {
    try {
        const where = req.query.incluirInactivos === 'true' ? {} : { Activo: true };
        res.json(await Rol.findAll({ where }));
    } catch (error) { next(error); }
};

const obtenerRol = async (req, res, next) => {
    try {
        const registro = await Rol.findOne({ where: { IDRol: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        res.json(registro);
    } catch (error) { next(error); }
};

const listarMetodosPago = async (req, res, next) => {
    try {
        const where = req.query.incluirInactivos === 'true' ? {} : { Activo: true };
        if (req.query.buscar) where.NombreMetodo = { [Op.like]: `%${req.query.buscar}%` };
        res.json(await MetodoPago.findAll({ where }));
    } catch (error) { next(error); }
};

const obtenerMetodoPago = async (req, res, next) => {
    try {
        const registro = await MetodoPago.findOne({ where: { IDMetodoPago: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        res.json(registro);
    } catch (error) { next(error); }
};

const listarTiposTransaccion = async (req, res, next) => {
    try {
        const where = req.query.incluirInactivos === 'true' ? {} : { Activo: true };
        if (req.query.buscar) where.NombreTipo = { [Op.like]: `%${req.query.buscar}%` };
        res.json(await TipoTransaccion.findAll({ where }));
    } catch (error) { next(error); }
};

const obtenerTipoTransaccion = async (req, res, next) => {
    try {
        const registro = await TipoTransaccion.findOne({ where: { IDTipoTransaccion: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        res.json(registro);
    } catch (error) { next(error); }
};

const listarTiposMovimiento = async (req, res, next) => {
    try {
        const where = req.query.incluirInactivos === 'true' ? {} : { Activo: true };
        if (req.query.buscar) where.NombreMovimiento = { [Op.like]: `%${req.query.buscar}%` };
        res.json(await TipoMovimiento.findAll({ where }));
    } catch (error) { next(error); }
};

const obtenerTipoMovimiento = async (req, res, next) => {
    try {
        const registro = await TipoMovimiento.findOne({ where: { IDTipoMovimiento: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        res.json(registro);
    } catch (error) { next(error); }
};

const listarTiposOrigen = async (req, res, next) => {
    try {
        const where = req.query.incluirInactivos === 'true' ? {} : { Activo: true };
        if (req.query.buscar) where.NombreOrigen = { [Op.like]: `%${req.query.buscar}%` };
        res.json(await TipoOrigen.findAll({ where }));
    } catch (error) { next(error); }
};

const obtenerTipoOrigen = async (req, res, next) => {
    try {
        const registro = await TipoOrigen.findOne({ where: { IDTipoOrigen: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        res.json(registro);
    } catch (error) { next(error); }
};

const crearRol = (req, res, next) => crearCatalogo(req, res, next, catalogos.rol);
const actualizarRol = (req, res, next) => actualizarCatalogo(req, res, next, catalogos.rol);
const eliminarRol = (req, res, next) => eliminarCatalogo(req, res, next, catalogos.rol);
const crearMetodoPago = (req, res, next) => crearCatalogo(req, res, next, catalogos.metodoPago);
const actualizarMetodoPago = (req, res, next) => actualizarCatalogo(req, res, next, catalogos.metodoPago);
const eliminarMetodoPago = (req, res, next) => eliminarCatalogo(req, res, next, catalogos.metodoPago);
const crearTipoTransaccion = (req, res, next) => crearCatalogo(req, res, next, catalogos.tipoTransaccion);
const actualizarTipoTransaccion = (req, res, next) => actualizarCatalogo(req, res, next, catalogos.tipoTransaccion);
const eliminarTipoTransaccion = (req, res, next) => eliminarCatalogo(req, res, next, catalogos.tipoTransaccion);
const crearTipoMovimiento = (req, res, next) => crearCatalogo(req, res, next, catalogos.tipoMovimiento);
const actualizarTipoMovimiento = (req, res, next) => actualizarCatalogo(req, res, next, catalogos.tipoMovimiento);
const eliminarTipoMovimiento = (req, res, next) => eliminarCatalogo(req, res, next, catalogos.tipoMovimiento);
const crearTipoOrigen = (req, res, next) => crearCatalogo(req, res, next, catalogos.tipoOrigen);
const actualizarTipoOrigen = (req, res, next) => actualizarCatalogo(req, res, next, catalogos.tipoOrigen);
const eliminarTipoOrigen = (req, res, next) => eliminarCatalogo(req, res, next, catalogos.tipoOrigen);

module.exports = {
    listarRoles,
    obtenerRol,
    listarMetodosPago,
    obtenerMetodoPago,
    listarTiposTransaccion,
    obtenerTipoTransaccion,
    listarTiposMovimiento,
    obtenerTipoMovimiento,
    listarTiposOrigen,
    obtenerTipoOrigen,
    crearRol, actualizarRol, eliminarRol,
    crearMetodoPago, actualizarMetodoPago, eliminarMetodoPago,
    crearTipoTransaccion, actualizarTipoTransaccion, eliminarTipoTransaccion,
    crearTipoMovimiento, actualizarTipoMovimiento, eliminarTipoMovimiento,
    crearTipoOrigen, actualizarTipoOrigen, eliminarTipoOrigen
};
