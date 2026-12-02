const { Op } = require('sequelize');
const Auditoria = require('../modelos/auditoria');

const listarAuditoria = async (req, res, next) => {
    try {
        const where = {};
        if (req.query.buscar) where.Modulo = { [Op.like]: `%${req.query.buscar}%` };
        res.json(await Auditoria.findAll({ where }));
    } catch (error) { next(error); }
};

const obtenerAuditoria = async (req, res, next) => {
    try {
        const registro = await Auditoria.findOne({ where: { IDAuditoria: req.params.id } });
        if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
        res.json(registro);
    } catch (error) { next(error); }
};

module.exports = { listarAuditoria, obtenerAuditoria };
