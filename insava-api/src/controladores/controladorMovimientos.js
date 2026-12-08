const db = require('../configuraciones/db');
const MovimientoProducto = require('../modelos/movimientoProducto');
const Producto = require('../modelos/producto');
const TipoMovimiento = require('../modelos/tipoMovimiento');
const { responderCampo } = require('../configuraciones/validarSolicitud');

exports.listar = async (req, res, next) => {
    try {
        const where = { Activo: req.query.incluirInactivos === 'true' ? undefined : true };
        if (req.query.productoId) where.IDProducto = req.query.productoId;
        if (where.Activo === undefined) delete where.Activo;
        res.json(await MovimientoProducto.findAll({ where, include: [Producto, TipoMovimiento], order: [['FechaMovimiento', 'DESC']] }));
    } catch (error) { next(error); }
};

exports.obtener = async (req, res, next) => {
    try {
        const movimiento = await MovimientoProducto.findByPk(req.params.id, { include: [Producto, TipoMovimiento] });
        if (!movimiento) return res.status(404).json({ mensaje: 'Movimiento no encontrado' });
        res.json(movimiento);
    } catch (error) { next(error); }
};

exports.crear = async (req, res, next) => {
    const transaction = await db.transaction();
    try {
        const { IDProducto, IDTipoMovimiento, CantidadMovida, Descripcion } = req.body;
        if (!IDProducto || !IDTipoMovimiento || !CantidadMovida || Number(CantidadMovida) <= 0) {
            await transaction.rollback();
            return res.status(400).json({ mensaje: 'Producto, tipo y cantidad positiva son obligatorios' });
        }
        const producto = await Producto.findByPk(IDProducto, { transaction, lock: transaction.LOCK.UPDATE });
        if (!producto || !producto.Activo) {
            await transaction.rollback();
            return responderCampo(res, 'IDProducto', 'Selecciona un producto activo.', 404);
        }
        const tipo = await TipoMovimiento.findByPk(IDTipoMovimiento, { transaction });
        if (!tipo || !tipo.Activo) {
            await transaction.rollback();
            return responderCampo(res, 'IDTipoMovimiento', 'Selecciona un tipo de movimiento activo.', 404);
        }
        if (!['Ingreso', 'Salida'].includes(tipo.NombreMovimiento)) {
            await transaction.rollback();
            return responderCampo(res, 'IDTipoMovimiento', 'Selecciona Ingreso o Salida.');
        }
        const esIngreso = tipo.NombreMovimiento === 'Ingreso';
        const nuevaCantidad = Number(producto.Cantidad) + (esIngreso ? Number(CantidadMovida) : -Number(CantidadMovida));
        if (nuevaCantidad < 0) {
            await transaction.rollback();
            return responderCampo(res, 'CantidadMovida', 'Existencias disponibles: ' + producto.Cantidad + '.', 409);
        }
        const movimiento = await MovimientoProducto.create({ IDProducto, IDTipoMovimiento, CantidadMovida, Descripcion }, { transaction });
        await producto.update({ Cantidad: nuevaCantidad }, { transaction });
        await transaction.commit();
        res.status(201).json(movimiento);
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        next(error);
    }
};

exports.actualizar = async (req, res, next) => {
    const transaction = await db.transaction();
    try {
        const movimiento = await MovimientoProducto.findOne({
            where: { IDMovimiento: req.params.id, Activo: true }, transaction, lock: transaction.LOCK.UPDATE
        });
        if (!movimiento) { await transaction.rollback(); return res.status(404).json({ mensaje: 'Movimiento no encontrado' }); }
        if (movimiento.IDTransaccion) { await transaction.rollback(); return res.status(409).json({ mensaje: 'Un movimiento ligado a una transacción no se edita por separado' }); }
        const cambios = {};
        if (req.body.Descripcion !== undefined) cambios.Descripcion = req.body.Descripcion;
        if (req.body.CantidadMovida !== undefined) {
            const producto = await Producto.findByPk(movimiento.IDProducto, { transaction, lock: transaction.LOCK.UPDATE });
            const tipo = await TipoMovimiento.findByPk(movimiento.IDTipoMovimiento, { transaction });
            const signo = tipo?.NombreMovimiento === 'Ingreso' ? 1 : tipo?.NombreMovimiento === 'Salida' ? -1 : 0;
            if (!producto || !signo) { await transaction.rollback(); return res.status(409).json({ mensaje: 'El movimiento no tiene producto o dirección válida' }); }
            const nuevaCantidad = Number(producto.Cantidad) + signo * (Number(req.body.CantidadMovida) - Number(movimiento.CantidadMovida));
            if (nuevaCantidad < 0) {
                await transaction.rollback();
                return responderCampo(res, 'CantidadMovida', 'El ajuste dejaría el inventario en negativo. Revisa la cantidad.', 409);
            }
            await producto.update({ Cantidad: nuevaCantidad }, { transaction });
            cambios.CantidadMovida = req.body.CantidadMovida;
        }
        await movimiento.update(cambios, { transaction });
        await transaction.commit();
        return res.json(movimiento);
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        return next(error);
    }
};

exports.eliminar = async (req, res, next) => {
    const transaction = await db.transaction();
    try {
        const movimiento = await MovimientoProducto.findOne({
            where: { IDMovimiento: req.params.id, Activo: true }, transaction, lock: transaction.LOCK.UPDATE
        });
        if (!movimiento) { await transaction.rollback(); return res.status(404).json({ mensaje: 'Movimiento no encontrado' }); }
        if (movimiento.IDTransaccion) { await transaction.rollback(); return res.status(409).json({ mensaje: 'Un movimiento ligado a una transacción no se desactiva por separado' }); }
        const producto = await Producto.findByPk(movimiento.IDProducto, { transaction, lock: transaction.LOCK.UPDATE });
        const tipo = await TipoMovimiento.findByPk(movimiento.IDTipoMovimiento, { transaction });
        const signo = tipo?.NombreMovimiento === 'Ingreso' ? 1 : tipo?.NombreMovimiento === 'Salida' ? -1 : 0;
        if (!producto || !signo) { await transaction.rollback(); return res.status(409).json({ mensaje: 'El movimiento no tiene producto o dirección válida' }); }
        const nuevaCantidad = Number(producto.Cantidad) - signo * Number(movimiento.CantidadMovida);
        if (nuevaCantidad < 0) { await transaction.rollback(); return res.status(400).json({ mensaje: 'El inventario no puede quedar negativo' }); }
        await producto.update({ Cantidad: nuevaCantidad }, { transaction });
        await movimiento.update({ Activo: false }, { transaction });
        await transaction.commit();
        return res.json({ mensaje: 'Movimiento desactivado e inventario ajustado' });
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        return next(error);
    }
};
