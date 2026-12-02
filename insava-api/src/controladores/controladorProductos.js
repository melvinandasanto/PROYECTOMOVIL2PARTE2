const { Op } = require('sequelize');
const Producto = require('../modelos/producto');

const camposCrear = ['Categoria','Nombre','Cantidad','PrecioUnitario','PorcentajeGerminacion','PrecioMaquila','IDProveedor','Activo'];
const camposEditar = ['Categoria','Nombre','Cantidad','PrecioUnitario','PorcentajeGerminacion','PrecioMaquila','IDProveedor','Activo'];
const seleccionarCampos = (entrada, campos) => Object.fromEntries(
    Object.entries(entrada).filter(([campo]) => campos.includes(campo))
);

const listarProductos = async (req, res, next) => {
    try {
        const where = req.query.incluirInactivos === 'true' ? {} : { Activo: true };
        if (req.query.buscar) where.Nombre = { [Op.like]: `%${req.query.buscar}%` };
        res.json(await Producto.findAll({ where }));
    } catch (error) { next(error); }
};

const obtenerProducto = async (req, res, next) => {
    try {
        const registro = await Producto.findOne({ where: { IDProducto: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        res.json(registro);
    } catch (error) { next(error); }
};

const crearProducto = async (req, res, next) => {
    try {
        const entrada = req.body;
        const datos = seleccionarCampos(entrada, camposCrear);
        const registro = await Producto.create(datos);
        res.status(201).json(registro);
    } catch (error) { next(error); }
};

const actualizarProducto = async (req, res, next) => {
    try {
        const registro = await Producto.findOne({ where: { IDProducto: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        await registro.update(seleccionarCampos(req.body, camposEditar));
        res.json(registro);
    } catch (error) { next(error); }
};

const eliminarProducto = async (req, res, next) => {
    try {
        const registro = await Producto.findOne({ where: { IDProducto: req.params.id, Activo: true } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        await registro.update({ Activo: false });
        res.json({ mensaje: 'Registro desactivado correctamente' });
    } catch (error) { next(error); }
};

module.exports = {
    listarProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
};
