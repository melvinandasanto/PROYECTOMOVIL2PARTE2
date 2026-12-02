const db = require('../configuraciones/db');
const { DataTypes } = require('sequelize');

const MaquilaSemilla = db.define('MaquilaSemilla', {
    IDMaquila: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    IDTransaccion: { type: DataTypes.INTEGER, allowNull: false },
    IDTipoOrigen: { type: DataTypes.INTEGER, allowNull: false },
    IDProducto: { type: DataTypes.INTEGER, allowNull: true },
    CantidadMaquilada: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    PrecioPorUnidad: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    FechaInicio: { type: DataTypes.DATEONLY, allowNull: false },
    FechaEntrega: { type: DataTypes.DATEONLY, allowNull: false },
    EstadoMaquila: { type: DataTypes.ENUM('Programada', 'EnProceso', 'Lista', 'Entregada', 'Cancelada'), allowNull: false, defaultValue: 'Programada' },
    Activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { tableName: 'maquilasemilla', timestamps: false });

module.exports = MaquilaSemilla;
