const db = require('../configuraciones/db');
const { Op } = require('sequelize');
const Transaccion = require('../modelos/transaccion');
const TipoTransaccion = require('../modelos/tipoTransaccion');
const VentaProducto = require('../modelos/ventaProducto');
const MovimientoProducto = require('../modelos/movimientoProducto');
const TipoMovimiento = require('../modelos/tipoMovimiento');
const Producto = require('../modelos/producto');

async function buscarVenta(id, transaction) {
    const tipo = await TipoTransaccion.findOne({ where: { NombreTipo: 'Venta de producto' }, transaction });
    if (!tipo) return null;
    return Transaccion.findOne({
        where: { IDTransaccion: id, IDTipoTransaccion: tipo.IDTipoTransaccion, Activo: true,
            Estado: { [Op.ne]: 'Cancelada' } },
        transaction, lock: transaction?.LOCK.UPDATE
    });
}

async function buscarMovimiento(detalle, transaction) {
    const tipoSalida = await TipoMovimiento.findOne({ where: { NombreMovimiento: 'Salida' }, transaction });
    if (!tipoSalida) return null;
    const movimientos = await MovimientoProducto.findAll({
        where: { IDTransaccion: detalle.IDTransaccion, IDProducto: detalle.IDProducto,
            IDTipoMovimiento: tipoSalida.IDTipoMovimiento, Descripcion: 'Venta de producto', Activo: true },
        transaction, lock: transaction.LOCK.UPDATE
    });
    if (movimientos.length !== 1 || Number(movimientos[0].CantidadMovida) !== Number(detalle.CantidadVendida)) return null;
    return movimientos[0];
}

exports.listar = async (req, res, next) => {
    try {
        const where = req.query.incluirInactivos === 'true' ? {} : { Activo: true };
        if (req.query.transaccionId) where.IDTransaccion = req.query.transaccionId;
        return res.json(await VentaProducto.findAll({ where, include: [Producto], order: [['IDVentaProducto', 'DESC']] }));
    } catch (error) { return next(error); }
};

exports.obtener = async (req, res, next) => {
    try {
        const detalle = await VentaProducto.findByPk(req.params.id, { include: [Producto] });
        if (!detalle) return res.status(404).json({ mensaje: 'Detalle de venta no encontrado' });
        return res.json(detalle);
    } catch (error) { return next(error); }
};

exports.crear = async (req, res, next) => {
    const transaction = await db.transaction();
    try {
        const venta = await buscarVenta(req.body.IDTransaccion, transaction);
        if (!venta) { await transaction.rollback(); return res.status(404).json({ mensaje: 'Venta activa no encontrada' }); }
        const existente = await VentaProducto.findOne({
            where: { IDTransaccion: venta.IDTransaccion, IDProducto: req.body.IDProducto, Activo: true }, transaction
        });
        if (existente) { await transaction.rollback(); return res.status(409).json({ mensaje: 'El producto ya está en esta venta' }); }
        const producto = await Producto.findOne({
            where: { IDProducto: req.body.IDProducto, Activo: true }, transaction, lock: transaction.LOCK.UPDATE
        });
        const cantidad = Number(req.body.CantidadVendida);
        if (!producto) { await transaction.rollback(); return res.status(404).json({ mensaje: 'Producto activo no encontrado' }); }
        if (Number(producto.Cantidad) < cantidad) { await transaction.rollback(); return res.status(400).json({ mensaje: 'Inventario insuficiente' }); }
        const tipoSalida = await TipoMovimiento.findOne({ where: { NombreMovimiento: 'Salida', Activo: true }, transaction });
        if (!tipoSalida) { await transaction.rollback(); return res.status(409).json({ mensaje: 'Falta el tipo de movimiento Salida' }); }
        const precio = Number(producto.PrecioUnitario);
        const subtotal = Number((cantidad * precio).toFixed(2));
        const detalle = await VentaProducto.create({ IDTransaccion: venta.IDTransaccion,
            IDProducto: producto.IDProducto, CantidadVendida: cantidad,
            PrecioUnitarioAplicado: precio, Subtotal: subtotal, TotalVenta: subtotal }, { transaction });
        await MovimientoProducto.create({ IDTransaccion: venta.IDTransaccion, IDProducto: producto.IDProducto,
            IDTipoMovimiento: tipoSalida.IDTipoMovimiento, CantidadMovida: cantidad,
            Descripcion: 'Venta de producto' }, { transaction });
        await producto.update({ Cantidad: Number(producto.Cantidad) - cantidad }, { transaction });
        await venta.update({ Total: Number(venta.Total) + subtotal }, { transaction });
        await transaction.commit();
        return res.status(201).json(detalle);
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        return next(error);
    }
};

