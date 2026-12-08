const db = require('../configuraciones/db');
const Transaccion = require('../modelos/transaccion');
const VentaProducto = require('../modelos/ventaProducto');
const MovimientoProducto = require('../modelos/movimientoProducto');
const Producto = require('../modelos/producto');
const Cliente = require('../modelos/cliente');
const MetodoPago = require('../modelos/metodoPago');
const TipoTransaccion = require('../modelos/tipoTransaccion');
const TipoMovimiento = require('../modelos/tipoMovimiento');
const { responderCampo } = require('../configuraciones/validarSolicitud');

const incluirVenta = [Cliente, MetodoPago, { model: VentaProducto, where: { Activo: true }, required: false }];

async function obtenerTipoVenta(transaction) {
    return TipoTransaccion.findOne({ where: { NombreTipo: 'Venta de producto' }, transaction });
}

exports.crear = async (req, res, next) => {
    const t = await db.transaction();
    try {
        const { IDCliente, IDMetodoPago, detalles = [] } = req.body;
        const IDUsuario = req.user?.IDUsuario;
        if (!IDUsuario) {
            await t.rollback();
            return res.status(401).json({ mensaje: 'Se requiere un usuario autenticado' });
        }
        if (!IDCliente || !Array.isArray(detalles) || detalles.length === 0) {
            await t.rollback();
            return res.status(400).json({ mensaje: 'Cliente y detalles de venta son obligatorios' });
        }
        if (!IDMetodoPago) {
            await t.rollback();
            return responderCampo(res, 'IDMetodoPago', 'Selecciona un método de pago.');
        }
        const cliente = await Cliente.findOne({ where: { IDCliente, Activo: true }, transaction: t });
        if (!cliente) { await t.rollback(); return responderCampo(res, 'IDCliente', 'Selecciona un cliente activo.', 404); }
        const metodo = await MetodoPago.findOne({ where: { IDMetodoPago, Activo: true }, transaction: t, lock: t.LOCK.SHARE });
        if (!metodo) { await t.rollback(); return responderCampo(res, 'IDMetodoPago', 'Selecciona un método de pago activo.', 404); }
        const tipo = await obtenerTipoVenta(t);
        if (!tipo || !tipo.Activo) { await t.rollback(); return res.status(400).json({ mensaje: 'No existe el tipo de transacción Venta de producto' }); }
        const elegidos = new Set();
        const duplicado = detalles.findIndex(({ IDProducto }) => {
            const clave = String(IDProducto);
            if (elegidos.has(clave)) return true;
            elegidos.add(clave);
            return false;
        });
        if (duplicado !== -1) {
            await t.rollback();
            return responderCampo(res, 'detalles[' + duplicado + '].IDProducto', 'Este producto ya está en la venta.');
        }
        const transaccion = await Transaccion.create({ IDCliente, IDMetodoPago: metodo.IDMetodoPago, IDUsuario, IDTipoTransaccion: tipo.IDTipoTransaccion, Estado: 'Confirmada' }, { transaction: t });
        let total = 0;
        for (const [indice, detalle] of detalles.entries()) {
            const campo = 'detalles[' + indice + '].';
            const producto = await Producto.findOne({ where: { IDProducto: detalle.IDProducto, Activo: true }, transaction: t, lock: t.LOCK.UPDATE });
            const cantidad = Number(detalle.CantidadVendida);
            if (!producto) {
                await t.rollback();
                return responderCampo(res, campo + 'IDProducto', 'Selecciona un producto activo.', 404);
            }
            if (!Number.isFinite(cantidad) || cantidad <= 0) {
                await t.rollback();
                return responderCampo(res, campo + 'CantidadVendida', 'Escribe una cantidad mayor que cero.');
            }
            if (Number(producto.Cantidad) < cantidad) {
                await t.rollback();
                return responderCampo(res, campo + 'CantidadVendida',
                    'Existencias disponibles de ' + producto.Nombre + ': ' + producto.Cantidad + '.', 409);
            }
            const precio = Number(producto.PrecioUnitario);
            const subtotal = Number((precio * cantidad).toFixed(2));
            total = Number((total + subtotal).toFixed(2));
            await VentaProducto.create({ IDTransaccion: transaccion.IDTransaccion, IDProducto: producto.IDProducto, CantidadVendida: cantidad, PrecioUnitarioAplicado: precio, Subtotal: subtotal, TotalVenta: subtotal }, { transaction: t });
            await MovimientoProducto.create({ IDProducto: producto.IDProducto, IDTipoMovimiento: await obtenerTipoSalida(t), CantidadMovida: cantidad, Descripcion: 'Venta de producto', IDTransaccion: transaccion.IDTransaccion }, { transaction: t });
            await producto.update({ Cantidad: Number(producto.Cantidad) - cantidad }, { transaction: t });
        }
        await transaccion.update({ Total: total, FechaSalida: new Date(), Estado: 'Completada' }, { transaction: t });
        await t.commit();
        res.status(201).json(await Transaccion.findByPk(transaccion.IDTransaccion, { include: incluirVenta }));
    } catch (error) {
        if (!t.finished) await t.rollback();
        next(error);
    }
};

