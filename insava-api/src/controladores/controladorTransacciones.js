const Transaccion = require('../modelos/transaccion');

const listarTransacciones = async (req, res, next) => {
    try {
        const where = req.query.incluirInactivos === 'true' ? {} : { Activo: true };
        res.json(await Transaccion.findAll({ where, order: [['IDTransaccion', 'DESC']] }));
    } catch (error) { next(error); }
};

const obtenerTransaccion = async (req, res, next) => {
    try {
        const registro = await Transaccion.findByPk(req.params.id);
        if (!registro) return res.status(404).json({ mensaje: 'Transacción no encontrada' });
        res.json(registro);
    } catch (error) { next(error); }
};

module.exports = { listarTransacciones, obtenerTransaccion };
