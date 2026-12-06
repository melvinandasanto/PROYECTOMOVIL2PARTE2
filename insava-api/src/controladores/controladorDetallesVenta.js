const VentaProducto = require('../modelos/ventaProducto');
const Producto = require('../modelos/producto');

exports.listar = async (req, res, next) => {
    try {
        const where = req.query.incluirInactivos === 'true' ? {} : { Activo: true };
        if (req.query.transaccionId) where.IDTransaccion = req.query.transaccionId;
        return res.json(await VentaProducto.findAll({
            where, include: [Producto], order: [['IDVentaProducto', 'DESC']]
        }));
    } catch (error) { return next(error); }
};

exports.obtener = async (req, res, next) => {
    try {
        const detalle = await VentaProducto.findByPk(req.params.id, { include: [Producto] });
        if (!detalle) return res.status(404).json({ mensaje: 'Detalle de venta no encontrado' });
        return res.json(detalle);
    } catch (error) { return next(error); }
};