exports.actualizar = async (req, res, next) => {
    const transaction = await db.transaction();
    try {
        const actual = await VentaProducto.findByPk(req.params.id, { transaction });
        const venta = actual && await buscarVenta(actual.IDTransaccion, transaction);
        if (!actual || !actual.Activo || !venta) { await transaction.rollback(); return res.status(404).json({ mensaje: 'Detalle de venta activo no encontrado' }); }
        const detalle = await VentaProducto.findByPk(actual.IDVentaProducto, { transaction, lock: transaction.LOCK.UPDATE });
        const movimiento = await buscarMovimiento(detalle, transaction);
        if (!movimiento) { await transaction.rollback(); return res.status(409).json({ mensaje: 'El movimiento de inventario no coincide con el detalle' }); }
        const producto = await Producto.findByPk(detalle.IDProducto, { transaction, lock: transaction.LOCK.UPDATE });
        if (!producto) { await transaction.rollback(); return res.status(409).json({ mensaje: 'Producto no encontrado' }); }
        const cantidad = Number(req.body.CantidadVendida);
        const nuevaExistencia = Number(producto.Cantidad) + Number(detalle.CantidadVendida) - cantidad;
        if (nuevaExistencia < 0) { await transaction.rollback(); return res.status(400).json({ mensaje: 'Inventario insuficiente' }); }
        const subtotal = Number((cantidad * Number(detalle.PrecioUnitarioAplicado)).toFixed(2));
        await producto.update({ Cantidad: nuevaExistencia }, { transaction });
        await movimiento.update({ CantidadMovida: cantidad }, { transaction });
        await detalle.update({ CantidadVendida: cantidad, Subtotal: subtotal, TotalVenta: subtotal }, { transaction });
        await venta.update({ Total: Number(venta.Total) - Number(actual.Subtotal) + subtotal }, { transaction });
        await transaction.commit();
        return res.json(detalle);
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        return next(error);
    }
};

exports.eliminar = async (req, res, next) => {
    const transaction = await db.transaction();
    try {
        const actual = await VentaProducto.findByPk(req.params.id, { transaction });
        const venta = actual && await buscarVenta(actual.IDTransaccion, transaction);
        if (!actual || !actual.Activo || !venta) { await transaction.rollback(); return res.status(404).json({ mensaje: 'Detalle de venta activo no encontrado' }); }
        const detalle = await VentaProducto.findByPk(actual.IDVentaProducto, { transaction, lock: transaction.LOCK.UPDATE });
        const movimiento = await buscarMovimiento(detalle, transaction);
        if (!movimiento) { await transaction.rollback(); return res.status(409).json({ mensaje: 'El movimiento de inventario no coincide con el detalle' }); }
        const producto = await Producto.findByPk(detalle.IDProducto, { transaction, lock: transaction.LOCK.UPDATE });
        if (!producto) { await transaction.rollback(); return res.status(409).json({ mensaje: 'Producto no encontrado' }); }
        await producto.update({ Cantidad: Number(producto.Cantidad) + Number(detalle.CantidadVendida) }, { transaction });
        await movimiento.update({ Activo: false }, { transaction });
        await detalle.update({ Activo: false }, { transaction });
        const restantes = await VentaProducto.count({ where: { IDTransaccion: venta.IDTransaccion, Activo: true }, transaction });
        const total = Number(venta.Total) - Number(detalle.Subtotal);
        await venta.update(restantes ? { Total: total } : { Total: 0, Estado: 'Cancelada', Activo: false }, { transaction });
        await transaction.commit();
        return res.json({ mensaje: restantes ? 'Detalle desactivado e inventario restaurado' : 'Último detalle desactivado; venta cancelada' });
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        return next(error);
    }
};
