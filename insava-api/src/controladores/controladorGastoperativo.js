const GastoOperativo = require('../modelos/gastoperativo');

const camposCrear = ['Fecha','TipoGasto','Descripcion','Monto','Usuario','Estado','Activo'];
const camposEditar = ['Fecha','TipoGasto','Descripcion','Monto','Usuario','Estado','Activo'];
const seleccionarCampos = (entrada, campos) => Object.fromEntries(
    Object.entries(entrada).filter(([campo]) => campos.includes(campo))
);

const listarGastos = async (req, res, next) => {
    try {
        const where = req.query.incluirInactivos === 'true' ? {} : { Activo: true };
        res.json(await GastoOperativo.findAll({ where }));
    } catch (error) { next(error); }
};

const obtenerGasto = async (req, res, next) => {
    try {
        const registro = await GastoOperativo.findOne({ where: { IDGasto: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        res.json(registro);
    } catch (error) { next(error); }
};

const crearGasto = async (req, res, next) => {
    try {
        const entrada = req.body;
        const datos = seleccionarCampos(entrada, camposCrear);
        const registro = await GastoOperativo.create(datos);
        res.status(201).json(registro);
    } catch (error) { next(error); }
};

const actualizarGasto = async (req, res, next) => {
    try {
        const registro = await GastoOperativo.findOne({ where: { IDGasto: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        await registro.update(seleccionarCampos(req.body, camposEditar));
        res.json(registro);
    } catch (error) { next(error); }
};

const eliminarGasto = async (req, res, next) => {
    try {
        const registro = await GastoOperativo.findOne({ where: { IDGasto: req.params.id, Activo: true } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        await registro.update({ Activo: false });
        res.json({ mensaje: 'Registro desactivado correctamente' });
    } catch (error) { next(error); }
};

module.exports = {
    listarGastos,
    obtenerGasto,
    crearGasto,
    actualizarGasto,
    eliminarGasto
};
