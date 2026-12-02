const Transaccion = require('../modelos/transaccion');
const VentaProducto = require('../modelos/ventaProducto');
const MovimientoProducto = require('../modelos/movimientoProducto');
const MaquilaSemilla = require('../modelos/maquilaSemilla');

async function tieneOperacionesVinculadas(id) {
    const cantidades = await Promise.all([
        VentaProducto.count({ where: { IDTransaccion: id } }),
        MovimientoProducto.count({ where: { IDTransaccion: id } }),
        MaquilaSemilla.count({ where: { IDTransaccion: id } })
    ]);
    return cantidades.some(cantidad => cantidad > 0);
}

const camposCrear = ['IDCliente','FechaEntrada','FechaSalida','FechaCreacion','IDMetodoPago','IDTipoTransaccion','IDUsuario','Estado','Total','Activo'];
const camposEditar = ['IDCliente','FechaEntrada','FechaSalida','FechaCreacion','IDMetodoPago','IDTipoTransaccion','Estado','Total','Activo'];
const seleccionarCampos = (entrada, campos) => Object.fromEntries(
    Object.entries(entrada).filter(([campo]) => campos.includes(campo))
);

const listarTransacciones = async (req, res, next) => {
    try {
        const where = req.query.incluirInactivos === 'true' ? {} : { Activo: true };
        res.json(await Transaccion.findAll({ where }));
    } catch (error) { next(error); }
};

const obtenerTransaccion = async (req, res, next) => {
    try {
        const registro = await Transaccion.findOne({ where: { IDTransaccion: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        res.json(registro);
    } catch (error) { next(error); }
};

const crearTransaccion = async (req, res, next) => {
    try {
        const entrada = { ...req.body, IDUsuario: req.user?.IDUsuario };
        const datos = seleccionarCampos(entrada, camposCrear);
        const registro = await Transaccion.create(datos);
        res.status(201).json(registro);
    } catch (error) { next(error); }
};

const actualizarTransaccion = async (req, res, next) => {
    try {
        const registro = await Transaccion.findOne({ where: { IDTransaccion: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        if (await tieneOperacionesVinculadas(registro.IDTransaccion)) {
            return res.status(409).json({ mensaje: 'La transacción tiene operaciones vinculadas; edítalas en su módulo' });
        }
        await registro.update(seleccionarCampos(req.body, camposEditar));
        res.json(registro);
    } catch (error) { next(error); }
};

const eliminarTransaccion = async (req, res, next) => {
    try {
        const registro = await Transaccion.findOne({ where: { IDTransaccion: req.params.id, Activo: true } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        if (await tieneOperacionesVinculadas(registro.IDTransaccion)) {
            return res.status(409).json({ mensaje: 'La transacción tiene operaciones vinculadas; cancélalas en su módulo' });
        }
        await registro.update({ Activo: false });
        res.json({ mensaje: 'Registro desactivado correctamente' });
    } catch (error) { next(error); }
};

module.exports = {
    listarTransacciones,
    obtenerTransaccion,
    crearTransaccion,
    actualizarTransaccion,
    eliminarTransaccion
};