async function obtenerTipoSalida(transaction) {
    const tipo = await TipoMovimiento.findOne({ where: { NombreMovimiento: 'Salida', Activo: true }, transaction });
    if (!tipo) throw new Error('No existe el tipo de movimiento Salida');
    return tipo.IDTipoMovimiento;
}

exports.listar = async (req, res, next) => {
    try {
        const tipo = await obtenerTipoVenta();
        if (!tipo) return res.json([]);
        const where = { IDTipoTransaccion: tipo.IDTipoTransaccion };
        if (req.query.incluirInactivos !== 'true') where.Activo = true;
        return res.json(await Transaccion.findAll({ where, include: incluirVenta, order: [['IDTransaccion', 'DESC']] }));
    } catch (error) { return next(error); }
};

exports.obtener = async (req, res, next) => {
    try {
        const tipo = await obtenerTipoVenta();
        if (!tipo) return res.status(404).json({ mensaje: 'Venta no encontrada' });
        const venta = await Transaccion.findOne({
            where: { IDTransaccion: req.params.id, IDTipoTransaccion: tipo.IDTipoTransaccion },
            include: incluirVenta
        });
        if (!venta) return res.status(404).json({ mensaje: 'Venta no encontrada' });
        res.json(venta);
    } catch (error) { next(error); }
};

exports.eliminar = async (req, res, next) => {
    const transaction = await db.transaction();
    try {
        const tipo = await obtenerTipoVenta(transaction);
        const venta = tipo && await Transaccion.findOne({
            where: { IDTransaccion: req.params.id, IDTipoTransaccion: tipo.IDTipoTransaccion, Activo: true },
            transaction, lock: transaction.LOCK.UPDATE
        });
        if (!venta) { await transaction.rollback(); return res.status(404).json({ mensaje: 'Venta no encontrada' }); }
        const detalles = await VentaProducto.findAll({ where: { IDTransaccion: venta.IDTransaccion, Activo: true }, transaction });
        const movimientos = await MovimientoProducto.findAll({ where: { IDTransaccion: venta.IDTransaccion, Activo: true }, transaction });
        const tipoSalida = await TipoMovimiento.findOne({ where: { NombreMovimiento: 'Salida' }, transaction });
        const cantidades = new Map();
        for (const detalle of detalles) cantidades.set(detalle.IDProducto, (cantidades.get(detalle.IDProducto) || 0) + Number(detalle.CantidadVendida));
        for (const movimiento of movimientos) {
            if (!tipoSalida || movimiento.IDTipoMovimiento !== tipoSalida.IDTipoMovimiento || movimiento.Descripcion !== 'Venta de producto') {
                await transaction.rollback();
                return res.status(409).json({ mensaje: 'La venta tiene movimientos ajenos a sus detalles' });
            }
            cantidades.set(movimiento.IDProducto, (cantidades.get(movimiento.IDProducto) || 0) - Number(movimiento.CantidadMovida));
        }
        if ([...cantidades.values()].some(cantidad => Math.abs(cantidad) > 0.001)) {
            await transaction.rollback();
            return res.status(409).json({ mensaje: 'Los detalles y movimientos de la venta no coinciden' });
        }
        for (const movimiento of movimientos) {
            const producto = await Producto.findByPk(movimiento.IDProducto, { transaction, lock: transaction.LOCK.UPDATE });
            if (!producto) { await transaction.rollback(); return res.status(409).json({ mensaje: 'Producto de venta no encontrado' }); }
            await producto.update({ Cantidad: Number(producto.Cantidad) + Number(movimiento.CantidadMovida) }, { transaction });
            await movimiento.update({ Activo: false }, { transaction });
        }
        for (const detalle of detalles) await detalle.update({ Activo: false }, { transaction });
        await venta.update({ Activo: false, Estado: 'Cancelada' }, { transaction });
        await transaction.commit();
        return res.json({ mensaje: 'Venta cancelada e inventario restaurado' });
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        return next(error);
    }
};
