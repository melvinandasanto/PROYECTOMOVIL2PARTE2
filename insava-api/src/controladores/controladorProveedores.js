const { Op } = require('sequelize');
const Proveedor = require('../modelos/proveedor');

const camposCrear = ['NombreProveedor','TelefonoProveedor','Activo'];
const camposEditar = ['NombreProveedor','TelefonoProveedor','Activo'];
const seleccionarCampos = (entrada, campos) => Object.fromEntries(
    Object.entries(entrada).filter(([campo]) => campos.includes(campo))
);

const listarProveedores = async (req, res, next) => {
    try {
        const where = req.query.incluirInactivos === 'true' ? {} : { Activo: true };
        if (req.query.buscar) where.NombreProveedor = { [Op.like]: `%${req.query.buscar}%` };
        res.json(await Proveedor.findAll({ where }));
    } catch (error) { next(error); }
};

const obtenerProveedor = async (req, res, next) => {
    try {
        const registro = await Proveedor.findOne({ where: { IDProveedor: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        res.json(registro);
    } catch (error) { next(error); }
};

const crearProveedor = async (req, res, next) => {
    try {
        const entrada = req.body;
        const datos = seleccionarCampos(entrada, camposCrear);
        const registro = await Proveedor.create(datos);
        res.status(201).json(registro);
    } catch (error) { next(error); }
};

const actualizarProveedor = async (req, res, next) => {
    try {
        const registro = await Proveedor.findOne({ where: { IDProveedor: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        await registro.update(seleccionarCampos(req.body, camposEditar));
        res.json(registro);
    } catch (error) { next(error); }
};

const eliminarProveedor = async (req, res, next) => {
    try {
        const registro = await Proveedor.findOne({ where: { IDProveedor: req.params.id, Activo: true } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        await registro.update({ Activo: false });
        res.json({ mensaje: 'Registro desactivado correctamente' });
    } catch (error) { next(error); }
};

module.exports = {
    listarProveedores,
    obtenerProveedor,
    crearProveedor,
    actualizarProveedor,
    eliminarProveedor
};
