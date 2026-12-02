const Cliente = require('../modelos/cliente');

const camposCrear = ['NumeroIdentidad','PrimerNombre','SegundoNombre','PrimerApellido','SegundoApellido','NumTel','Correo','Activo'];
const camposEditar = ['NumeroIdentidad','PrimerNombre','SegundoNombre','PrimerApellido','SegundoApellido','NumTel','Correo','Activo'];
const seleccionarCampos = (entrada, campos) => Object.fromEntries(
    Object.entries(entrada).filter(([campo]) => campos.includes(campo))
);

const listarClientes = async (req, res, next) => {
    try {
        const where = req.query.incluirInactivos === 'true' ? {} : { Activo: true };
        res.json(await Cliente.findAll({ where }));
    } catch (error) { next(error); }
};

const obtenerCliente = async (req, res, next) => {
    try {
        const registro = await Cliente.findOne({ where: { IDCliente: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        res.json(registro);
    } catch (error) { next(error); }
};

const crearCliente = async (req, res, next) => {
    try {
        const entrada = req.body;
        const datos = seleccionarCampos(entrada, camposCrear);
        const registro = await Cliente.create(datos);
        res.status(201).json(registro);
    } catch (error) { next(error); }
};

const actualizarCliente = async (req, res, next) => {
    try {
        const registro = await Cliente.findOne({ where: { IDCliente: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        await registro.update(seleccionarCampos(req.body, camposEditar));
        res.json(registro);
    } catch (error) { next(error); }
};

const eliminarCliente = async (req, res, next) => {
    try {
        const registro = await Cliente.findOne({ where: { IDCliente: req.params.id, Activo: true } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        await registro.update({ Activo: false });
        res.json({ mensaje: 'Registro desactivado correctamente' });
    } catch (error) { next(error); }
};

module.exports = {
    listarClientes,
    obtenerCliente,
    crearCliente,
    actualizarCliente,
    eliminarCliente
};
