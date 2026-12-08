const db = require('../configuraciones/db');
const Cliente = require('../modelos/cliente');
const MaquilaSemilla = require('../modelos/maquilaSemilla');
const Producto = require('../modelos/producto');
const TipoOrigenSemilla = require('../modelos/tipoOrigenSemilla');
const { responderCampo } = require('../configuraciones/validarSolicitud');
const TipoTransaccion = require('../modelos/tipoTransaccion');
const Transaccion = require('../modelos/transaccion');

const incluirTransaccion = [{ model: Transaccion, include: [Cliente] }];
const transiciones = {
    Programada: ['EnProceso', 'Cancelada'],
    EnProceso: ['Lista', 'Cancelada'],
    Lista: ['Entregada', 'Cancelada'],
    Entregada: [],
    Cancelada: []
};

const listarMaquilas = async (req, res, next) => {
    try {
        const where = req.query.incluirInactivos === 'true' ? {} : { Activo: true };
        res.json(await MaquilaSemilla.findAll({
            where, include: incluirTransaccion, order: [['IDMaquila', 'DESC']]
        }));
    } catch (error) { next(error); }
};

const obtenerMaquila = async (req, res, next) => {
    try {
        const registro = await MaquilaSemilla.findOne({
            where: { IDMaquila: req.params.id }, include: incluirTransaccion
        });
        if (!registro) return res.status(404).json({ mensaje: 'Maquila no encontrada' });
        res.json(registro);
    } catch (error) { next(error); }
};

const crearMaquila = async (req, res, next) => {
    let transaction;
    try {
        transaction = await db.transaction();
        const { IDCliente, IDTipoOrigen, IDProducto, CantidadMaquilada, PrecioPorUnidad, FechaInicio, FechaEntrega } = req.body;
        const cantidad = Number(CantidadMaquilada);
        const precio = Number(PrecioPorUnidad);

        if (FechaEntrega < FechaInicio) {
            await transaction.rollback();
            return responderCampo(res, 'FechaEntrega', 'La fecha de entrega no puede ser anterior a la de inicio.');
        }
        if (!Number.isFinite(cantidad) || cantidad <= 0 || !Number.isFinite(precio) || precio < 0) {
            await transaction.rollback();
            return res.status(400).json({ mensaje: 'La cantidad debe ser positiva y el precio no puede ser negativo' });
        }
        if (!req.user?.IDUsuario) {
            await transaction.rollback();
            return res.status(401).json({ mensaje: 'Se requiere un usuario autenticado' });
        }

        const cliente = await Cliente.findOne({ where: { IDCliente, Activo: true }, transaction });
        if (!cliente) {
            await transaction.rollback();
            return responderCampo(res, 'IDCliente', 'Selecciona un cliente activo.', 404);
        }
        const origen = await TipoOrigenSemilla.findOne({ where: { IDTipoOrigen, Activo: true }, transaction });
        if (!origen) {
            await transaction.rollback();
            return responderCampo(res, 'IDTipoOrigen', 'Selecciona un origen de semilla activo.', 404);
        }
        if (!['Stock', 'Cliente'].includes(origen.NombreOrigen)) {
            await transaction.rollback();
            return responderCampo(res, 'IDTipoOrigen', 'Selecciona Stock o Cliente como origen de la semilla.');
        }
        const tipoTransaccion = await TipoTransaccion.findOne({
            where: { NombreTipo: 'Maquila', Activo: true }, transaction
        });
        if (!tipoTransaccion) {
            await transaction.rollback();
            return res.status(409).json({ mensaje: 'No está disponible el tipo de transacción Maquila' });
        }

        const origenCliente = origen.NombreOrigen === 'Cliente';
        let producto = null;
        if (IDProducto != null) {
            producto = await Producto.findOne({ where: { IDProducto, Activo: true }, transaction });
            if (!producto) {
                await transaction.rollback();
                return responderCampo(res, 'IDProducto', 'Selecciona un producto activo.', 404);
            }
        }
        if (!origenCliente && !producto) {
            await transaction.rollback();
            return responderCampo(res, 'IDProducto', 'Selecciona el producto cuando la semilla proviene de stock.');
        }

        const total = Number((cantidad * precio).toFixed(2));
        const transaccion = await Transaccion.create({
            IDCliente,
            IDUsuario: req.user.IDUsuario,
            IDTipoTransaccion: tipoTransaccion.IDTipoTransaccion,
            Estado: 'Confirmada',
            Total: total
        }, { transaction });
        const maquila = await MaquilaSemilla.create({
            IDTransaccion: transaccion.IDTransaccion,
            IDTipoOrigen,
            IDProducto: producto?.IDProducto ?? null,
            CantidadMaquilada: cantidad,
            PrecioPorUnidad: precio,
            FechaInicio,
            FechaEntrega,
            EstadoMaquila: 'Programada'
        }, { transaction });

        await transaction.commit();
        return res.status(201).json(await MaquilaSemilla.findByPk(maquila.IDMaquila, { include: incluirTransaccion }));
    } catch (error) {
        if (transaction && !transaction.finished) await transaction.rollback();
        return next(error);
    }
};

const actualizarEstadoMaquila = async (req, res, next) => {
    let transaction;
    try {
        transaction = await db.transaction();
        const maquila = await MaquilaSemilla.findOne({
            where: { IDMaquila: req.params.id, Activo: true },
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        if (!maquila) {
            await transaction.rollback();
            return res.status(404).json({ mensaje: 'Maquila activa no encontrada' });
        }
        if (maquila.EstadoMaquila === req.body.EstadoMaquila) {
            await transaction.rollback();
            return res.status(409).json({ mensaje: 'La maquila ya se encuentra en ese estado' });
        }
        if (!transiciones[maquila.EstadoMaquila]?.includes(req.body.EstadoMaquila)) {
            await transaction.rollback();
            return responderCampo(res, 'EstadoMaquila', 'El cambio no está permitido desde el estado actual. Vuelve a abrir el registro.', 409);
        }

        const tipo = await TipoTransaccion.findOne({ where: { NombreTipo: 'Maquila' }, transaction });
        const transaccionMaquila = tipo && await Transaccion.findOne({
            where: { IDTransaccion: maquila.IDTransaccion, IDTipoTransaccion: tipo.IDTipoTransaccion, Activo: true },
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        if (!transaccionMaquila) {
            await transaction.rollback();
            return res.status(409).json({ mensaje: 'No se encontró la transacción activa asociada a esta maquila' });
        }

        await maquila.update({
            EstadoMaquila: req.body.EstadoMaquila,
            ...(req.body.EstadoMaquila === 'Cancelada' ? { Activo: false } : {})
        }, { transaction });
        if (req.body.EstadoMaquila === 'Entregada') {
            await transaccionMaquila.update({ Estado: 'Completada', FechaSalida: new Date() }, { transaction });
        } else if (req.body.EstadoMaquila === 'Cancelada') {
            await transaccionMaquila.update({ Estado: 'Cancelada', Activo: false }, { transaction });
        }

        await transaction.commit();
        return res.json(await MaquilaSemilla.findByPk(maquila.IDMaquila, { include: incluirTransaccion }));
    } catch (error) {
        if (transaction && !transaction.finished) await transaction.rollback();
        return next(error);
    }
};

module.exports = { listarMaquilas, obtenerMaquila, crearMaquila, actualizarEstadoMaquila };
