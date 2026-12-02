const db = require('../configuraciones/db');
const { DataTypes } = require('sequelize');

const MovimientoProducto = db.define('MovimientoProducto', {
    IDMovimiento: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    IDProducto: { type: DataTypes.INTEGER, allowNull: false },
    IDTipoMovimiento: { type: DataTypes.INTEGER, allowNull: false },
    CantidadMovida: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    FechaMovimiento: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    Descripcion: { type: DataTypes.TEXT, allowNull: true },
    IDTransaccion: { type: DataTypes.INTEGER, allowNull: true },
    Activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { tableName: 'movimientoproducto', timestamps: false });

module.exports = MovimientoProducto;
