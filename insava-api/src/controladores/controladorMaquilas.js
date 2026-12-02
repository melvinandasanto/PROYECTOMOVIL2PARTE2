const MaquilaSemilla = require('../modelos/maquilaSemilla');

const camposCrear = ['IDTransaccion','IDTipoOrigen','IDProducto','CantidadMaquilada','PrecioPorUnidad','FechaInicio','FechaEntrega','EstadoMaquila','Activo'];
const camposEditar = ['IDTransaccion','IDTipoOrigen','IDProducto','CantidadMaquilada','PrecioPorUnidad','FechaInicio','FechaEntrega','EstadoMaquila','Activo'];
const seleccionarCampos = (entrada, campos) => Object.fromEntries(
    Object.entries(entrada).filter(([campo]) => campos.includes(campo))
);

const listarMaquilas = async (req, res, next) => {
    try {
        const where = req.query.incluirInactivos === 'true' ? {} : { Activo: true };
        res.json(await MaquilaSemilla.findAll({ where }));
    } catch (error) { next(error); }
};

const obtenerMaquila = async (req, res, next) => {
    try {
        const registro = await MaquilaSemilla.findOne({ where: { IDMaquila: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        res.json(registro);
    } catch (error) { next(error); }
};

const crearMaquila = async (req, res, next) => {
    try {
        const entrada = req.body;
        const datos = seleccionarCampos(entrada, camposCrear);
        const registro = await MaquilaSemilla.create(datos);
        res.status(201).json(registro);
    } catch (error) { next(error); }
};

const actualizarMaquila = async (req, res, next) => {
    try {
        const registro = await MaquilaSemilla.findOne({ where: { IDMaquila: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        await registro.update(seleccionarCampos(req.body, camposEditar));
        res.json(registro);
    } catch (error) { next(error); }
};

const eliminarMaquila = async (req, res, next) => {
    try {
        const registro = await MaquilaSemilla.findOne({ where: { IDMaquila: req.params.id, Activo: true } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        await registro.update({ Activo: false });
        res.json({ mensaje: 'Registro desactivado correctamente' });
    } catch (error) { next(error); }
};

module.exports = {
    listarMaquilas,
    obtenerMaquila,
    crearMaquila,
    actualizarMaquila,
    eliminarMaquila
};
