const db = require('../configuraciones/db');
const { DataTypes } = require('sequelize');

const Transaccion = db.define('Transaccion', {
    IDTransaccion: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    IDCliente: { type: DataTypes.INTEGER, allowNull: false },
    FechaEntrada: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    FechaCreacion: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    FechaSalida: { type: DataTypes.DATE, allowNull: true },
    IDMetodoPago: { type: DataTypes.INTEGER, allowNull: true },
    IDTipoTransaccion: { type: DataTypes.INTEGER, allowNull: false },
    IDUsuario: { type: DataTypes.INTEGER, allowNull: true },
    Estado: { type: DataTypes.ENUM('Pendiente', 'Confirmada', 'Completada', 'Cancelada'), allowNull: false, defaultValue: 'Pendiente' },
    Total: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    Activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { tableName: 'transaccion', timestamps: false });

module.exports = Transaccion;
